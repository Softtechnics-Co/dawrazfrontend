import type { Metadata } from 'next'
import { getProductById } from '@/lib/api'
import ProductDetailClient from '@/components/ProductDetailClient'

const SITE_URL  = 'https://www.dawrazcollection.com'
const SITE_NAME = "Dawra'z Collection"

function stripHtmlForMeta(html: string): string {
  if (!html) return ''
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#\d+;/g, ' ')
    .replace(/&[a-z]+;/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

type PageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const product = await getProductById(id)

  if (!product) {
    return {
      title: `Product Not Found | ${SITE_NAME}`,
      description: `This product could not be found on ${SITE_NAME}.`,
    }
  }

  const image = product.image || product.images?.[0] || `${SITE_URL}/logo.png`
  const rawDesc = stripHtmlForMeta(product.description)
  const description = rawDesc
    ? `${rawDesc.slice(0, 140)}${rawDesc.length > 140 ? '…' : ''} — Rs.${product.price.toLocaleString()}. Shop now at ${SITE_NAME}.`
    : `Buy ${product.name} for Rs.${product.price.toLocaleString()} at ${SITE_NAME}. Free delivery across Pakistan, Cash on Delivery available.`
  const title = `Buy ${product.name} Online | ${SITE_NAME}`
  const url   = `${SITE_URL}/products/${product.slug || product.id}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title,
      description,
      url,
      siteName: SITE_NAME,
      images: [
        {
          url: image,
          width: 1200,
          height: 1200,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params
  const product = await getProductById(id)

  return <ProductDetailClient product={product} />
}