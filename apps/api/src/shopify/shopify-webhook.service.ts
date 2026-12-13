import { Injectable, Logger } from '@nestjs/common';
import { ShopifyService, ShopifyProductPayload } from './shopify.service';
import { SupabaseService } from '../supabase/supabase.service';

export type WebhookTopic =
  | 'customers/data_request'
  | 'customers/redact'
  | 'shop/redact'
  | 'orders/create'
  | 'orders/paid'
  | 'products/create'
  | 'products/update'
  | 'products/delete';

@Injectable()
export class ShopifyWebhookService {
  private readonly logger = new Logger(ShopifyWebhookService.name);

  constructor(
    private readonly shopify: ShopifyService,
    private readonly db: SupabaseService,
  ) {}

  async dispatch(
    topic: string,
    shop: string,
    payload: unknown,
    webhookId?: string,
  ): Promise<void> {
    // Write to inbox for idempotency (best-effort; don't block on failure)
    if (webhookId) {
      await this.db.client
        .from('webhook_inbox')
        .insert({
          source: 'shopify',
          topic,
          shop,
          idempotency_key: webhookId,
          payload: JSON.parse(JSON.stringify(payload)),
        })
        .then(({ error }) => {
          if (error && !error.message.includes('duplicate')) {
            this.logger.warn(`webhook_inbox insert failed: ${error.message}`);
          }
        });
    }

    switch (topic as WebhookTopic) {
      case 'customers/data_request': return this.onCustomerDataRequest(shop, payload);
      case 'customers/redact':       return this.onCustomerRedact(shop, payload);
      case 'shop/redact':            return this.onShopRedact(shop, payload);
      case 'orders/create':          return this.onOrderCreate(shop, payload);
      case 'orders/paid':            return this.onOrderPaid(shop, payload);
      case 'products/create':
      case 'products/update':        return this.onProductUpsert(shop, payload as ShopifyProductPayload);
      case 'products/delete':        return this.onProductDelete(shop, payload as { id: number });
      default:
        this.logger.warn(`Unhandled Shopify webhook topic: ${topic} from ${shop}`);
    }
  }

  // ── GDPR mandatory webhooks ──────────────────────────────────────────

  private async onCustomerDataRequest(shop: string, payload: unknown): Promise<void> {
    this.logger.log(`[GDPR] customers/data_request from ${shop}`);
    // TODO Phase 22: enqueue DataExportJob
    this.logger.debug(JSON.stringify(payload));
  }

  private async onCustomerRedact(shop: string, payload: unknown): Promise<void> {
    this.logger.log(`[GDPR] customers/redact from ${shop}`);
    // TODO Phase 22: enqueue CustomerRedactJob
    this.logger.debug(JSON.stringify(payload));
  }

  private async onShopRedact(shop: string, payload: unknown): Promise<void> {
    this.logger.log(`[GDPR] shop/redact from ${shop}`);
    await this.shopify.deleteSession(shop);
    // TODO Phase 22: enqueue ShopRedactJob
    this.logger.debug(JSON.stringify(payload));
  }

  // ── Attribution webhooks ─────────────────────────────────────────────

  private async onOrderCreate(shop: string, payload: unknown): Promise<void> {
    const order = payload as ShopifyOrder;
    this.logger.log(`[ORDER] orders/create shop=${shop} orderId=${order.id}`);
    const cartSourceId = order.note_attributes?.find(a => a.name === 'cart_source_id')?.value;
    if (!cartSourceId) {
      this.logger.warn(`orders/create: no cart_source_id in order ${order.id} from ${shop}`);
      return;
    }
    // TODO Phase 12: match cartSourceId to Kiyumoo bag → create internal order record
  }

  private async onOrderPaid(shop: string, payload: unknown): Promise<void> {
    const order = payload as ShopifyOrder;
    this.logger.log(`[ORDER] orders/paid shop=${shop} orderId=${order.id}`);
    // TODO Phase 14: enqueue CommissionRecognitionJob
    // TODO Phase 15: enqueue CashbackEligibilityJob
  }

  // ── Product sync webhooks ────────────────────────────────────────────

  private async onProductUpsert(shop: string, product: ShopifyProductPayload): Promise<void> {
    this.logger.log(`[PRODUCT] upsert shop=${shop} productId=${product.id}`);

    const { data: brand } = await this.db.client
      .from('brands')
      .select('id')
      .eq('shopify_domain', shop)
      .maybeSingle();

    if (!brand) {
      this.logger.warn(`products/upsert: no brand found for shop ${shop}`);
      return;
    }

    await this.shopify.upsertProductForBrand(brand.id, product);
    this.logger.log(`[PRODUCT] synced product ${product.id} with ${product.variants?.length ?? 0} variants`);
  }

  private async onProductDelete(shop: string, payload: { id: number }): Promise<void> {
    this.logger.log(`[PRODUCT] delete shop=${shop} productId=${payload.id}`);

    const { data: brand } = await this.db.client
      .from('brands')
      .select('id')
      .eq('shopify_domain', shop)
      .maybeSingle();

    if (!brand) return;

    await this.db.client
      .from('products')
      .update({ status: 'archived' })
      .eq('brand_id', brand.id)
      .eq('external_product_id', String(payload.id));

    this.logger.log(`[PRODUCT] archived product ${payload.id} from shop ${shop}`);
  }
}

// ── Local payload shapes ───────────────────────────────────────────────

interface ShopifyOrder {
  id: number;
  order_number: number;
  note_attributes?: Array<{ name: string; value: string }>;
  source_name?: string;
  financial_status?: string;
  total_price?: string;
}
