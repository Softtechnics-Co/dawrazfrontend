import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin',
        '/login',
        '/signup',
        '/cart',
        '/checkout',
        '/profile',
        '/my-orders',
        '/order-success',
      ],
    },
    sitemap: 'https://www.dawrazcollection.com/sitemap.xml',
  }
}
