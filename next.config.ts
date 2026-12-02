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
        source: '/contact',
        destination: '/',
        permanent: true,
      },
      {
        source: '/about/company',
        destination: '/about.html',
        permanent: false,
      },
      {
        source: '/about/team',
        destination: '/team.html',
        permanent: false,
      },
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
        { source: '/about', destination: '/about.html' },
        { source: '/products', destination: '/products.html' },
        { source: '/careers', destination: '/careers.html' },
        { source: '/contact-us', destination: '/contact-us.html' },
      ],
    };
  },
};

export default nextConfig;
