import type { NextConfig } from "next";

// Parse the base URL to extract hostname and port
const parseBaseUrl = (url: string) => {
  try {
    const urlObj = new URL(url);
    return {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? '443' : '80'),
      protocol: urlObj.protocol.replace(':', '')
    };
  } catch {
    return {
      hostname: 'localhost',
      port: '3000',
      protocol: 'http'
    };
  }
};

const baseUrlConfig = parseBaseUrl(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000');

const nextConfig: NextConfig = {
  // Native addon — must load at runtime on the server, not via webpack
  serverExternalPackages: [
    '@napi-rs/canvas',
    '@napi-rs/canvas-linux-x64-gnu',
    '@napi-rs/canvas-linux-x64-musl',
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: baseUrlConfig.hostname,
        port: baseUrlConfig.port,
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: baseUrlConfig.hostname,
        port: baseUrlConfig.port,
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: 'yourweddingfilm-f1315f85fe61.herokuapp.com',
        port: '',
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      }
    ],
    domains: [baseUrlConfig.hostname],
  },
};

export default nextConfig;
