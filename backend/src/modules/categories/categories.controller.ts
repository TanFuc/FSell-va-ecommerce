import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CategoriesService } from './categories.service';
import {
  CategoryResponse,
  CategoryWithProductCount,
} from './interfaces/category-response.interface';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Categories')
@Controller('categories')
@Public()
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all active categories' })
  @ApiResponse({ status: 200, description: 'Categories retrieved successfully' })
  async findAll(): Promise<CategoryResponse[]> {
    return this.categoriesService.findAllActive();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get category by slug with product count' })
  @ApiResponse({ status: 200, description: 'Category retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async findBySlug(
    @Param('slug') slug: string,
  ): Promise<CategoryWithProductCount> {
    return this.categoriesService.findBySlug(slug);
  }
}
