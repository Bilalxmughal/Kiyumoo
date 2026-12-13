import { Controller, Post, Get, Delete, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { IsString, IsOptional, IsUrl, MinLength, MaxLength, IsIn } from 'class-validator';
import { MerchantService } from './merchant.service';
import type { Enums } from '@kiyumoo/types';
import { JwtAuthGuard, JwtUser } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { MerchantGuard } from './merchant.guard';

class ApplyDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  brand_name!: string;

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  description?: string;

  @IsUrl()
  @IsOptional()
  logo_url?: string;

  @IsUrl()
  @IsOptional()
  website_url?: string;

  @IsUrl()
  @IsOptional()
  instagram_url?: string;

  @IsString()
  @IsOptional()
  shopify_domain?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsIn(['Punjab', 'Sindh', 'KPK', 'Balochistan', 'AJK', 'Gilgit-Baltistan', 'ICT'])
  @IsOptional()
  province?: Enums<'pk_province'>;
}

@Controller('merchant')
@UseGuards(JwtAuthGuard)
export class MerchantController {
  constructor(private readonly svc: MerchantService) {}

  /** Apply to become a merchant */
  @Post('apply')
  @HttpCode(HttpStatus.CREATED)
  apply(@CurrentUser() user: JwtUser, @Body() dto: ApplyDto) {
    return this.svc.apply(user.id, user.accessToken, dto);
  }

  /** Get own application status */
  @Get('application')
  getApplication(@CurrentUser() user: JwtUser) {
    return this.svc.getMyApplication(user.id, user.accessToken);
  }

  /** Withdraw pending application */
  @Delete('application')
  @HttpCode(HttpStatus.OK)
  withdraw(@CurrentUser() user: JwtUser) {
    return this.svc.withdraw(user.id, user.accessToken);
  }

  /** Shopify store connection status — approved merchants only */
  @Get('shopify')
  @UseGuards(MerchantGuard)
  getShopifyStatus(@CurrentUser() user: JwtUser) {
    return this.svc.getShopifyStatus(user.id, user.accessToken);
  }

  /** Synced product catalogue — approved merchants only */
  @Get('catalogue')
  @UseGuards(MerchantGuard)
  getCatalogue(@CurrentUser() user: JwtUser) {
    return this.svc.getCatalogue(user.id, user.accessToken);
  }

  /** Trigger full Shopify catalogue re-sync — approved merchants only */
  @Post('sync')
  @HttpCode(HttpStatus.OK)
  @UseGuards(MerchantGuard)
  triggerSync(@CurrentUser() user: JwtUser) {
    return this.svc.triggerSync(user.id, user.accessToken);
  }
}
