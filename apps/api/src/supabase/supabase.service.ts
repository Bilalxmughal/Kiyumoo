import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@kiyumoo/types';

@Injectable()
export class SupabaseService {
  readonly client: SupabaseClient<Database>;
  private readonly url: string;
  private readonly serviceKey: string;

  constructor(cfg: ConfigService) {
    this.url = cfg.get<string>('supabase.url')!;
    this.serviceKey = cfg.get<string>('supabase.serviceKey')!;
    this.client = createClient<Database>(this.url, this.serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  /** Returns a client authenticated as the given user (satisfies RLS). */
  forUser(accessToken: string): SupabaseClient<Database> {
    return createClient<Database>(this.url, this.serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    });
  }
}
