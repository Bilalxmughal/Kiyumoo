import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { IsString, IsOptional, IsUrl } from 'class-validator';
import { ProfilesService } from './profiles.service';
import { JwtAuthGuard, JwtUser } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

class UpdateProfileDto {
  @IsString()
  @IsOptional()
  full_name?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsUrl()
  @IsOptional()
  avatar_url?: string;
}

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfilesController {
  constructor(private readonly svc: ProfilesService) {}

  @Get('me')
  getMe(@CurrentUser() user: JwtUser) {
    return this.svc.getMe(user.id, user.accessToken);
  }

  @Patch('me')
  updateMe(@CurrentUser() user: JwtUser, @Body() dto: UpdateProfileDto) {
    return this.svc.updateMe(user.id, user.accessToken, dto);
  }
}
