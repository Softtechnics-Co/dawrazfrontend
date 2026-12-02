'use client'

import { useRef } from 'react'
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { Product } from '@/lib/types'
import ProductCard from '@/components/ProductCard'

export default function PopularProductsRow({ products }: { products: Product[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)

  function scroll(dir: 'left' | 'right') {
    if (!scrollRef.current) return
    const amount = scrollRef.current.clientWidth * 0.8
    scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' })
  }

  if (products.length === 0) return null

  return (
    <section className="pt-14 pb-4 sm:pt-20 sm:pb-6 lg:pt-24 w-full relative z-10">
      <style>{`
        .popular-scroll { scrollbar-width: none; -ms-overflow-style: none; }
        .popular-scroll::-webkit-scrollbar { display: none; }
        .popular-card { scroll-snap-align: start; }
        .popular-nav-btn {
          background: rgba(13,36,64,0.92);
          color: #fff;
          transition: background 0.2s ease, transform 0.15s ease;
        }
        .popular-nav-btn:hover { background: #DC2626; transform: scale(1.06); }
      `}</style>

      <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <h2
              className="text-[#1a3a5c] text-2xl md:text-3xl font-black tracking-wide uppercase"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Popular Products
            </h2>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <button onClick={() => scroll('left')} aria-label="Scroll left"
              className="popular-nav-btn w-9 h-9 rounded-full flex items-center justify-center">
              <ChevronLeft size={16} />
            </button>
            <button onClick={() => scroll('right')} aria-label="Scroll right"
              className="popular-nav-btn w-9 h-9 rounded-full flex items-center justify-center">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="popular-scroll flex items-stretch gap-1.5 sm:gap-3 overflow-x-auto pb-2"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {products.map(product => (
            <div key={product.id} className="popular-card flex flex-shrink-0 min-w-0 w-[calc(50%-3px)] sm:w-[calc(33.333%-8px)]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}