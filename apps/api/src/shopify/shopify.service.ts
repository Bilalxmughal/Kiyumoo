import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'node:crypto';
import { SupabaseService } from '../supabase/supabase.service';
import { SHOPIFY_API_VERSION, SHOPIFY_SCOPES } from './shopify.constants';

const ENC_ALGO = 'aes-256-gcm';

@Injectable()
export class ShopifyService {
  private readonly logger = new Logger(ShopifyService.name);
  private readonly apiKey: string;
  private readonly apiSecret: string;
  private readonly appUrl: string;
  /** 32-byte key derived from SHOPIFY_ENCRYPT_KEY env var */
  private readonly encKey: Buffer;

  constructor(
    private readonly cfg: ConfigService,
    private readonly db: SupabaseService,
  ) {
    this.apiKey    = this.cfg.get<string>('shopify.apiKey')!;
    this.apiSecret = this.cfg.get<string>('shopify.apiSecret')!;
    this.appUrl    = this.cfg.get<string>('shopify.appUrl')!;
    const rawKey   = this.cfg.get<string>('shopify.encryptKey')!;
    this.encKey    = crypto.createHash('sha256').update(rawKey).digest();
  }

  // ── OAuth helpers ────────────────────────────────────────────────────

  buildInstallUrl(shop: string, state: string): string {
    const redirectUri = `${this.appUrl}/v1/shopify/callback`;
    const params = new URLSearchParams({
      client_id: this.apiKey,
      scope: SHOPIFY_SCOPES,
      redirect_uri: redirectUri,
      state,
      'grant_options[]': 'per-user',
    });
    return `https://${shop}/admin/oauth/authorize?${params.toString()}`;
  }

  generateState(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * Verify the HMAC on the OAuth callback query string.
   * Shopify signs all query params (excluding hmac) with the client secret.
   */
  verifyOAuthHmac(query: Record<string, string>): boolean {
    const { hmac, ...rest } = query;
    if (!hmac) return false;
    const message = Object.keys(rest)
      .sort()
      .map(k => `${k}=${rest[k]}`)
      .join('&');
    const expected = crypto
      .createHmac('sha256', this.apiSecret)
      .update(message)
      .digest('hex');
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(hmac));
  }

  async exchangeCodeForToken(shop: string, code: string): Promise<{ access_token: string; scope: string }> {
    const res = await fetch(`https://${shop}/admin/oauth/access_token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: this.apiKey, client_secret: this.apiSecret, code }),
    });
    if (!res.ok) {
      this.logger.error(`Token exchange failed for ${shop}: ${res.status}`);
      throw new UnauthorizedException('Shopify token exchange failed');
    }
    return res.json() as Promise<{ access_token: string; scope: string }>;
  }

  // ── Session persistence ──────────────────────────────────────────────

  async upsertSession(shop: string, accessToken: string, scope: string): Promise<void> {
    const encrypted = this.encrypt(accessToken);

    // Link to brand if one exists with this shopify_domain
    const { data: brand } = await this.db.client
      .from('brands')
      .select('id')
      .eq('shopify_domain', shop)
      .maybeSingle();

    const { error } = await this.db.client
      .from('shopify_sessions')
      .upsert(
        {
          shop,
          access_token: encrypted,
          scope,
          brand_id: brand?.id ?? null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'shop' },
      );
    if (error) throw error;
  }

  async getSession(shop: string): Promise<{ accessToken: string; scope: string } | null> {
    const { data, error } = await this.db.client
      .from('shopify_sessions')
      .select('access_token, scope')
      .eq('shop', shop)
      .single();
    if (error || !data) return null;
    return { accessToken: this.decrypt(data.access_token), scope: data.scope };
  }

  async deleteSession(shop: string): Promise<void> {
    await this.db.client.from('shopify_sessions').delete().eq('shop', shop);
  }

  /** Redirect URL after Shopify OAuth install — merchant portal with shop param */
  getMerchantPortalUrl(shop: string): string {
    const portalUrl = this.cfg.get<string>('shopify.merchantPortalUrl') ?? this.appUrl;
    return `${portalUrl}/dashboard/shopify?shop=${encodeURIComponent(shop)}&installed=1`;
  }

  // ── Webhook HMAC ─────────────────────────────────────────────────────

  /**
   * Verify a Shopify webhook HMAC.
   * @param rawBody  raw request body bytes (not parsed JSON)
   * @param hmacHeader  value of X-Shopify-Hmac-Sha256 header
   */
  verifyWebhookHmac(rawBody: Buffer, hmacHeader: string): boolean {
    const expected = crypto
      .createHmac('sha256', this.apiSecret)
      .update(rawBody)
      .digest('base64');
    try {
      return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(hmacHeader));
    } catch {
      return false;
    }
  }

  // ── GraphQL client ───────────────────────────────────────────────────

  async graphql<T = unknown>(shop: string, query: string, variables?: Record<string, unknown>): Promise<T> {
    const session = await this.getSession(shop);
    if (!session) throw new UnauthorizedException(`No Shopify session for ${shop}`);

    const res = await fetch(
      `https://${shop}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': session.accessToken,
        },
        body: JSON.stringify({ query, variables }),
      },
    );
    if (!res.ok) throw new Error(`Shopify GraphQL error: ${res.status}`);
    const json = (await res.json()) as { data?: T; errors?: unknown[] };
    if (json.errors?.length) throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
    return json.data as T;
  }

  // ── Full product sync helpers ────────────────────────────────────────

  async fetchAllProducts(shop: string): Promise<ShopifyProductPayload[]> {
    const GET_PRODUCTS = `
      query GetProducts($cursor: String) {
        products(first: 250, after: $cursor) {
          pageInfo { hasNextPage endCursor }
          nodes {
            id title bodyHtml status tags updatedAt
            images(first: 10) { nodes { url } }
            variants(first: 100) {
              nodes {
                id sku title price compareAtPrice inventoryQuantity barcode
                selectedOptions { name value }
                inventoryItem { id }
              }
            }
          }
        }
      }`;

    const all: ShopifyProductPayload[] = [];
    let cursor: string | undefined;

    do {
      const data = await this.graphql<{
        products: {
          pageInfo: { hasNextPage: boolean; endCursor: string };
          nodes: GqlProduct[];
        };
      }>(shop, GET_PRODUCTS, cursor ? { cursor } : {});

      for (const p of data.products.nodes) {
        const numericId = p.id.replace('gid://shopify/Product/', '');
        all.push({
          id: Number(numericId),
          title: p.title,
          body_html: p.bodyHtml,
          status: p.status.toLowerCase(),
          tags: Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags as string ?? ''),
          updated_at: p.updatedAt,
          images: (p.images.nodes ?? []).map(img => ({ src: img.url })),
          variants: (p.variants.nodes ?? []).map(v => {
            const variantNumericId = v.id.replace('gid://shopify/ProductVariant/', '');
            const inventoryItemId = v.inventoryItem?.id
              ? Number(v.inventoryItem.id.replace('gid://shopify/InventoryItem/', ''))
              : undefined;
            const color = v.selectedOptions?.find(o => o.name.toLowerCase() === 'color')?.value ?? null;
            const size  = v.selectedOptions?.find(o => o.name.toLowerCase() === 'size')?.value
              ?? (v.title !== 'Default Title' ? v.title : null);
            return {
              id: Number(variantNumericId),
              sku: v.sku ?? null,
              title: v.title,
              price: v.price,
              compare_at_price: v.compareAtPrice ?? null,
              inventory_quantity: v.inventoryQuantity ?? 0,
              inventory_item_id: inventoryItemId,
              option1: size,
              option2: color,
              barcode: v.barcode ?? null,
            };
          }),
        });
      }

      if (data.products.pageInfo.hasNextPage) {
        cursor = data.products.pageInfo.endCursor;
      } else {
        break;
      }
    } while (cursor);

    return all;
  }

  async upsertProductForBrand(brandId: string, product: ShopifyProductPayload): Promise<void> {
    const externalProductId = String(product.id);
    const images = (product.images ?? []).map(img => img.src).filter(Boolean);
    const productStatus: 'active' | 'draft' | 'archived' =
      product.status === 'active' ? 'active' :
      product.status === 'archived' ? 'archived' : 'draft';
    const tags = product.tags
      ? product.tags.split(',').map(t => t.trim()).filter(Boolean)
      : [];

    const { data: upserted, error: productErr } = await this.db.client
      .from('products')
      .upsert(
        {
          brand_id: brandId,
          external_product_id: externalProductId,
          name: product.title,
          description: product.body_html ?? null,
          images,
          status: productStatus,
          tags,
          shopify_updated_at: product.updated_at ?? null,
        },
        { onConflict: 'brand_id,external_product_id', ignoreDuplicates: false },
      )
      .select('id')
      .single();

    if (productErr || !upserted) {
      this.logger.error(`upsertProductForBrand failed for product ${product.id}: ${productErr?.message}`);
      return;
    }

    for (const variant of product.variants ?? []) {
      const pricePkr = Math.round(parseFloat(variant.price ?? '0') * 100);
      const comparePricePkr = variant.compare_at_price
        ? Math.round(parseFloat(variant.compare_at_price) * 100)
        : null;

      await this.db.client
        .from('product_variants')
        .upsert(
          {
            product_id: upserted.id,
            external_variant_id: String(variant.id),
            inventory_item_id: variant.inventory_item_id ? String(variant.inventory_item_id) : null,
            sku: variant.sku ?? null,
            size: variant.option1 ?? null,
            color: variant.option2 ?? null,
            price_pkr: pricePkr,
            compare_price_pkr: comparePricePkr,
            stock: variant.inventory_quantity ?? 0,
          },
          { onConflict: 'product_id,external_variant_id', ignoreDuplicates: false },
        );
    }
  }

  // ── Crypto helpers ───────────────────────────────────────────────────

  private encrypt(plaintext: string): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ENC_ALGO, this.encKey, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    // format: iv(hex):tag(hex):ciphertext(hex)
    return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
  }

  private decrypt(stored: string): string {
    const [ivHex, tagHex, ctHex] = stored.split(':');
    const decipher = crypto.createDecipheriv(ENC_ALGO, this.encKey, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    return decipher.update(Buffer.from(ctHex, 'hex')).toString('utf8') + decipher.final('utf8');
  }
}

// ── Shared Shopify payload types ────────────────────────────────────────

export interface ShopifyProductPayload {
  id: number;
  title: string;
  body_html?: string;
  status?: string;
  tags?: string;
  updated_at?: string;
  images?: Array<{ src: string }>;
  variants?: ShopifyVariantPayload[];
}

export interface ShopifyVariantPayload {
  id: number;
  sku?: string | null;
  title?: string;
  price?: string;
  compare_at_price?: string | null;
  inventory_quantity?: number;
  inventory_item_id?: number;
  option1?: string | null;
  option2?: string | null;
  barcode?: string | null;
}

// GraphQL response shapes (internal)
interface GqlProduct {
  id: string;
  title: string;
  bodyHtml?: string;
  status: string;
  tags: string[] | string;
  updatedAt: string;
  images: { nodes: Array<{ url: string }> };
  variants: { nodes: GqlVariant[] };
}

interface GqlVariant {
  id: string;
  sku?: string | null;
  title?: string;
  price: string;
  compareAtPrice?: string | null;
  inventoryQuantity?: number;
  barcode?: string | null;
  selectedOptions?: Array<{ name: string; value: string }>;
  inventoryItem?: { id: string };
}
