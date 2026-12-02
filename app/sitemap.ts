import type { MetadataRoute } from 'next'
import { getCategories, getProductsPaged } from '@/lib/api'

const SITE_URL = 'https://www.dawrazcollection.com'

// Sitemap har request par fresh banti hai, taake naye products foran shamil hon
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/categories`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/sale`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/shipping-info`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/exchange-policy`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/terms-conditions`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
  ]

  // Categories
  let categoryPages: MetadataRoute.Sitemap = []
  try {
    const categories = await getCategories()
    categoryPages = categories
      .filter((c) => c.slug)
      .map((c) => ({
        url: `${SITE_URL}/categories/${c.slug}`,
        lastModified: now,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }))
  } catch (e) {
    console.error('sitemap: categories fetch failed', e)
  }

  // Products (saare pages loop karke)
  let productPages: MetadataRoute.Sitemap = []
  try {
    const limit = 100
    let page = 1
    let pages = 1
    do {
      const res = await getProductsPaged({ page, limit })
      pages = res.pages || 1
      productPages.push(
        ...res.products.map((p) => ({
          url: `${SITE_URL}/products/${p.slug || p.id}`,
          lastModified: now,
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        }))
      )
      page++
    } while (page <= pages && page <= 50)
  } catch (e) {
    console.error('sitemap: products fetch failed', e)
  }

  return [...staticPages, ...categoryPages, ...productPages]
}
