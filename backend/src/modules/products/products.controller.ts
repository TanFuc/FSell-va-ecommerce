import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { QueryProductDto } from './dto/query-product.dto';
import {
  ProductWithCategory,
  ProductWithReviewStats,
} from './interfaces/product-response.interface';
import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Products')
@Controller('products')
@Public()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all available products with filters' })
  @ApiResponse({ status: 200, description: 'Products retrieved successfully' })
  async findAll(
    @Query() query: QueryProductDto,
  ): Promise<PaginatedResult<ProductWithCategory>> {
    return this.productsService.findAll(query);
  }

  @Get('featured')
  @ApiOperation({ summary: 'Get featured products' })
  @ApiResponse({ status: 200, description: 'Featured products retrieved successfully' })
  async findFeatured(): Promise<ProductWithCategory[]> {
    return this.productsService.findFeatured();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get product by slug with review stats' })
  @ApiResponse({ status: 200, description: 'Product retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async findBySlug(@Param('slug') slug: string): Promise<ProductWithReviewStats> {
    return this.productsService.findBySlug(slug);
  }
}
