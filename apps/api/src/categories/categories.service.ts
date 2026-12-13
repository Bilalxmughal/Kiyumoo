import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class CategoriesService {
  constructor(private readonly db: SupabaseService) {}

  async findAll() {
    const { data, error } = await this.db.client
      .from('categories')
      .select('*')
      .order('sort_order');
    if (error) throw error;
    return data;
  }

  async findBySlug(slug: string) {
    const { data, error } = await this.db.client
      .from('categories')
      .select('*, children:categories!parent_id(*)')
      .eq('slug', slug)
      .single();
    if (error || !data) throw new NotFoundException(`Category '${slug}' not found`);
    return data;
  }
}
