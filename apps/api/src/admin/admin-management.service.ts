import {
  BadRequestException, ConflictException, ForbiddenException, Injectable,
  InternalServerErrorException, Logger, NotFoundException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import type {
  CreateCategoryDto, CreateCmsItemDto, CreateRoleDto, ListQueryDto, UpdateBrandDto,
  UpdateCategoryDto, UpdateCmsItemDto, UpdateProductDto, UpdateRoleDto,
} from './admin.dto';

type DbError = { code?: string; message: string };

@Injectable()
export class AdminManagementService {
  private readonly logger = new Logger(AdminManagementService.name);

  constructor(private readonly db: SupabaseService) {}

  private fail(error: DbError): never {
    switch (error.code) {
      case '42501': throw new ForbiddenException();
      case 'PGRST116': throw new NotFoundException();
      case '23505': throw new ConflictException('A record with this value already exists');
      case '23503': throw new ConflictException('Record is referenced by, or references, another record');
      case '23514':
      case '22P02': throw new BadRequestException('Invalid value');
      default:
        this.logger.error(`${error.code}: ${error.message}`);
        throw new InternalServerErrorException();
    }
  }

  private range(q: ListQueryDto): [number, number] {
    const from = (q.page - 1) * q.limit;
    return [from, from + q.limit - 1];
  }

  private pattern(search: string) {
    return `%${search.replace(/[\\%_]/g, '\\$&')}%`;
  }

  async dashboard(token: string) {
    const { data, error } = await this.db.forUser(token).rpc('admin_dashboard_stats');
    if (error) this.fail(error);
    return data;
  }

  // ── Brands ───────────────────────────────────────────────────────────

  async listBrands(token: string, q: ListQueryDto) {
    let query = this.db.forUser(token).from('brands').select('*', { count: 'exact' });
    if (q.status) query = query.eq('status', q.status as 'approved');
    if (q.search) query = query.ilike('name', this.pattern(q.search));
    const { data, error, count } = await query.order('created_at', { ascending: false }).order('id').range(...this.range(q));
    if (error) this.fail(error);
    return { items: data ?? [], total: count ?? 0, page: q.page, limit: q.limit };
  }

  async updateBrand(token: string, id: string, dto: UpdateBrandDto) {
    const { data, error } = await this.db.forUser(token).from('brands').update({ ...dto }).eq('id', id).select().single();
    if (error) this.fail(error);
    return data;
  }

  // ── Products ─────────────────────────────────────────────────────────

  async listProducts(token: string, q: ListQueryDto) {
    let query = this.db.forUser(token)
      .from('products')
      .select('id, name, images, status, admin_hidden, category_id, created_at, brand:brands(id, name), category:categories(id, name)', { count: 'exact' });
    if (q.status === 'hidden') query = query.eq('admin_hidden', true);
    else if (q.status) query = query.eq('status', q.status as 'active');
    if (q.search) query = query.ilike('name', this.pattern(q.search));
    const { data, error, count } = await query.order('created_at', { ascending: false }).order('id').range(...this.range(q));
    if (error) this.fail(error);
    return { items: data ?? [], total: count ?? 0, page: q.page, limit: q.limit };
  }

  async updateProduct(token: string, id: string, dto: UpdateProductDto) {
    const { data, error } = await this.db.forUser(token).from('products').update({ ...dto }).eq('id', id).select().single();
    if (error) this.fail(error);
    return data;
  }

  // ── Categories ───────────────────────────────────────────────────────

  async listCategories(token: string) {
    const { data, error } = await this.db.forUser(token).from('categories').select('*').order('sort_order').order('name');
    if (error) this.fail(error);
    return data ?? [];
  }

  async createCategory(token: string, dto: CreateCategoryDto) {
    const { data, error } = await this.db.forUser(token).from('categories').insert({ ...dto }).select().single();
    if (error) this.fail(error);
    return data;
  }

  async updateCategory(token: string, id: string, dto: UpdateCategoryDto) {
    const client = this.db.forUser(token);
    if (dto.parent_id) {
      const { data: all, error } = await client.from('categories').select('id, parent_id');
      if (error) this.fail(error);
      const parents = new Map((all ?? []).map(c => [c.id, c.parent_id]));
      for (let cur: string | null | undefined = dto.parent_id, hops = 0; cur; cur = parents.get(cur), hops++) {
        if (cur === id || hops > parents.size) throw new BadRequestException('A category cannot be nested under itself');
      }
    }
    const { data, error } = await client.from('categories').update({ ...dto }).eq('id', id).select().single();
    if (error) this.fail(error);
    return data;
  }

  async deleteCategory(token: string, id: string) {
    const { error } = await this.db.forUser(token).from('categories').delete().eq('id', id).select('id').single();
    if (error) this.fail(error);
    return { ok: true };
  }

  // ── CMS ──────────────────────────────────────────────────────────────

  async listCms(token: string) {
    const { data, error } = await this.db.forUser(token).from('cms_items').select('*').order('kind').order('sort_order').order('created_at');
    if (error) this.fail(error);
    return data ?? [];
  }

  async listPublishedCms() {
    const now = new Date().toISOString();
    const { data, error } = await this.db.client
      .from('cms_items')
      .select('id, kind, title, body, image_url, deep_link, sort_order')
      .eq('status', 'published')
      .or(`starts_at.is.null,starts_at.lte.${now}`)
      .or(`ends_at.is.null,ends_at.gt.${now}`)
      .order('sort_order');
    if (error) this.fail(error);
    return data ?? [];
  }

  async createCms(token: string, dto: CreateCmsItemDto) {
    const { data, error } = await this.db.forUser(token).from('cms_items').insert({ ...dto }).select().single();
    if (error) this.fail(error);
    return data;
  }

  async updateCms(token: string, id: string, dto: UpdateCmsItemDto) {
    const { data, error } = await this.db.forUser(token).from('cms_items').update({ ...dto }).eq('id', id).select().single();
    if (error) this.fail(error);
    return data;
  }

  async deleteCms(token: string, id: string) {
    const { error } = await this.db.forUser(token).from('cms_items').delete().eq('id', id).select('id').single();
    if (error) this.fail(error);
    return { ok: true };
  }

  // ── Users, roles, members ────────────────────────────────────────────

  async listUsers(token: string, q: ListQueryDto) {
    let query = this.db.forUser(token)
      .from('profiles')
      .select('id, full_name, phone, role, created_at', { count: 'exact' });
    if (q.search) query = query.ilike('full_name', this.pattern(q.search));
    const { data, error, count } = await query.order('created_at', { ascending: false }).order('id').range(...this.range(q));
    if (error) this.fail(error);
    return { items: data ?? [], total: count ?? 0, page: q.page, limit: q.limit };
  }

  async listRoles(token: string) {
    const { data, error } = await this.db.forUser(token).from('admin_roles').select('*').order('name');
    if (error) this.fail(error);
    return data ?? [];
  }

  async createRole(token: string, dto: CreateRoleDto) {
    const { data, error } = await this.db.forUser(token).from('admin_roles').insert({ ...dto }).select().single();
    if (error) this.fail(error);
    return data;
  }

  async updateRole(token: string, id: string, dto: UpdateRoleDto) {
    const { data, error } = await this.db.forUser(token).from('admin_roles').update({ ...dto }).eq('id', id).select().single();
    if (error) this.fail(error);
    return data;
  }

  async deleteRole(token: string, id: string) {
    const { error } = await this.db.forUser(token).from('admin_roles').delete().eq('id', id).select('id').single();
    if (error) this.fail(error);
    return { ok: true };
  }

  async listMembers(token: string) {
    const { data, error } = await this.db.forUser(token)
      .from('admin_members')
      .select('user_id, role_id, created_at')
      .order('created_at');
    if (error) this.fail(error);
    return data ?? [];
  }

  async setMember(token: string, userId: string, roleId: string) {
    const { data, error } = await this.db.forUser(token)
      .from('admin_members')
      .upsert({ user_id: userId, role_id: roleId }, { onConflict: 'user_id' })
      .select()
      .single();
    if (error) this.fail(error);
    return data;
  }

  async removeMember(token: string, userId: string) {
    const { error } = await this.db.forUser(token).from('admin_members').delete().eq('user_id', userId).select('user_id').single();
    if (error) this.fail(error);
    return { ok: true };
  }

  async listAudit(token: string, q: ListQueryDto) {
    const { data, error, count } = await this.db.forUser(token)
      .from('admin_audit_log')
      .select('*', { count: 'exact' })
      .order('id', { ascending: false })
      .range(...this.range(q));
    if (error) this.fail(error);
    return { items: data ?? [], total: count ?? 0, page: q.page, limit: q.limit };
  }
}
