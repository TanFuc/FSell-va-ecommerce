import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ContentService } from './content.service';
import {
  SiteSettingResponse,
  BannerResponse,
  PageResponse,
} from './interfaces/content-response.interface';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Content')
@Controller('content')
@Public()
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Get('settings')
  @ApiOperation({ summary: 'Get all site settings' })
  @ApiResponse({ status: 200, description: 'Settings retrieved successfully' })
  async getAllSettings(): Promise<SiteSettingResponse[]> {
    return this.contentService.getAllSettings();
  }

  @Get('settings/:key')
  @ApiOperation({ summary: 'Get setting by key' })
  @ApiResponse({ status: 200, description: 'Setting retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Setting not found' })
  async getSettingByKey(@Param('key') key: string): Promise<SiteSettingResponse> {
    return this.contentService.getSettingByKey(key);
  }

  @Get('banners')
  @ApiOperation({ summary: 'Get active banners' })
  @ApiResponse({ status: 200, description: 'Banners retrieved successfully' })
  async getActiveBanners(): Promise<BannerResponse[]> {
    return this.contentService.getActiveBanners();
  }

  @Get('pages')
  @ApiOperation({ summary: 'Get published pages list' })
  @ApiResponse({ status: 200, description: 'Pages retrieved successfully' })
  async getPublishedPages(): Promise<PageResponse[]> {
    return this.contentService.getPublishedPages();
  }

  @Get('pages/:slug')
  @ApiOperation({ summary: 'Get page by slug' })
  @ApiResponse({ status: 200, description: 'Page retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  async getPageBySlug(@Param('slug') slug: string): Promise<PageResponse> {
    return this.contentService.getPageBySlug(slug);
  }
}
