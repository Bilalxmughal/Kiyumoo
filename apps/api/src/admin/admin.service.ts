import { Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import type { JwtUser } from '../auth/jwt-auth.guard';

export interface ReviewDto {
  status: 'approved' | 'rejected';
  reviewer_note?: string;
}

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(private readonly db: SupabaseService) {}

  async me(user: JwtUser) {
    const { data, error } = await this.db.forUser(user.accessToken).rpc('my_admin_access');
    if (error || !data) throw new InternalServerErrorException();
    return { id: user.id, ...(data as { superadmin: boolean; role: string | null; permissions: string[] }) };
  }

  async listApplications(accessToken: string, status?: string) {
    let query = this.db.forUser(accessToken)
      .from('merchant_applications')
      .select('*, applicant:profiles!applicant_id(full_name, phone, avatar_url)')
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status as any);
    }

    const { data, error } = await query;
    if (error) throw new InternalServerErrorException(error.message);
    return data ?? [];
  }

  async reviewApplication(
    applicationId: string,
    reviewerId: string,
    accessToken: string,
    dto: ReviewDto,
  ) {
    const client = this.db.forUser(accessToken);

    // Fetch the application first to get brand info
    const { data: app, error: fetchErr } = await client
      .from('merchant_applications')
      .select('*')
      .eq('id', applicationId)
      .eq('status', 'pending')
      .single();

    if (fetchErr || !app) throw new NotFoundException('Application not found or not reviewable');

    let brandId = app.brand_id as string | null;

    // On approval: auto-create brand if not already linked
    if (dto.status === 'approved' && !brandId) {
      brandId = await this.createBrandForApplication(app, accessToken);
    }

    const { data, error } = await client
      .from('merchant_applications')
      .update({
        status: dto.status,
        reviewer_id: reviewerId,
        reviewer_note: dto.reviewer_note ?? null,
        reviewed_at: new Date().toISOString(),
        brand_id: brandId,
      })
      .eq('id', applicationId)
      .select()
      .single();

    if (error || !data) throw new NotFoundException('Failed to update application');
    return data;
  }

  private async createBrandForApplication(
    app: Record<string, unknown>,
    accessToken: string,
  ): Promise<string> {
    const slug = this.toSlug(app.brand_name as string);
    const client = this.db.forUser(accessToken);

    const { data: brand, error } = await client
      .from('brands')
      .insert({
        slug,
        name: app.brand_name as string,
        description: (app.description as string) ?? null,
        logo_url: (app.logo_url as string) ?? null,
        website_url: (app.website_url as string) ?? null,
        instagram_url: (app.instagram_url as string) ?? null,
        shopify_domain: (app.shopify_domain as string) ?? null,
        city: (app.city as string) ?? null,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        province: (app.province as any) ?? null,
        status: 'approved',
        owner_id: app.applicant_id as string,
      })
      .select('id')
      .single();

    if (error || !brand) {
      this.logger.error(`Brand creation failed for application ${app.id as string}: ${error?.message}`);
      throw new InternalServerErrorException('Failed to create brand on approval');
    }

    this.logger.log(`Brand created: ${brand.id} (slug: ${slug}) for application ${app.id as string}`);
    return brand.id as string;
  }

  private toSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 60);
  }
}
