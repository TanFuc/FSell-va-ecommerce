import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { PrismaService } from '../../prisma/prisma.service';
import { UpsertSiteSettingDto } from './dto/upsert-site-setting.dto';
import { UpsertManySettingsDto } from './dto/upsert-many-settings.dto';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import {
  SiteSettingResponse,
  BannerResponse,
  PageResponse,
} from './interfaces/content-response.interface';
import { CacheKey } from '../../common/constants/cache-keys.constant';
import { AppConstant } from '../../common/constants/app.constant';

@Injectable()
export class ContentService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  // Site Settings
  async getAllSettings(): Promise<SiteSettingResponse[]> {
    const cached = await this.cacheManager.get<SiteSettingResponse[]>(
      CacheKey.SITE_SETTINGS,
    );

    if (cached) {
      return cached;
    }

    const settings = await this.prisma.siteSetting.findMany({
      orderBy: { key: 'asc' },
    });

    await this.cacheManager.set(
      CacheKey.SITE_SETTINGS,
      settings,
      AppConstant.CACHE_TTL,
    );

    return settings;
  }

  async getSettingByKey(key: string): Promise<SiteSettingResponse> {
    const setting = await this.prisma.siteSetting.findUnique({
      where: { key },
    });

    if (!setting) {
      throw new NotFoundException(`Setting with key '${key}' not found`);
    }

    return setting;
  }

  async upsertSetting(dto: UpsertSiteSettingDto): Promise<SiteSettingResponse> {
    const setting = await this.prisma.siteSetting.upsert({
      where: { key: dto.key },
      update: { value: dto.value },
      create: { key: dto.key, value: dto.value },
    });

    await this.cacheManager.del(CacheKey.SITE_SETTINGS);

    return setting;
  }

  async upsertManySettings(
    dto: UpsertManySettingsDto,
  ): Promise<SiteSettingResponse[]> {
    const results = await this.prisma.$transaction(
      dto.settings.map((setting) =>
        this.prisma.siteSetting.upsert({
          where: { key: setting.key },
          update: { value: setting.value },
          create: { key: setting.key, value: setting.value },
        }),
      ),
    );

    await this.cacheManager.del(CacheKey.SITE_SETTINGS);

    return results;
  }

  async deleteSetting(key: string): Promise<void> {
    const setting = await this.prisma.siteSetting.findUnique({
      where: { key },
    });

    if (!setting) {
      throw new NotFoundException(`Setting with key '${key}' not found`);
    }

    await this.prisma.siteSetting.delete({ where: { key } });
    await this.cacheManager.del(CacheKey.SITE_SETTINGS);
  }

  // Banners
  async getActiveBanners(): Promise<BannerResponse[]> {
    const cached = await this.cacheManager.get<BannerResponse[]>(
      CacheKey.BANNERS_ACTIVE,
    );

    if (cached) {
      return cached;
    }

    const banners = await this.prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });

    await this.cacheManager.set(
      CacheKey.BANNERS_ACTIVE,
      banners,
      AppConstant.CACHE_TTL,
    );

    return banners;
  }

  async getAllBanners(): Promise<BannerResponse[]> {
    return this.prisma.banner.findMany({
      orderBy: { order: 'asc' },
    });
  }

  async getBannerById(id: string): Promise<BannerResponse> {
    const banner = await this.prisma.banner.findUnique({
      where: { id },
    });

    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    return banner;
  }

  async createBanner(dto: CreateBannerDto): Promise<BannerResponse> {
    const banner = await this.prisma.banner.create({
      data: {
        title: dto.title,
        imageUrl: dto.imageUrl,
        linkUrl: dto.linkUrl,
        isActive: dto.isActive ?? true,
        order: dto.order ?? 0,
      },
    });

    await this.invalidateBannerCache();

    return banner;
  }

  async updateBanner(id: string, dto: UpdateBannerDto): Promise<BannerResponse> {
    const banner = await this.prisma.banner.findUnique({
      where: { id },
    });

    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    const updatedBanner = await this.prisma.banner.update({
      where: { id },
      data: dto,
    });

    await this.invalidateBannerCache();

    return updatedBanner;
  }

  async deleteBanner(id: string): Promise<void> {
    const banner = await this.prisma.banner.findUnique({
      where: { id },
    });

    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    await this.prisma.banner.delete({ where: { id } });
    await this.invalidateBannerCache();
  }

  private async invalidateBannerCache(): Promise<void> {
    await this.cacheManager.del(CacheKey.BANNERS_ACTIVE);
  }

  // Pages
  async getPublishedPages(): Promise<PageResponse[]> {
    return this.prisma.page.findMany({
      where: { isPublished: true },
      orderBy: { title: 'asc' },
    });
  }

  async getPageBySlug(slug: string): Promise<PageResponse> {
    const cacheKey = `${CacheKey.PAGE_PREFIX}${slug}`;
    const cached = await this.cacheManager.get<PageResponse>(cacheKey);

    if (cached) {
      return cached;
    }

    const page = await this.prisma.page.findUnique({
      where: { slug, isPublished: true },
    });

    if (!page) {
      throw new NotFoundException('Page not found');
    }

    await this.cacheManager.set(cacheKey, page, AppConstant.CACHE_TTL);

    return page;
  }

  async getAllPages(): Promise<PageResponse[]> {
    return this.prisma.page.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async getPageById(id: string): Promise<PageResponse> {
    const page = await this.prisma.page.findUnique({
      where: { id },
    });

    if (!page) {
      throw new NotFoundException('Page not found');
    }

    return page;
  }

  async createPage(dto: CreatePageDto): Promise<PageResponse> {
    const page = await this.prisma.page.create({
      data: {
        slug: dto.slug,
        title: dto.title,
        content: dto.content,
        isPublished: dto.isPublished ?? false,
      },
    });

    return page;
  }

  async updatePage(id: string, dto: UpdatePageDto): Promise<PageResponse> {
    const page = await this.prisma.page.findUnique({
      where: { id },
    });

    if (!page) {
      throw new NotFoundException('Page not found');
    }

    const updatedPage = await this.prisma.page.update({
      where: { id },
      data: dto,
    });

    // Invalidate cache for old and new slug
    await this.cacheManager.del(`${CacheKey.PAGE_PREFIX}${page.slug}`);
    if (dto.slug && dto.slug !== page.slug) {
      await this.cacheManager.del(`${CacheKey.PAGE_PREFIX}${dto.slug}`);
    }

    return updatedPage;
  }

  async deletePage(id: string): Promise<void> {
    const page = await this.prisma.page.findUnique({
      where: { id },
    });

    if (!page) {
      throw new NotFoundException('Page not found');
    }

    await this.prisma.page.delete({ where: { id } });
    await this.cacheManager.del(`${CacheKey.PAGE_PREFIX}${page.slug}`);
  }
}
