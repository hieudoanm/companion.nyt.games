import type { NextConfig } from 'next';

const NODE_ENV = process.env.NODE_ENV ?? 'development';
const SITE_BASE_PATH = NODE_ENV === 'production' ? '/@companion.nyt.games/workspace' : '';

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },

  output: 'export',
  trailingSlash: true,
  // GitHub Pages project site lives under /@companion.nyt.games/workspace/
  basePath: SITE_BASE_PATH,
  assetPrefix: SITE_BASE_PATH,
  images: { unoptimized: true },
};

export default nextConfig;
