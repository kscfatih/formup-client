import type { NextConfig } from "next";
import withPWA from "@ducanh2912/next-pwa";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'api.formupplus.com' },
      { protocol: 'https', hostname: '**' },
    ],
  },
  typescript: { ignoreBuildErrors: true },
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,
  turbopack: {},
  serverExternalPackages: ['@google/generative-ai'],
  experimental: {
    optimizePackageImports: ['lucide-react', 'date-fns'],
  },
};

export default withPWA({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  workboxOptions: { disableDevLogs: true },
})(nextConfig);
