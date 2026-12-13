import {
  BadRequestException,
  Controller,
  Get,
  Logger,
  Query,
  Res,
} from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FastifyReply = any;
import { ShopifyService } from './shopify.service';
import { SHOPIFY_STATE_COOKIE } from './shopify.constants';

@Controller('shopify')
export class ShopifyAuthController {
  private readonly logger = new Logger(ShopifyAuthController.name);

  constructor(private readonly shopify: ShopifyService) {}

  /** Step 1: merchant visits /v1/shopify/auth?shop=... to begin install */
  @Get('auth')
  async install(
    @Query('shop') shop: string,
    @Res() reply: FastifyReply,
  ) {
    this.validateShopDomain(shop);
    const state = this.shopify.generateState();
    const installUrl = this.shopify.buildInstallUrl(shop, state);

    reply
      .setCookie(SHOPIFY_STATE_COOKIE, state, {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        maxAge: 300, // 5 min
        path: '/',
      })
      .redirect(302, installUrl);
  }

  /** Step 2: Shopify redirects here after merchant authorises */
  @Get('callback')
  async callback(
    @Query() query: Record<string, string>,
    @Res() reply: FastifyReply,
  ) {
    const { shop, code, state, hmac } = query;

    if (!shop || !code || !state || !hmac) {
      throw new BadRequestException('Missing required Shopify callback params');
    }

    this.validateShopDomain(shop);

    const storedState = (reply.request as unknown as { cookies?: Record<string, string> }).cookies?.[SHOPIFY_STATE_COOKIE];
    if (!storedState || storedState !== state) {
      throw new BadRequestException('State mismatch — possible CSRF');
    }

    if (!this.shopify.verifyOAuthHmac(query)) {
      throw new BadRequestException('Invalid Shopify HMAC');
    }

    const { access_token, scope } = await this.shopify.exchangeCodeForToken(shop, code);
    await this.shopify.upsertSession(shop, access_token, scope);

    this.logger.log(`Shopify installed: ${shop} (scopes: ${scope})`);

    // Phase 06: redirect merchant into the portal dashboard after install
    const merchantPortalUrl = this.shopify.getMerchantPortalUrl(shop);
    reply.redirect(302, merchantPortalUrl);
  }

  private validateShopDomain(shop: string): void {
    if (!shop || !/^[a-zA-Z0-9][a-zA-Z0-9-]*\.myshopify\.com$/.test(shop)) {
      throw new BadRequestException(`Invalid shop domain: ${shop}`);
    }
  }
}
