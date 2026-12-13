import { Controller, Get, Param, Query } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly svc: ProductsService) {}

  @Get()
  findAll(
    @Query('category') category?: string,
    @Query('brand')    brand?: string,
    @Query('q')        q?: string,
    @Query('page')     page = '1',
    @Query('limit')    limit = '20',
    @Query('sort')     sort: 'newest' | 'price_asc' | 'price_desc' = 'newest',
  ) {
    return this.svc.findAll({ category, brand, q, page: +page, limit: +limit, sort });
  }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.svc.findById(id); }
}
