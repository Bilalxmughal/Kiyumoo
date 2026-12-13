import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

type SortOption = 'newest' | 'price_asc' | 'price_desc';

@Injectable()
export class ProductsService {
  constructor(private readonly db: SupabaseService) {}

  async findAll({ category, brand, q, page, limit, sort }: {
    category?: string; brand?: string; q?: string;
    page: number; limit: number; sort: SortOption;
  }) {
    const from = (page - 1) * limit;
    let query = this.db.client
      .from('products')
      .select(`
        id, name, images, tags, created_at,
        brand:brands!brand_id(id, slug, name, logo_url, is_verified, cashback_pct),
        category:categories!category_id(id, slug, name),
        product_variants!inner(id, price_pkr, compare_price_pkr, stock, is_default)
      `, { count: 'exact' })
      .eq('status', 'active')
      .eq('product_variants.is_default', true);

    // PostgREST filters on joined relations only nullify the join object —
    // they do not exclude the parent row. Resolve slug → UUID first.
    if (brand) {
      const { data: b } = await this.db.client
        .from('brands').select('id').eq('slug', brand).eq('status', 'approved').single();
      query = query.eq('brand_id', b?.id ?? '00000000-0000-0000-0000-000000000000');
    }
    if (category) {
      const { data: c } = await this.db.client
        .from('categories').select('id').eq('slug', category).single();
      query = query.eq('category_id', c?.id ?? '00000000-0000-0000-0000-000000000000');
    }
    if (q)        query = query.textSearch('name', q, { type: 'websearch' });

    if (sort === 'newest')    query = query.order('created_at', { ascending: false });
    if (sort === 'price_asc') query = query.order('price_pkr', { referencedTable: 'product_variants', ascending: true });
    if (sort === 'price_desc') query = query.order('price_pkr', { referencedTable: 'product_variants', ascending: false });

    query = query.range(from, from + limit - 1);

    const { data, error, count } = await query;
    if (error) throw error;
    return { data, meta: { total: count ?? 0, page, limit } };
  }

  async findById(id: string) {
    const { data, error } = await this.db.client
      .from('products')
      .select(`
        *,
        brand:brands!brand_id(id, slug, name, logo_url, cover_url, is_verified, cashback_pct, description),
        category:categories!category_id(id, slug, name, parent_id),
        product_variants(*)
      `)
      .eq('id', id)
      .eq('status', 'active')
      .single();
    if (error || !data) throw new NotFoundException(`Product '${id}' not found`);
    return data;
  }
}
