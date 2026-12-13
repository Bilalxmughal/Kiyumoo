import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class AuthService {
  private readonly authUrl: string;
  private readonly anonKey: string;

  constructor(
    private readonly db: SupabaseService,
    private readonly cfg: ConfigService,
  ) {
    this.authUrl = `${cfg.get<string>('supabase.url')}/auth/v1`;
    // anon key preferred; service role key accepted as fallback by Supabase token endpoint
    this.anonKey = cfg.get<string>('supabase.anonKey')
                ?? cfg.get<string>('supabase.serviceKey')!;
  }

  async register(email: string, password: string, fullName?: string) {
    const res = await fetch(`${this.authUrl}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: this.anonKey },
      body: JSON.stringify({ email, password, data: { full_name: fullName ?? '' } }),
    });
    const body = await res.json() as any;
    if (!res.ok) {
      if (res.status === 422 && body.msg?.toLowerCase().includes('already'))
        throw new ConflictException('Email already registered');
      if (res.status === 429)
        throw new BadRequestException('Too many requests, try again shortly');
      throw new BadRequestException(body.msg ?? body.message ?? 'Registration failed');
    }
    return { user: body.user, session: body.session ?? null };
  }

  async login(email: string, password: string) {
    const res = await fetch(`${this.authUrl}/token?grant_type=password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: this.anonKey },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new UnauthorizedException('Invalid credentials');
    const session = await res.json() as any;
    return {
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_in: session.expires_in,
      user: { id: session.user?.id, email: session.user?.email },
    };
  }

  async getProfile(userId: string, accessToken: string) {
    const { data, error } = await this.db.forUser(accessToken)
      .from('profiles')
      .select('id, full_name, phone, avatar_url, role, created_at')
      .eq('id', userId)
      .single();
    if (error || !data) throw new UnauthorizedException();
    return data;
  }
}
