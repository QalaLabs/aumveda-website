import type { MetadataRoute } from 'next'
import { BASE_URL } from '@/lib/content/seo'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/api/',
          '/dashboard/',
          '/practitioner/',
          '/checkout/',
          '/login',
          '/register',
        ],
      },
    ],
    sitemap: [
      `${BASE_URL}/sitemap.xml`,
      `${BASE_URL}/sitemap-categories.xml`,
      `${BASE_URL}/sitemap-media.xml`,
    ],
  }
}
