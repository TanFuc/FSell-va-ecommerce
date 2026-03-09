import api from './axios';
import type {
  SiteSetting,
  Banner,
  Page,
  ApiResponse,
  CreateBannerRequest,
  UpdateBannerRequest,
  CreatePageRequest,
  UpdatePageRequest,
  UpsertSettingRequest,
} from '@/types/api.types';

export const contentApi = {
  // Public
  getSettings: async (): Promise<SiteSetting[]> => {
    const response = await api.get<ApiResponse<SiteSetting[]>>('/content/settings');
    return response.data.data;
  },

  getSettingByKey: async (key: string): Promise<SiteSetting> => {
    const response = await api.get<ApiResponse<SiteSetting>>(`/content/settings/${key}`);
    return response.data.data;
  },

  getActiveBanners: async (): Promise<Banner[]> => {
    const response = await api.get<ApiResponse<Banner[]>>('/content/banners');
    return response.data.data;
  },

  getPublishedPages: async (): Promise<Page[]> => {
    const response = await api.get<ApiResponse<Page[]>>('/content/pages');
    return response.data.data;
  },

  getPageBySlug: async (slug: string): Promise<Page> => {
    const response = await api.get<ApiResponse<Page>>(`/content/pages/${slug}`);
    return response.data.data;
  },

  // Admin - Settings
  adminGetAllSettings: async (): Promise<SiteSetting[]> => {
    const response = await api.get<ApiResponse<SiteSetting[]>>('/admin/content/settings');
    return response.data.data;
  },

  adminUpsertSetting: async (data: UpsertSettingRequest): Promise<SiteSetting> => {
    const response = await api.post<ApiResponse<SiteSetting>>(
      '/admin/content/settings',
      data
    );
    return response.data.data;
  },

  adminUpsertManySettings: async (
    settings: UpsertSettingRequest[]
  ): Promise<SiteSetting[]> => {
    const response = await api.post<ApiResponse<SiteSetting[]>>(
      '/admin/content/settings/bulk',
      { settings }
    );
    return response.data.data;
  },

  adminDeleteSetting: async (key: string): Promise<void> => {
    await api.delete(`/admin/content/settings/${key}`);
  },

  // Admin - Banners
  adminGetAllBanners: async (): Promise<Banner[]> => {
    const response = await api.get<ApiResponse<Banner[]>>('/admin/content/banners');
    return response.data.data;
  },

  adminGetBannerById: async (id: string): Promise<Banner> => {
    const response = await api.get<ApiResponse<Banner>>(`/admin/content/banners/${id}`);
    return response.data.data;
  },

  adminCreateBanner: async (data: CreateBannerRequest): Promise<Banner> => {
    const response = await api.post<ApiResponse<Banner>>('/admin/content/banners', data);
    return response.data.data;
  },

  adminUpdateBanner: async (id: string, data: UpdateBannerRequest): Promise<Banner> => {
    const response = await api.patch<ApiResponse<Banner>>(
      `/admin/content/banners/${id}`,
      data
    );
    return response.data.data;
  },

  adminDeleteBanner: async (id: string): Promise<void> => {
    await api.delete(`/admin/content/banners/${id}`);
  },

  // Admin - Pages
  adminGetAllPages: async (): Promise<Page[]> => {
    const response = await api.get<ApiResponse<Page[]>>('/admin/content/pages');
    return response.data.data;
  },

  adminGetPageById: async (id: string): Promise<Page> => {
    const response = await api.get<ApiResponse<Page>>(`/admin/content/pages/${id}`);
    return response.data.data;
  },

  adminCreatePage: async (data: CreatePageRequest): Promise<Page> => {
    const response = await api.post<ApiResponse<Page>>('/admin/content/pages', data);
    return response.data.data;
  },

  adminUpdatePage: async (id: string, data: UpdatePageRequest): Promise<Page> => {
    const response = await api.patch<ApiResponse<Page>>(
      `/admin/content/pages/${id}`,
      data
    );
    return response.data.data;
  },

  adminDeletePage: async (id: string): Promise<void> => {
    await api.delete(`/admin/content/pages/${id}`);
  },
};
