import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import type { Enums } from '@kiyumoo/types';

export interface ApplyDto {
  brand_name: string;
  description?: string;
  logo_url?: string;
  website_url?: string;
  instagram_url?: string;
  shopify_domain?: string;
  city?: string;
  province?: Enums<'pk_province'>;
}

@Injectable()
export class MerchantService {
  constructor(private readonly db: SupabaseService) {}

  async apply(userId: string, accessToken: string, dto: ApplyDto) {
    const client = this.db.forUser(accessToken);

    // Ek user ka sirf ek pending/approved application ho sakta hai
    const { data: existing } = await client
      .from('merchant_applications')
      .select('id, status')
      .eq('applicant_id', userId)
      .in('status', ['pending', 'approved'])
      .maybeSingle();

    if (existing) {
      throw new ConflictException(
        existing.status === 'approved'
          ? 'Already an approved merchant'
          : 'Application already pending',
      );
    }

    const { data, error } = await client
      .from('merchant_applications')
      .insert({ applicant_id: userId, ...dto })
      .select()
      .single();

    if (error || !data) throw new ConflictException(error?.message ?? 'Could not submit application');
    return data;
  }

  async getMyApplication(userId: string, accessToken: string) {
    const { data, error } = await this.db.forUser(accessToken)
      .from('merchant_applications')
      .select('*')
      .eq('applicant_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw new NotFoundException('Application not found');
    if (!data) throw new NotFoundException('No application found');
    return data;
  }

  async withdraw(userId: string, accessToken: string) {
    const { data, error } = await this.db.forUser(accessToken)
      .from('merchant_applications')
      .update({ status: 'withdrawn' })
      .eq('applicant_id', userId)
      .eq('status', 'pending')
      .select()
      .maybeSingle();

    if (error || !data) throw new NotFoundException('No pending application to withdraw');
    return data;
  }

  async getShopifyStatus(userId: string, accessToken: string) {
    const { data: app } = await this.db.forUser(accessToken)
      .from('merchant_applications')
      .select('shopify_domain, status')
      .eq('applicant_id', userId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!app) return { approved: false, shopify_domain: null, connected: false };

    const shopDomain = app.shopify_domain;
    if (!shopDomain) return { approved: true, shopify_domain: null, connected: false };

    // Check if a Shopify session exists for this domain (approved merchant policy allows this)
    const { data: session } = await this.db.forUser(accessToken)
      .from('shopify_sessions')
      .select('shop, installed_at, scope')
      .eq('shop', shopDomain)
      .maybeSingle();

    return {
      approved: true,
      shopify_domain: shopDomain,
      connected: !!session,
      session: session ? { installed_at: session.installed_at, scope: session.scope } : null,
    };
  }
}
