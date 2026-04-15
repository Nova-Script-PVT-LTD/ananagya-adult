/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost', pathname: '/**' },
      { protocol: 'https', hostname: 'localhost', pathname: '/**' },
      { protocol: 'http', hostname: '127.0.0.1', pathname: '/**' },
      { protocol: 'https', hostname: '127.0.0.1', pathname: '/**' },
      // Match `SCRAPER_SEARCH_SITE_ORIGIN` host if you use next/image for remote thumbs
      { protocol: 'https', hostname: 'mydomain.com', pathname: '/**' },
    ],
  },
  serverExternalPackages: ['puppeteer'],
  // Serve /public/uploads as static files (Next.js does this automatically for /public)
};

export default nextConfig;
