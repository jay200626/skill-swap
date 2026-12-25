/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['better-sqlite3'],
  experimental: {
    serverActions: {
      // Local use is localhost. The wildcard entries allow the cloud preview proxy.
      allowedOrigins: ['localhost:3000', 'localhost:3001', '*.freebuff.site', '*.agent37.app'],
    },
  },
};

export default nextConfig;
