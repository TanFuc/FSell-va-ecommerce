'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useSettings } from '@/hooks/useSettings';
import { FooterLinks } from './FooterLinks';
import { SocialLinks } from './SocialLinks';

export function Footer(): React.JSX.Element {
  const settings = useSettings();

  const siteName = settings['general.site_name'] ?? 'Tiệm Bánh';
  const logoUrl = settings['general.logo_url'];
  const address = settings['contact.address'];
  const phone = settings['contact.phone'];
  const email = settings['contact.email'];

  return (
    <footer className="border-t bg-background">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={siteName}
                  width={40}
                  height={40}
                  className="h-10 w-auto"
                />
              ) : (
                <span className="font-bold text-xl">{siteName}</span>
              )}
            </Link>
            <p className="text-sm text-muted-foreground">
              {settings['general.tagline'] ?? 'Bánh ngon từ tâm, gửi trao yêu thương'}
            </p>
            <SocialLinks />
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold">Liên kết nhanh</h3>
            <FooterLinks />
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="mb-4 text-sm font-semibold">Liên hệ</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {address && (
                <li className="flex items-start">
                  <span className="mr-2">📍</span>
                  <span>{address}</span>
                </li>
              )}
              {phone && (
                <li className="flex items-center">
                  <span className="mr-2">📞</span>
                  <a href={`tel:${phone}`} className="hover:text-primary">
                    {phone}
                  </a>
                </li>
              )}
              {email && (
                <li className="flex items-center">
                  <span className="mr-2">✉️</span>
                  <a href={`mailto:${email}`} className="hover:text-primary">
                    {email}
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="mb-4 text-sm font-semibold">Giờ mở cửa</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>{settings['contact.working_hours'] ?? 'Thứ 2 - Chủ nhật: 8:00 - 20:00'}</p>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {siteName}. Tất cả quyền được bảo lưu.
          </p>
        </div>
      </div>
    </footer>
  );
}
