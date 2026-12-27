import path from 'path'
import { fileURLToPath } from 'url'
import { createRequire } from 'module'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const require = createRequire(import.meta.url)

// Cloud Run / Hostinger (self-hosted) use the custom server + standalone output.
// Vercel must NOT build standalone — it conflicts with its serverless routing and
// middleware, causing broken/missing routes. Vercel sets VERCEL=1 at build time.
const isVercel = process.env.VERCEL === '1'

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output is only for self-hosted deployments (Cloud Run / Hostinger
  // via server.js). On Vercel we skip it and use the native serverless build.
  ...(isVercel ? {} : { output: 'standalone' }),
  reactStrictMode: true,
  experimental: {
    // Prevent Next.js from bundling Prisma / pg — Node.js requires them at runtime.
    serverComponentsExternalPackages: [
      '@prisma/client',
      '@aumveda/db',
      '@prisma/adapter-pg',
      'pg',
      'pg-connection-string',
    ],
    // Limit worker processes — prevents EAGAIN on shared hosting (Hostinger).
    // On Vercel, worker threads are standard and avoiding workerThreads: false prevents jest-worker child process errors.
    ...(isVercel ? {} : { workerThreads: false, cpus: 1 }),
    ...(isVercel ? {} : { outputFileTracingRoot: path.join(__dirname, '../../') }),
    // Standalone-only: pnpm's symlinked layout hides Prisma query engines from Next.js file tracing.
    // Not needed on Vercel (native serverless build handles Prisma engines itself), only for self-hosted standalone build.
    ...(isVercel
      ? {}
      : {
          outputFileTracingIncludes: {
            '/**': [
              '../../node_modules/.pnpm/@prisma+client*/node_modules/.prisma/client/**',
            ],
          },
        }),
  },

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.r2.cloudflarestorage.com' },
      { protocol: 'https', hostname: 'assets.aumveda.co' },
      { protocol: 'https', hostname: 'assets.aumveda.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'astrotalk.store' },
    ],
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // Google Places, Calendly widget, GTM/GA4/Google Ads, Meta Pixel, Mux — needed by Portal, Ad Tracking & Reels.
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' *.googletagmanager.com *.google-analytics.com *.googleadservices.com *.doubleclick.net connect.facebook.net maps.googleapis.com *.gstatic.com assets.calendly.com *.mux.com",
              "style-src 'self' 'unsafe-inline' fonts.googleapis.com assets.calendly.com",
              "font-src 'self' fonts.gstatic.com assets.calendly.com",
              "img-src 'self' data: blob: *.r2.cloudflarestorage.com assets.aumveda.co assets.aumveda.com lh3.googleusercontent.com images.unsplash.com *.unsplash.com *.googleusercontent.com maps.gstatic.com *.gstatic.com astrotalk.store *.astrotalk.store www.facebook.com *.facebook.com connect.facebook.net *.google-analytics.com *.googletagmanager.com *.googleadservices.com *.doubleclick.net www.google.com image.mux.com",
              // blob: — the homepage's master film (MasterFilm.tsx) is fetched and
              // played from a same-origin-created object URL for reliable scroll-seeking.
              "media-src 'self' blob: *.r2.cloudflarestorage.com assets.aumveda.co assets.aumveda.com stream.mux.com",
              // Calendly booking embed, Meta Pixel, & GTM/Google Ads iframes.
              "frame-src 'self' *.youtube.com *.youtube-nocookie.com calendly.com *.calendly.com *.googletagmanager.com *.doubleclick.net www.facebook.com *.facebook.com www.google.com",
              // Places autocomplete, Calendly widget, Meta Pixel/CAPI Gateway, Google Analytics/Ads, Mux.
              "connect-src 'self' *.aumveda.co *.aumveda.com *.google-analytics.com *.analytics.google.com *.googletagmanager.com *.googleadservices.com *.doubleclick.net www.google.com *.google.com www.facebook.com *.facebook.com connect.facebook.net *.a.run.app *.on.aws *.supabase.co wss://*.supabase.co maps.googleapis.com *.googleapis.com calendly.com *.calendly.com *.mux.com",
            ].join('; '),
          },
        ],
      },
    ]
  },

  async redirects() {
    return [
      {
        source: '/terms',
        destination: '/terms-of-service',
        permanent: true,
      },
      {
        source: '/privacy',
        destination: '/privacy-policy',
        permanent: true,
      },
      {
        source: '/services/crystallomancy-energetic-alignment',
        destination: '/services/crystal-ball-gazing',
        permanent: true,
      },
      {
        source: '/services/tarot-intuitive-guidance',
        destination: '/services/tarot-card-reading',
        permanent: true,
      },
      {
        source: '/events/list',
        destination: '/events',
        permanent: true,
      },
      {
        source: '/events/list/',
        destination: '/events',
        permanent: true,
      },
      {
        source: '/services/aromatherapy-massage',
        destination: '/services',
        permanent: true,
      },
      {
        source: '/services/aromatherapy-massage/',
        destination: '/services',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.aumveda.co' }],
        destination: 'https://aumveda.co/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.aumveda.com' }],
        destination: 'https://aumveda.co/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'aumveda.com' }],
        destination: 'https://aumveda.co/:path*',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
