import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { BrandsService } from './brands.service';

@Controller('brands')
export class BrandsController {
  constructor(private readonly svc: BrandsService) {}

  @Get()
  findAll(@Query('category') category?: string, @Query('page') page = '1', @Query('limit') limit = '20') {
    return this.svc.findAll({ category, page: +page, limit: +limit });
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) { return this.svc.findBySlug(slug); }

  @Get(':slug/products')
  getBrandProducts(@Param('slug') slug: string, @Query('page') page = '1') {
    return this.svc.getBrandProducts(slug, +page);
  }
}
