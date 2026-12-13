import {
  Controller,
  HttpCode,
  Logger,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FastifyReply = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FastifyRequest = any;
import { ShopifyService } from './shopify.service';
import { ShopifyWebhookService } from './shopify-webhook.service';

/**
 * Webhook HMAC verification requires the raw body bytes, not the
 * parsed JSON object. Fastify stores the raw body when
 * `rawBody: true` is set on the content-type parser (see main.ts).
 */
@Controller('shopify/webhooks')
export class ShopifyWebhookController {
  private readonly logger = new Logger(ShopifyWebhookController.name);

  constructor(
    private readonly shopify: ShopifyService,
    private readonly webhookSvc: ShopifyWebhookService,
  ) {}

  @Post()
  @HttpCode(200)
  async handle(@Req() req: FastifyRequest, @Res() reply: FastifyReply) {
    const hmacHeader    = req.headers['x-shopify-hmac-sha256'] as string;
    const topic         = req.headers['x-shopify-topic'] as string;
    const shop          = req.headers['x-shopify-shop-domain'] as string;
    const webhookId     = req.headers['x-shopify-webhook-id'] as string | undefined;

    // rawBody is attached by the Fastify raw body plugin registered in main.ts
    const rawBody = (req as unknown as { rawBody?: Buffer }).rawBody;

    if (!rawBody) {
      this.logger.error('rawBody not available — ensure rawBody plugin is registered in main.ts');
      reply.status(500).send({ message: 'Server misconfiguration' });
      return;
    }

    if (!this.shopify.verifyWebhookHmac(rawBody, hmacHeader)) {
      this.logger.warn(`Webhook HMAC failed: topic=${topic} shop=${shop}`);
      throw new UnauthorizedException('Invalid webhook HMAC');
    }

    const payload = JSON.parse(rawBody.toString('utf8'));
    this.logger.log(`Webhook received: topic=${topic} shop=${shop}`);

    // Fire-and-forget; Shopify requires 200 within 5 s
    this.webhookSvc.dispatch(topic, shop, payload, webhookId).catch(err =>
      this.logger.error(`Webhook dispatch error topic=${topic}: ${err}`),
    );

    reply.send({ ok: true });
  }
}
