import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { AdminService } from './admin.service';
import { JwtAuthGuard, JwtUser } from '../auth/jwt-auth.guard';
import { SuperadminGuard } from '../auth/superadmin.guard';
import { CurrentUser } from '../auth/current-user.decorator';

class ReviewDto {
  @IsIn(['approved', 'rejected'])
  status!: 'approved' | 'rejected';

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  reviewer_note?: string;
}

@Controller('admin')
@UseGuards(JwtAuthGuard, SuperadminGuard)
export class AdminController {
  constructor(private readonly svc: AdminService) {}

  /** List merchant applications (optional ?status= filter) */
  @Get('merchant-applications')
  listApplications(
    @CurrentUser() user: JwtUser,
    @Query('status') status?: string,
  ) {
    return this.svc.listApplications(user.accessToken, status);
  }

  /** Approve or reject an application */
  @Patch('merchant-applications/:id')
  reviewApplication(
    @Param('id') id: string,
    @CurrentUser() user: JwtUser,
    @Body() dto: ReviewDto,
  ) {
    return this.svc.reviewApplication(id, user.id, user.accessToken, dto);
  }
}
