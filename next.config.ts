import type { NextConfig } from "next";

const RAW_BACKEND_URL =
  process.env.BACKEND_URL || 'https://gridironpulse-backend.onrender.com';
const BACKEND_URL = RAW_BACKEND_URL.replace(/\/api\/?$/, '').replace(/\/$/, '');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    devtoolSegmentExplorer: false,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
