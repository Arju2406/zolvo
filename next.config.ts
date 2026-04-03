import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // Allow the Zolvo API server for any remote images if needed
    remotePatterns: [
      { protocol: 'http', hostname: '18.188.82.54' },
    ],
  },
};

export default nextConfig;
