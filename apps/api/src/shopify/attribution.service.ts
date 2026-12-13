import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'node:crypto';

export interface AttributionClaims {
  /** Kiyumoo internal bag / cart ID */
  bagId: string;
  /** Target Shopify shop domain */
  shop: string;
  /** Unique per-checkout source ID passed as cart.attributes.cart_source_id */
  cartSourceId: string;
  /** Supabase user ID */
  userId: string;
}

/**
 * Short-lived signed tokens for attributing a Shopify order back to a
 * Kiyumoo bag. The cartSourceId is embedded in the Shopify cart as a
 * cart attribute and echoed back in the orders/create webhook.
 *
 * Token lifetime: 2 h (checkout sessions do not persist longer).
 */
@Injectable()
export class AttributionService {
  private readonly logger = new Logger(AttributionService.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly cfg: ConfigService,
  ) {}

  issue(claims: Omit<AttributionClaims, 'cartSourceId'>): { token: string; cartSourceId: string } {
    const cartSourceId = crypto.randomUUID();
    const token = this.jwt.sign(
      { ...claims, cartSourceId },
      {
        secret: this.cfg.get<string>('shopify.attributionSecret')!,
        expiresIn: '2h',
        subject: claims.bagId,
        issuer: 'kiyumoo-api',
      },
    );
    this.logger.debug(`Attribution token issued: bagId=${claims.bagId} shop=${claims.shop}`);
    return { token, cartSourceId };
  }

  verify(token: string): AttributionClaims | null {
    try {
      return this.jwt.verify<AttributionClaims>(token, {
        secret: this.cfg.get<string>('shopify.attributionSecret')!,
        issuer: 'kiyumoo-api',
      });
    } catch (err) {
      this.logger.warn(`Attribution token invalid: ${err}`);
      return null;
    }
  }

  /**
   * Match an incoming cartSourceId (from Shopify webhook) to a pending
   * attribution token. Returns the claims if matched, null otherwise.
   */
  matchFromCartSourceId(cartSourceId: string, token: string): AttributionClaims | null {
    const claims = this.verify(token);
    if (!claims || claims.cartSourceId !== cartSourceId) return null;
    return claims;
  }
}
