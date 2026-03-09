import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';
import slugify from 'slugify';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto, UpdateSortOrderDto } from './dto/update-category.dto';
import {
  CategoryResponse,
  CategoryWithProductCount,
} from './interfaces/category-response.interface';
import { CacheKey, CacheTTL } from '../../common/constants/cache-keys.constant';
import { EnvironmentVariables } from '../../config/env.interface';

const categorySelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  imageUrl: true,
  sortOrder: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class CategoriesService {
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
  async findAllActive(): Promise<CategoryResponse[]> {
    const cached = await this.redis.get(CacheKey.CATEGORY_LIST);
    if (cached) {
      return JSON.parse(cached) as CategoryResponse[];
    }

    const categories = await this.prisma.category.findMany({
      where: { isActive: true },
      select: categorySelect,
      orderBy: { sortOrder: 'asc' },
    });

    await this.redis.setex(
      CacheKey.CATEGORY_LIST,
      CacheTTL.CATEGORY_LIST,
      JSON.stringify(categories),
    );

    return categories;
  }

  async findBySlug(slug: string): Promise<CategoryWithProductCount> {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      select: {
        ...categorySelect,
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  // Admin methods
  async findAll(): Promise<CategoryWithProductCount[]> {
    const categories = await this.prisma.category.findMany({
      select: {
        ...categorySelect,
        _count: {
          select: { products: true },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    return categories;
  }

  async findOne(id: string): Promise<CategoryWithProductCount> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      select: {
        ...categorySelect,
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async create(dto: CreateCategoryDto): Promise<CategoryResponse> {
    const slug = slugify(dto.name, { lower: true, strict: true });

    const existing = await this.prisma.category.findFirst({
      where: {
        OR: [{ name: dto.name }, { slug }],
      },
    });

    if (existing) {
      throw new ConflictException('Category name or slug already exists');
    }

    const category = await this.prisma.category.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        imageUrl: dto.imageUrl,
        sortOrder: dto.sortOrder ?? 0,
        isActive: dto.isActive ?? true,
      },
      select: categorySelect,
    });

    await this.invalidateCache();

    return category;
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<CategoryResponse> {
    const existing = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Category not found');
    }

    let slug = existing.slug;
    if (dto.name && dto.name !== existing.name) {
      slug = slugify(dto.name, { lower: true, strict: true });

      const slugExists = await this.prisma.category.findFirst({
        where: {
          slug,
          id: { not: id },
        },
      });

      if (slugExists) {
        throw new ConflictException('Category slug already exists');
      }
    }

    const category = await this.prisma.category.update({
      where: { id },
      data: {
        ...dto,
        slug,
      },
      select: categorySelect,
    });

    await this.invalidateCache();

    return category;
  }

  async updateSortOrder(
    id: string,
    dto: UpdateSortOrderDto,
  ): Promise<CategoryResponse> {
    const existing = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Category not found');
    }

    const category = await this.prisma.category.update({
      where: { id },
      data: { sortOrder: dto.sortOrder },
      select: categorySelect,
    });

    await this.invalidateCache();

    return category;
  }

  async delete(id: string): Promise<void> {
    const existing = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException('Category not found');
    }

    if (existing._count.products > 0) {
      throw new ConflictException(
        'Cannot delete category with existing products',
      );
    }

    await this.prisma.category.delete({ where: { id } });
    await this.invalidateCache();
  }

  private async invalidateCache(): Promise<void> {
    await this.redis.del(CacheKey.CATEGORY_LIST);
  }
}
