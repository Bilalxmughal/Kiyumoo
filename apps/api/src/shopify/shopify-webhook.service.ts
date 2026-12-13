import { Injectable, Logger } from '@nestjs/common';
import { ShopifyService } from './shopify.service';

export type WebhookTopic =
  | 'customers/data_request'
  | 'customers/redact'
  | 'shop/redact'
  | 'orders/create'
  | 'orders/paid';

@Injectable()
export class ShopifyWebhookService {
  private readonly logger = new Logger(ShopifyWebhookService.name);

  constructor(private readonly shopify: ShopifyService) {}

  async dispatch(topic: string, shop: string, payload: unknown): Promise<void> {
    switch (topic as WebhookTopic) {
      case 'customers/data_request': return this.onCustomerDataRequest(shop, payload);
      case 'customers/redact':       return this.onCustomerRedact(shop, payload);
      case 'shop/redact':            return this.onShopRedact(shop, payload);
      case 'orders/create':          return this.onOrderCreate(shop, payload);
      case 'orders/paid':            return this.onOrderPaid(shop, payload);
      default:
        this.logger.warn(`Unhandled Shopify webhook topic: ${topic} from ${shop}`);
    }
  }

  // ── GDPR mandatory webhooks ──────────────────────────────────────────

  /**
   * Shopify requests customer data export.
   * Log + queue a data-export job. Response must be 200 within 5 s.
   */
  private async onCustomerDataRequest(shop: string, payload: unknown): Promise<void> {
    this.logger.log(`[GDPR] customers/data_request from ${shop}`);
    // TODO Phase 22: enqueue DataExportJob with customer_id + orders_requested
    this.logger.debug(JSON.stringify(payload));
  }

  /**
   * Shopify requests customer PII erasure.
   * Queue a redaction job; financial records retained per 7-year rule (B-RULE-07).
   */
  private async onCustomerRedact(shop: string, payload: unknown): Promise<void> {
    this.logger.log(`[GDPR] customers/redact from ${shop}`);
    // TODO Phase 22: enqueue CustomerRedactJob — anonymise PII, retain order records
    this.logger.debug(JSON.stringify(payload));
  }

  /**
   * Shop uninstalled 48 h ago — redact all shop data.
   * Retained data (financial records) stays per B-RULE-07 and redaction boundary doc.
   */
  private async onShopRedact(shop: string, payload: unknown): Promise<void> {
    this.logger.log(`[GDPR] shop/redact from ${shop}`);
    await this.shopify.deleteSession(shop);
    // TODO Phase 22: enqueue ShopRedactJob — wipe products cache, anonymise orders
    this.logger.debug(JSON.stringify(payload));
  }

  // ── Attribution webhooks ─────────────────────────────────────────────

  /**
   * New Shopify order created.
   * Extract cart_source_id attribute and verify attribution token.
   */
  private async onOrderCreate(shop: string, payload: unknown): Promise<void> {
    const order = payload as ShopifyOrder;
    this.logger.log(`[ORDER] orders/create shop=${shop} orderId=${order.id}`);

    const cartSourceId = order.note_attributes?.find(a => a.name === 'cart_source_id')?.value;
    if (!cartSourceId) {
      this.logger.warn(`orders/create: no cart_source_id in order ${order.id} from ${shop}`);
      return;
    }

    // TODO Phase 12: match cartSourceId to Kiyumoo bag → create internal order record
    this.logger.log(`orders/create: cart_source_id=${cartSourceId} order=${order.id}`);
  }

  /**
   * Order payment confirmed.
   * Triggers commission recognition (Phase 14) and cashback eligibility (Phase 15).
   */
  private async onOrderPaid(shop: string, payload: unknown): Promise<void> {
    const order = payload as ShopifyOrder;
    this.logger.log(`[ORDER] orders/paid shop=${shop} orderId=${order.id}`);

    // TODO Phase 14: enqueue CommissionRecognitionJob
    // TODO Phase 15: enqueue CashbackEligibilityJob
  }
}

// ── Minimal Shopify order shape ───────────────────────────────────────

interface ShopifyOrder {
  id: number;
  order_number: number;
  note_attributes?: Array<{ name: string; value: string }>;
  source_name?: string;
  financial_status?: string;
  total_price?: string;
}
