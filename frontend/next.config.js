/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  compress: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  async redirects() {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
    const secretAdminPath = 't3ZcmY35xBQw8z';
    return [
      {
        source: `/${secretAdminPath}`,
        destination: `${backendUrl}/${secretAdminPath}/`,
        permanent: false,
      },
      {
        source: `/${secretAdminPath}/:path*`,
        destination: `${backendUrl}/${secretAdminPath}/:path*`,
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;
