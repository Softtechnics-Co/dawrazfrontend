'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '@/components/ProductCard'
import { Product } from '@/lib/types'

const PAGE_SIZE = 9

export default function FeaturedProductsGrid({ products }: { products: Product[] }) {
  const [page, setPage] = useState(1)
  const sectionRef = useRef<HTMLDivElement>(null)

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE))

  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return products.slice(start, start + PAGE_SIZE)
  }, [products, page])

  // ── Agar filtered list chhoti ho jaye (kam products) to page ko range mein rakho ──
  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [totalPages, page])

  function goToPage(p: number) {
    if (p < 1 || p > totalPages || p === page) return
    setPage(p)
    // Naye page ke products upar se dikhein, scroll thoda upar le aao
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // ── 1 2 3 ... N style number list, current page ke aas paas ke numbers dikhata he ──
  function getPageNumbers(): (number | '...')[] {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const nums = new Set<number>([1, totalPages, page, page - 1, page + 1])
    const sorted = [...nums].filter(n => n >= 1 && n <= totalPages).sort((a, b) => a - b)
    const result: (number | '...')[] = []
    let prev = 0
    for (const n of sorted) {
      if (prev && n - prev > 1) result.push('...')
      result.push(n)
      prev = n
    }
    return result
  }

  return (
    <div ref={sectionRef} className="w-full">
      {/*
        items-stretch + auto-rows-fr: har row ke saare cards ki height barabar (bara/chota nahi).
        Har card ek wrapper mein he (h-full min-w-0) taake grid cell ki poori width/height le.
      */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4 items-stretch auto-rows-fr">
        {pageItems.map(product => (
          <div key={product.id} className="flex h-full min-w-0">
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-9">
          <button
            onClick={() => goToPage(page - 1)}
            disabled={page === 1}
            aria-label="Previous page"
            className="w-9 h-9 rounded-full flex items-center justify-center border border-[#0D2440]/15 text-[#0D2440] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#0D2440]/5 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>

          {getPageNumbers().map((n, i) =>
            n === '...' ? (
              <span key={`dots-${i}`} className="w-9 h-9 flex items-center justify-center text-[#0D2440]/40 text-sm select-none">
                …
              </span>
            ) : (
              <button
                key={n}
                onClick={() => goToPage(n)}
                aria-current={n === page ? 'page' : undefined}
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                  n === page
                    ? 'text-white'
                    : 'text-[#0D2440] border border-[#0D2440]/15 hover:bg-[#0D2440]/5'
                }`}
                style={n === page ? { background: 'linear-gradient(135deg, #0D2440 0%, #1a3a5c 100%)' } : undefined}
              >
                {n}
              </button>
            )
          )}

          <button
            onClick={() => goToPage(page + 1)}
            disabled={page === totalPages}
            aria-label="Next page"
            className="w-9 h-9 rounded-full flex items-center justify-center border border-[#0D2440]/15 text-[#0D2440] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#0D2440]/5 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}