'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SettingsForm } from '@/components/admin/SettingsForm';
import { Skeleton } from '@/components/ui/skeleton';
import { contentApi } from '@/lib/api/content.api';

export default function AdminSettingsPage(): React.JSX.Element {
  const { data: settings, isLoading } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: contentApi.adminGetAllSettings,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Cai dat</h1>
          <p className="text-muted-foreground">Quan ly cai dat trang web</p>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      </div>
    );
  }

  // Group settings by key prefix
  const groupedSettings: Record<string, typeof settings> = {};
  settings?.forEach((setting) => {
    const group = setting.key.split('.')[0] ?? 'general';
    if (!groupedSettings[group]) {
      groupedSettings[group] = [];
    }
    groupedSettings[group]?.push(setting);
  });

  const groupLabels: Record<string, string> = {
    general: 'Thong tin chung',
    contact: 'Lien he',
    social: 'Mang xa hoi',
    seo: 'SEO',
    home: 'Trang chu',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Cai dat</h1>
        <p className="text-muted-foreground">Quan ly cai dat trang web</p>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedSettings).map(([group, groupSettings]) => (
          <Card key={group}>
            <CardHeader>
              <CardTitle>{groupLabels[group] ?? group}</CardTitle>
            </CardHeader>
            <CardContent>
              <SettingsForm settings={groupSettings ?? []} group={group} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
