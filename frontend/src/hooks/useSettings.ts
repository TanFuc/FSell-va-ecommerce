'use client';

import { useQuery } from '@tanstack/react-query';
import { contentApi } from '@/lib/api/content.api';
import type { SiteSetting } from '@/types/api.types';

export function useSettings(): Record<string, string> {
  const { data } = useQuery<SiteSetting[]>({
    queryKey: ['content', 'settings'],
    queryFn: () => contentApi.getSettings(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  if (!data) return {};
  return Object.fromEntries(data.map((s) => [s.key, s.value]));
}

// Server-side function for fetching settings
export async function getSettings(): Promise<Record<string, string>> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/settings`, {
      next: { revalidate: 600 },
    });

    if (!res.ok) {
      return {};
    }

    const json = await res.json() as { data: SiteSetting[] };
    const data = json.data;
    return Object.fromEntries(data.map((s) => [s.key, s.value]));
  } catch {
    return {};
  }
}
