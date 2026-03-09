import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin', 'vietnamese'] });

export const metadata: Metadata = {
  title: {
    default: 'Tiệm Bánh Nhà Làm',
    template: '%s | Tiệm Bánh Nhà Làm',
  },
  description:
    'Tiệm bánh nhà làm với các loại bánh tươi ngon, được làm thủ công từ nguyên liệu tự nhiên.',
  keywords: ['bánh', 'tiệm bánh', 'bánh nhà làm', 'bakery', 'homemade'],
  authors: [{ name: 'Tiệm Bánh Nhà Làm' }],
  creator: 'Tiệm Bánh Nhà Làm',
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  ),
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: 'Tiệm Bánh Nhà Làm',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
