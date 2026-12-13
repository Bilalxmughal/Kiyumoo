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
    const { error } = await this.db.client
      .from('shopify_sessions')
      .upsert({ shop, access_token: encrypted, scope, updated_at: new Date().toISOString() }, { onConflict: 'shop' });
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
