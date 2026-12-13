import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import configuration from './config/configuration';
import { AuthModule } from './auth/auth.module';
import { SupabaseModule } from './supabase/supabase.module';
import { HealthModule } from './health/health.module';
import { CategoriesModule } from './categories/categories.module';
import { BrandsModule } from './brands/brands.module';
import { ProductsModule } from './products/products.module';
import { QueuesModule } from './queues/queues.module';
import { ShopifyModule } from './shopify/shopify.module';
import { ProfilesModule } from './profiles/profiles.module';
import { MerchantModule } from './merchant/merchant.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration], envFilePath: ['.env.local', '.env'] }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    SupabaseModule,
    AuthModule,
    HealthModule,
    CategoriesModule,
    BrandsModule,
    ProductsModule,
    QueuesModule,
    ShopifyModule,
    ProfilesModule,
    MerchantModule,
    AdminModule,
  ],
})
export class AppModule {}
