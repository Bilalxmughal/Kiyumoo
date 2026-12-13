import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class BrandsService {
  constructor(private readonly db: SupabaseService) {}

  async findAll({ category, page, limit }: { category?: string; page: number; limit: number }) {
    const from = (page - 1) * limit;
    let q = this.db.client
      .from('brands')
      .select('id, slug, name, logo_url, cover_url, is_verified, cashback_pct, city, province', { count: 'exact' })
      .eq('status', 'approved')
      .range(from, from + limit - 1)
      .order('name');

    const { data, error, count } = await q;
    if (error) throw error;
    return { data, meta: { total: count ?? 0, page, limit } };
  }

  async findBySlug(slug: string) {
    const { data, error } = await this.db.client
      .from('brands')
      .select('*, owner:profiles!owner_id(id, full_name)')
      .eq('slug', slug)
      .eq('status', 'approved')
      .single();
    if (error || !data) throw new NotFoundException(`Brand '${slug}' not found`);
    return data;
  }

  async getBrandProducts(slug: string, page: number) {
    const limit = 20;
    const from = (page - 1) * limit;
    const brand = await this.findBySlug(slug);
    const { data, error, count } = await this.db.client
      .from('products')
      .select('id, name, images, status, product_variants(price_pkr, compare_price_pkr, stock)', { count: 'exact' })
      .eq('brand_id', brand.id)
      .eq('status', 'active')
      .range(from, from + limit - 1);
    if (error) throw error;
    return { data, meta: { total: count ?? 0, page, limit } };
  }
}
