import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ContentService } from './content.service';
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
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';

@ApiTags('Admin - Content')
@ApiBearerAuth()
@Controller('admin/content')
@Roles(Role.ADMIN)
export class AdminContentController {
  constructor(private readonly contentService: ContentService) {}

  // Site Settings
  @Get('settings')
  @ApiOperation({ summary: 'Get all site settings' })
  @ApiResponse({ status: 200, description: 'Settings retrieved successfully' })
  async getAllSettings(): Promise<SiteSettingResponse[]> {
    return this.contentService.getAllSettings();
  }

  @Post('settings')
  @ApiOperation({ summary: 'Create or update a site setting' })
  @ApiResponse({ status: 201, description: 'Setting upserted successfully' })
  async upsertSetting(
    @Body() dto: UpsertSiteSettingDto,
  ): Promise<SiteSettingResponse> {
    return this.contentService.upsertSetting(dto);
  }

  @Post('settings/bulk')
  @ApiOperation({ summary: 'Create or update multiple site settings' })
  @ApiResponse({ status: 201, description: 'Settings upserted successfully' })
  async upsertManySettings(
    @Body() dto: UpsertManySettingsDto,
  ): Promise<SiteSettingResponse[]> {
    return this.contentService.upsertManySettings(dto);
  }

  @Delete('settings/:key')
  @ApiOperation({ summary: 'Delete a site setting' })
  @ApiResponse({ status: 200, description: 'Setting deleted successfully' })
  @ApiResponse({ status: 404, description: 'Setting not found' })
  async deleteSetting(@Param('key') key: string): Promise<{ message: string }> {
    await this.contentService.deleteSetting(key);
    return { message: 'Setting deleted successfully' };
  }

  // Banners
  @Get('banners')
  @ApiOperation({ summary: 'Get all banners' })
  @ApiResponse({ status: 200, description: 'Banners retrieved successfully' })
  async getAllBanners(): Promise<BannerResponse[]> {
    return this.contentService.getAllBanners();
  }

  @Get('banners/:id')
  @ApiOperation({ summary: 'Get banner by ID' })
  @ApiResponse({ status: 200, description: 'Banner retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  async getBannerById(@Param('id') id: string): Promise<BannerResponse> {
    return this.contentService.getBannerById(id);
  }

  @Post('banners')
  @ApiOperation({ summary: 'Create a banner' })
  @ApiResponse({ status: 201, description: 'Banner created successfully' })
  async createBanner(@Body() dto: CreateBannerDto): Promise<BannerResponse> {
    return this.contentService.createBanner(dto);
  }

  @Patch('banners/:id')
  @ApiOperation({ summary: 'Update a banner' })
  @ApiResponse({ status: 200, description: 'Banner updated successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  async updateBanner(
    @Param('id') id: string,
    @Body() dto: UpdateBannerDto,
  ): Promise<BannerResponse> {
    return this.contentService.updateBanner(id, dto);
  }

  @Delete('banners/:id')
  @ApiOperation({ summary: 'Delete a banner' })
  @ApiResponse({ status: 200, description: 'Banner deleted successfully' })
  @ApiResponse({ status: 404, description: 'Banner not found' })
  async deleteBanner(@Param('id') id: string): Promise<{ message: string }> {
    await this.contentService.deleteBanner(id);
    return { message: 'Banner deleted successfully' };
  }

  // Pages
  @Get('pages')
  @ApiOperation({ summary: 'Get all pages' })
  @ApiResponse({ status: 200, description: 'Pages retrieved successfully' })
  async getAllPages(): Promise<PageResponse[]> {
    return this.contentService.getAllPages();
  }

  @Get('pages/:id')
  @ApiOperation({ summary: 'Get page by ID' })
  @ApiResponse({ status: 200, description: 'Page retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  async getPageById(@Param('id') id: string): Promise<PageResponse> {
    return this.contentService.getPageById(id);
  }

  @Post('pages')
  @ApiOperation({ summary: 'Create a page' })
  @ApiResponse({ status: 201, description: 'Page created successfully' })
  async createPage(@Body() dto: CreatePageDto): Promise<PageResponse> {
    return this.contentService.createPage(dto);
  }

  @Patch('pages/:id')
  @ApiOperation({ summary: 'Update a page' })
  @ApiResponse({ status: 200, description: 'Page updated successfully' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  async updatePage(
    @Param('id') id: string,
    @Body() dto: UpdatePageDto,
  ): Promise<PageResponse> {
    return this.contentService.updatePage(id, dto);
  }

  @Delete('pages/:id')
  @ApiOperation({ summary: 'Delete a page' })
  @ApiResponse({ status: 200, description: 'Page deleted successfully' })
  @ApiResponse({ status: 404, description: 'Page not found' })
  async deletePage(@Param('id') id: string): Promise<{ message: string }> {
    await this.contentService.deletePage(id);
    return { message: 'Page deleted successfully' };
  }
}
