import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import type { JwtUser } from './jwt-auth.guard';

@Injectable()
export class SuperadminGuard implements CanActivate {
  constructor(private readonly db: SupabaseService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const request = ctx.switchToHttp().getRequest();
    const user: JwtUser | undefined = request.user;
    if (!user?.id || !user.accessToken) throw new ForbiddenException();

    const { data } = await this.db.forUser(user.accessToken)
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (data?.role !== 'superadmin') throw new ForbiddenException();
    return true;
  }
}
