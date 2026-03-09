'use client';

import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ImageUploader } from './ImageUploader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SettingsData {
  siteName: string;
  siteDescription: string;
  logo: string;
  phone: string;
  email: string;
  address: string;
  workingHours: string;
  facebook: string;
  instagram: string;
  zalo: string;
}

interface SettingsFormProps {
  settings: Record<string, string>;
  onSubmit: (data: SettingsData) => Promise<void>;
  isLoading?: boolean;
}

export function SettingsForm({
  settings,
  onSubmit,
  isLoading = false,
}: SettingsFormProps): React.JSX.Element {
  const { register, handleSubmit, watch, setValue } = useForm<SettingsData>({
    defaultValues: {
      siteName: settings.siteName ?? '',
      siteDescription: settings.siteDescription ?? '',
      logo: settings.logo ?? '',
      phone: settings.phone ?? '',
      email: settings.email ?? '',
      address: settings.address ?? '',
      workingHours: settings.workingHours ?? '',
      facebook: settings.facebook ?? '',
      instagram: settings.instagram ?? '',
      zalo: settings.zalo ?? '',
    },
  });

  const logo = watch('logo');

  const handleLogoChange = (urls: string[]): void => {
    setValue('logo', urls[0] ?? '');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Thông tin chung</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="siteName">Tên website</Label>
            <Input
              id="siteName"
              {...register('siteName')}
              placeholder="Tiệm Bánh Nhà Làm"
              disabled={isLoading}
            />
          </div>

          <div>
            <Label htmlFor="siteDescription">Mô tả website</Label>
            <Textarea
              id="siteDescription"
              {...register('siteDescription')}
              placeholder="Mô tả ngắn về website"
              rows={2}
              disabled={isLoading}
            />
          </div>

          <div>
            <Label>Logo</Label>
            <ImageUploader
              value={logo ? [logo] : []}
              onChange={handleLogoChange}
              maxFiles={1}
              folder="settings"
              className="mt-2"
            />
          </div>
        </CardContent>
      </Card>

      {/* Contact Info */}
      <Card>
        <CardHeader>
          <CardTitle>Thông tin liên hệ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="phone">Số điện thoại</Label>
            <Input
              id="phone"
              {...register('phone')}
              placeholder="0123 456 789"
              disabled={isLoading}
            />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              {...register('email')}
              placeholder="contact@example.com"
              disabled={isLoading}
            />
          </div>

          <div>
            <Label htmlFor="address">Địa chỉ</Label>
            <Textarea
              id="address"
              {...register('address')}
              placeholder="Địa chỉ cửa hàng"
              rows={2}
              disabled={isLoading}
            />
          </div>

          <div>
            <Label htmlFor="workingHours">Giờ làm việc</Label>
            <Input
              id="workingHours"
              {...register('workingHours')}
              placeholder="8:00 - 21:00 (T2 - CN)"
              disabled={isLoading}
            />
          </div>
        </CardContent>
      </Card>

      {/* Social Links */}
      <Card>
        <CardHeader>
          <CardTitle>Mạng xã hội</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="facebook">Facebook</Label>
            <Input
              id="facebook"
              {...register('facebook')}
              placeholder="https://facebook.com/..."
              disabled={isLoading}
            />
          </div>

          <div>
            <Label htmlFor="instagram">Instagram</Label>
            <Input
              id="instagram"
              {...register('instagram')}
              placeholder="https://instagram.com/..."
              disabled={isLoading}
            />
          </div>

          <div>
            <Label htmlFor="zalo">Zalo</Label>
            <Input
              id="zalo"
              {...register('zalo')}
              placeholder="https://zalo.me/..."
              disabled={isLoading}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Đang lưu...' : 'Lưu cài đặt'}
        </Button>
      </div>
    </form>
  );
}
