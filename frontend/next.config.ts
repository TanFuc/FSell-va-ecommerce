import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '9000',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.minio.io',
        pathname: '/**',
      },
    ],
  },
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
};

export default nextConfig;
