import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SupabaseService } from '../supabase/supabase.service';
import type { JwtUser } from './jwt-auth.guard';

const PERMISSION_KEY = 'admin:permission';

/** A permission string, or 'superadmin' for superadmin-only, or 'any' for any admin member. */
export const RequirePermission = (permission: string) => SetMetadata(PERMISSION_KEY, permission);

export interface AdminAccess {
  superadmin: boolean;
  role: string | null;
  permissions: string[];
}

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly db: SupabaseService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string | undefined>(PERMISSION_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    const request = ctx.switchToHttp().getRequest();
    const user: JwtUser | undefined = request.user;
    if (!required || !user?.accessToken) throw new ForbiddenException();

    const { data, error } = await this.db.forUser(user.accessToken).rpc('my_admin_access');
    if (error || !data) throw new ForbiddenException();

    const access = data as unknown as AdminAccess;
    request.adminAccess = access;
    if (access.superadmin) return true;
    if (required === 'any' && access.role) return true;
    if (access.permissions.includes(required)) return true;
    throw new ForbiddenException();
  }
}
