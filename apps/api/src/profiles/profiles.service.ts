import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class ProfilesService {
  constructor(private readonly db: SupabaseService) {}

  async getMe(userId: string, accessToken: string) {
    const { data, error } = await this.db.forUser(accessToken)
      .from('profiles')
      .select('id, full_name, phone, avatar_url, role, created_at, updated_at')
      .eq('id', userId)
      .single();
    if (error || !data) throw new NotFoundException('Profile not found');
    return data;
  }

  async updateMe(userId: string, accessToken: string, body: { full_name?: string; phone?: string; avatar_url?: string }) {
    const patch: { full_name?: string | null; phone?: string | null; avatar_url?: string | null } = {};
    if (body.full_name  !== undefined) patch.full_name  = body.full_name;
    if (body.phone      !== undefined) patch.phone      = body.phone;
    if (body.avatar_url !== undefined) patch.avatar_url = body.avatar_url;

    const { data, error } = await this.db.forUser(accessToken)
      .from('profiles')
      .update(patch)
      .eq('id', userId)
      .select('id, full_name, phone, avatar_url, role, created_at, updated_at')
      .single();
    if (error || !data) throw new NotFoundException('Profile not found');
    return data;
  }
}
