import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminManagementService } from './admin-management.service';
import { CmsController } from './cms.controller';
import { SupabaseModule } from '../supabase/supabase.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [SupabaseModule, AuthModule],
  providers: [AdminService, AdminManagementService],
  controllers: [AdminController, CmsController],
})
export class AdminModule {}
