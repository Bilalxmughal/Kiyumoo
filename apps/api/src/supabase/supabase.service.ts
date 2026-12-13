import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@kiyumoo/types';

@Injectable()
export class SupabaseService {
  readonly client: SupabaseClient<Database>;

  constructor(cfg: ConfigService) {
    this.client = createClient<Database>(
      cfg.get<string>('supabase.url')!,
      cfg.get<string>('supabase.serviceKey')!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );
  }
}
