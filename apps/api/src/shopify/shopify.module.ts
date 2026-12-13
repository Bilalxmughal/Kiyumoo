import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ShopifyService } from './shopify.service';
import { ShopifyAuthController } from './shopify-auth.controller';
import { ShopifyWebhookController } from './shopify-webhook.controller';
import { ShopifyWebhookService } from './shopify-webhook.service';
import { AttributionService } from './attribution.service';

@Module({
  imports: [JwtModule.register({})],
  controllers: [ShopifyAuthController, ShopifyWebhookController],
  providers: [ShopifyService, ShopifyWebhookService, AttributionService],
  exports: [ShopifyService, AttributionService],
})
export class ShopifyModule {}
