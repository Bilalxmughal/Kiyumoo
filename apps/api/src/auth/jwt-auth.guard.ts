import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

export interface JwtUser {
  id: string;
  email?: string;
  phone?: string;
  role: string;
  accessToken: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly supabase: SupabaseService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const request = ctx.switchToHttp().getRequest();
    const token = this.extractToken(request);
    if (!token) throw new UnauthorizedException();
    const { data: { user }, error } = await this.supabase.client.auth.getUser(token);
    if (error || !user) throw new UnauthorizedException();
    request.user = { id: user.id, email: user.email, phone: user.phone, role: user.role ?? 'authenticated', accessToken: token } satisfies JwtUser;
    return true;
  }

  private extractToken(request: any): string | undefined {
    const [type, token] = (request.headers.authorization ?? '').split(' ');
    return type === 'Bearer' ? token : undefined;
  }
}
