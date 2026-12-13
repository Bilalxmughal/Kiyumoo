import { Module } from '@nestjs/common';
import { SupabaseModule } from '../supabase/supabase.module';
import { AuthModule } from '../auth/auth.module';
import { MerchantService } from './merchant.service';
import { MerchantController } from './merchant.controller';
import { MerchantGuard } from './merchant.guard';

@Module({
  imports: [SupabaseModule, AuthModule],
  providers: [MerchantService, MerchantGuard],
  controllers: [MerchantController],
  exports: [MerchantGuard],
})
export class MerchantModule {}
