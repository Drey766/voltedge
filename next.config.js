/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable Next.js automatic font optimisation.
  // We load fonts via CSS @import in globals.css instead of next/font/google.
  // This prevents the Windows dev-server timeout that crashes the layout chunk.
  optimizeFonts: false,
  images: {
    // Whitelist all external domains used for product/blog images
    remotePatterns: [
      {
        // Supabase Storage — product images uploaded by admin
        protocol: 'https',
        hostname: '**.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      {
        // Unsplash — high-quality placeholder/seed images
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        // Placeholder image service for dev/testing
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        // Another common placeholder service
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
      {
        // CDN sometimes used by Kenyan electronics suppliers
        protocol: 'https',
        hostname: '**.cloudinary.com',
      },
      {
        // digitalstore.co.ke CDN — used by real product seed images
        protocol: 'https',
        hostname: 'www.digitalstore.co.ke',
      },
    ],
  },
  // Enable experimental features for better performance
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
}

module.exports = nextConfig
