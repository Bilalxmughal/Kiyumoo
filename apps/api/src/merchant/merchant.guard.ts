import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import type { JwtUser } from '../auth/jwt-auth.guard';

@Injectable()
export class MerchantGuard implements CanActivate {
  constructor(private readonly db: SupabaseService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const request = ctx.switchToHttp().getRequest();
    const user: JwtUser | undefined = request.user;
    if (!user?.id || !user.accessToken) throw new ForbiddenException();

    const { data } = await this.db.forUser(user.accessToken)
      .from('merchant_applications')
      .select('id')
      .eq('applicant_id', user.id)
      .eq('status', 'approved')
      .limit(1)
      .maybeSingle();

    if (!data) throw new ForbiddenException('Approved merchant application required');
    return true;
  }
}
