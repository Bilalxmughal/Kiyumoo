import { Module } from '@nestjs/common';
import { SupabaseModule } from '../supabase/supabase.module';
import { AuthModule } from '../auth/auth.module';
import { MerchantService } from './merchant.service';
import { MerchantController } from './merchant.controller';

@Module({
  imports: [SupabaseModule, AuthModule],
  providers: [MerchantService],
  controllers: [MerchantController],
})
export class MerchantModule {}
