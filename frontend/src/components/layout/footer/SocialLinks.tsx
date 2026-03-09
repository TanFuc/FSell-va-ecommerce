'use client';

import { useSettings } from '@/hooks/useSettings';

export function SocialLinks(): React.JSX.Element {
  const settings = useSettings();

  const socialLinks = [
    { key: 'social.facebook_url', label: 'Facebook', icon: '📘' },
    { key: 'social.instagram_url', label: 'Instagram', icon: '📷' },
    { key: 'social.tiktok_url', label: 'TikTok', icon: '🎵' },
    { key: 'social.zalo_url', label: 'Zalo', icon: '💬' },
  ];

  const activeSocials = socialLinks.filter((social) => settings[social.key]);

  if (activeSocials.length === 0) {
    return <></>;
  }

  return (
    <div className="flex items-center space-x-4">
      {activeSocials.map((social) => (
        <a
          key={social.key}
          href={settings[social.key]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xl transition-opacity hover:opacity-80"
          aria-label={social.label}
        >
          {social.icon}
        </a>
      ))}
    </div>
  );
}
