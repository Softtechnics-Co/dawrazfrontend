'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { searchProducts } from '@/lib/api'
import { Product } from '@/lib/types'
import ProductCard from '@/components/ProductCard'
import SearchBar from '@/components/SearchBar'
import { Loader2, SearchX } from 'lucide-react'

function SearchResults() {
  const searchParams  = useSearchParams()
  const q             = searchParams.get('q') || ''

  const [products, setProducts]   = useState<Product[]>([])
  const [loading, setLoading]     = useState(false)
  const [searched, setSearched]   = useState('')

  useEffect(() => {
    if (!q) return
    setLoading(true)
    setSearched(q)
    searchProducts(q)
      .then(setProducts)
      .finally(() => setLoading(false))
  }, [q])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search box */}
      <div className="max-w-xl mb-8">
        <SearchBar fullPage placeholder="Kuch aur dhundhein..." />
      </div>

      {searched && (
        <p className="text-gray-500 text-sm mb-6">
          {loading ? 'Searching...' : (
            <><strong>"{searched}"</strong> ke liye <strong>{products.length}</strong> results mile</>
          )}
        </p>
      )}

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-dawraz-gold" />
        </div>
      )}

      {!loading && products.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      {!loading && searched && products.length === 0 && (
        <div className="text-center py-20">
          <SearchX size={48} className="mx-auto mb-4 text-gray-200" />
          <p className="text-xl font-semibold text-gray-600">Koi product nahi mila</p>
          <p className="text-gray-400 mt-2">"{searched}" ke liye koi cheez nahi mili — koi aur naam try karein</p>
        </div>
      )}
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchResults />
    </Suspense>
  )
}
