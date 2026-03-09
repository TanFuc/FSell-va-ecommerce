import { Injectable, NotFoundException } from '@nestjs/common';
import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';
import slugify from 'slugify';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import {
  UpdateProductDto,
  UpdateStockDto,
  UpdateSortOrderDto,
} from './dto/update-product.dto';
import {
  QueryProductDto,
  ProductSortBy,
  SortOrder,
} from './dto/query-product.dto';
import {
  ProductResponse,
  ProductWithCategory,
  ProductWithReviewStats,
} from './interfaces/product-response.interface';
import { PaginatedResult } from '../../common/interfaces/paginated-result.interface';
import { CacheKey, CacheTTL } from '../../common/constants/cache-keys.constant';
import { AppConstant } from '../../common/constants/app.constant';
import { EnvironmentVariables } from '../../config/env.interface';

const productSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  price: true,
  discountPrice: true,
  stock: true,
  imageUrls: true,
  ingredients: true,
  weight: true,
  isAvailable: true,
  isFeatured: true,
  sortOrder: true,
  categoryId: true,
  createdAt: true,
  updatedAt: true,
} as const;

const productWithCategorySelect = {
  ...productSelect,
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
} as const;

@Injectable()
export class ProductsService {
  private readonly redis: Redis;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService<EnvironmentVariables>,
  ) {
    this.redis = new Redis({
      host: configService.get<string>('REDIS_HOST') ?? 'localhost',
      port: configService.get<number>('REDIS_PORT') ?? 6379,
      password: configService.get<string>('REDIS_PASSWORD') ?? undefined,
    });
  }

  // Public methods
  async findAll(
    query: QueryProductDto,
  ): Promise<PaginatedResult<ProductWithCategory>> {
    const {
      page = AppConstant.DEFAULT_PAGE,
      limit = AppConstant.DEFAULT_LIMIT,
      search,
      categoryId,
      categorySlug,
      minPrice,
      maxPrice,
      isAvailable,
      isFeatured,
      sortBy = ProductSortBy.SORT_ORDER,
      sortOrder = SortOrder.ASC,
    } = query;

    const skip = (page - 1) * limit;
    const take = Math.min(limit, AppConstant.MAX_LIMIT);

    const where: Prisma.ProductWhereInput = {
      isAvailable: isAvailable ?? true,
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (categorySlug) {
      where.category = { slug: categorySlug };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) {
        where.price.gte = minPrice;
      }
      if (maxPrice !== undefined) {
        where.price.lte = maxPrice;
      }
    }

    if (isFeatured !== undefined) {
      where.isFeatured = isFeatured;
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput = {};
    orderBy[sortBy] = sortOrder;

    const [products, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        skip,
        take,
        select: productWithCategorySelect,
        orderBy,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products,
      meta: {
        total,
        page,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async findFeatured(): Promise<ProductWithCategory[]> {
    const cached = await this.redis.get(CacheKey.PRODUCT_FEATURED);
    if (cached) {
      return JSON.parse(cached) as ProductWithCategory[];
    }

    const products = await this.prisma.product.findMany({
      where: {
        isAvailable: true,
        isFeatured: true,
      },
      select: productWithCategorySelect,
      orderBy: { sortOrder: 'asc' },
      take: 12,
    });

    await this.redis.setex(
      CacheKey.PRODUCT_FEATURED,
      CacheTTL.PRODUCT_FEATURED,
      JSON.stringify(products),
    );

    return products;
  }

  async findBySlug(slug: string): Promise<ProductWithReviewStats> {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      select: productWithCategorySelect,
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const reviewStats = await this.prisma.review.aggregate({
      where: {
        productId: product.id,
        isApproved: true,
      },
      _avg: { rating: true },
      _count: { rating: true },
    });

    return {
      ...product,
      averageRating: reviewStats._avg.rating,
      totalReviews: reviewStats._count.rating,
    };
  }

  // Admin methods
  async findAllAdmin(
    query: QueryProductDto,
  ): Promise<PaginatedResult<ProductWithCategory>> {
    const {
      page = AppConstant.DEFAULT_PAGE,
      limit = AppConstant.DEFAULT_LIMIT,
      search,
      categoryId,
      sortBy = ProductSortBy.SORT_ORDER,
      sortOrder = SortOrder.ASC,
    } = query;

    const skip = (page - 1) * limit;
    const take = Math.min(limit, AppConstant.MAX_LIMIT);

    const where: Prisma.ProductWhereInput = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput = {};
    orderBy[sortBy] = sortOrder;

    const [products, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        skip,
        take,
        select: productWithCategorySelect,
        orderBy,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products,
      meta: {
        total,
        page,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async findOne(id: string): Promise<ProductWithCategory> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      select: productWithCategorySelect,
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(dto: CreateProductDto): Promise<ProductResponse> {
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const baseSlug = slugify(dto.name, { lower: true, strict: true });
    let slug = baseSlug;
    let counter = 1;

    while (await this.prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const product = await this.prisma.product.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        price: dto.price,
        discountPrice: dto.discountPrice,
        stock: dto.stock ?? 0,
        imageUrls: dto.imageUrls ?? [],
        ingredients: dto.ingredients,
        weight: dto.weight,
        isAvailable: dto.isAvailable ?? true,
        isFeatured: dto.isFeatured ?? false,
        sortOrder: dto.sortOrder ?? 0,
        categoryId: dto.categoryId,
      },
      select: productSelect,
    });

    await this.invalidateCache();

    return product;
  }

  async update(id: string, dto: UpdateProductDto): Promise<ProductResponse> {
    const existing = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Product not found');
    }

    if (dto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }
    }

    let slug = existing.slug;
    if (dto.name && dto.name !== existing.name) {
      const baseSlug = slugify(dto.name, { lower: true, strict: true });
      slug = baseSlug;
      let counter = 1;

      while (
        await this.prisma.product.findFirst({
          where: { slug, id: { not: id } },
        })
      ) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
    }

    const product = await this.prisma.product.update({
      where: { id },
      data: {
        ...dto,
        slug,
      },
      select: productSelect,
    });

    await this.invalidateCache();

    return product;
  }

  async updateStock(id: string, dto: UpdateStockDto): Promise<ProductResponse> {
    const existing = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Product not found');
    }

    const product = await this.prisma.product.update({
      where: { id },
      data: { stock: dto.quantity },
      select: productSelect,
    });

    return product;
  }

  async updateSortOrder(
    id: string,
    dto: UpdateSortOrderDto,
  ): Promise<ProductResponse> {
    const existing = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Product not found');
    }

    const product = await this.prisma.product.update({
      where: { id },
      data: { sortOrder: dto.sortOrder },
      select: productSelect,
    });

    await this.invalidateCache();

    return product;
  }

  async delete(id: string): Promise<void> {
    const existing = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Product not found');
    }

    await this.prisma.product.delete({ where: { id } });
    await this.invalidateCache();
  }

  private async invalidateCache(): Promise<void> {
    await this.redis.del(CacheKey.PRODUCT_FEATURED);
  }
}
