  'use client'

  import { useEffect, useState } from 'react'
  import Link from 'next/link'
  import { Clock } from 'lucide-react'

  interface RecentProduct {
    id:    string
    slug:  string
    name:  string
    price: number
    image: string
  }

  export const RECENT_KEY = 'dawraz_recently_viewed'
  const MAX_ITEMS = 8

  export function saveRecentProduct(product: RecentProduct) {
    if (typeof window === 'undefined') return
    try {
      const existing: RecentProduct[] = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
      const filtered = existing.filter(p => p.id !== product.id)
      const updated  = [product, ...filtered].slice(0, MAX_ITEMS)
      localStorage.setItem(RECENT_KEY, JSON.stringify(updated))
    } catch {}
  }

  export default function RecentlyViewed({ currentId }: { currentId?: string }) {
    const [products, setProducts] = useState<RecentProduct[]>([])

    useEffect(() => {
      try {
        const stored: RecentProduct[] = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
        // Current product ko exclude karo
        setProducts(stored.filter(p => p.id !== currentId).slice(0, 6))
      } catch {}
    }, [currentId])

    if (products.length === 0) return null

    return (
      <section className="py-10  border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-6">
            <Clock size={18} className="text-white" />
<h2 className="text-xl font-bold text-[#1a3a5c]">Recently Viewed</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {products.map((product, i) => (
              <Link key={product.id} href={`/products/${product.slug || product.id}`}
                className="group animate-fade-in-up"
                style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="relative aspect-square rounded-xl overflow-hidden bg-white/10 border border-white/20 group-hover:border-white/50 transition-colors duration-300 mb-2">
                  {product.image ? (
                    <img src={product.image} alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/20 text-xs">No image</div>
                  )}
                </div>
                <p className="text-xs font-semibold text-white line-clamp-1 group-hover:text-white/70 transition-colors">
                  {product.name}
                </p>
                <p className="text-xs font-bold text-white mt-0.5">
                  ₨{product.price.toLocaleString()}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    )
  }