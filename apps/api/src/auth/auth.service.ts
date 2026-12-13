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
    this.anonKey = cfg.get<string>('supabase.anonKey')!;
  }

  async register(email: string, password: string, fullName?: string) {
    const { data, error } = await this.db.client.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName ?? '' },
    });
    if (error) {
      if (error.message.toLowerCase().includes('already') || error.code === 'email_exists')
        throw new ConflictException('Email already registered');
      throw new BadRequestException(error.message);
    }
    return { user: data.user };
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

  async getProfile(userId: string) {
    const { data, error } = await this.db.client
      .from('profiles')
      .select('id, full_name, phone, avatar_url, role, created_at')
      .eq('id', userId)
      .single();
    if (error || !data) throw new UnauthorizedException();
    return data;
  }
}
