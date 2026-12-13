import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface SupabaseJwtPayload {
  sub: string;
  email?: string;
  phone?: string;
  role: string;
  aud: string;
}

@Injectable()
export class SupabaseStrategy extends PassportStrategy(Strategy, 'supabase') {
  constructor(cfg: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: cfg.get<string>('supabase.jwtSecret')!,
      audience: 'authenticated',
    });
  }

  validate(payload: SupabaseJwtPayload) {
    if (payload.aud !== 'authenticated') throw new UnauthorizedException();
    return { id: payload.sub, email: payload.email, phone: payload.phone, role: payload.role };
  }
}
