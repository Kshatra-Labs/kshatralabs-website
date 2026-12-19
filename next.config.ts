import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  outputFileTracingRoot: path.resolve(__dirname),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "assets.aceternity.com",
      },
      {
        protocol: "https",
        hostname: "media.licdn.com",
      },
      {
        protocol: "https",
        hostname: "static.vecteezy.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'kshatralabs-website\\.vercel\\.app' }],
        destination: 'https://www.kshatralabs.in/:path*',
        permanent: true,
      },
      ...[
        ['/index.html', '/'],
        ['/about', '/about.html'],
        ['/about/company', '/about.html'],
        ['/about/team', '/team.html'],
        ['/careers.html', '/careers'],
        ['/contact-us', '/contact-us.html'],
        ['/contact', '/contact-us.html'],
      ].map(([source, destination]) => ({ source, destination, permanent: true })),
      {
        source: '/products/hawk',
        destination: '/hawk.html',
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/', destination: '/index.html' },
        { source: '/products', destination: '/products.html' },
        { source: '/careers', destination: '/careers.html' },
      ],
    };
  },
};

export default nextConfig;
