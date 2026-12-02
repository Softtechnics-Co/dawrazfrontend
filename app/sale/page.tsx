'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getOnSaleProducts, getSalePage, SalePageContent } from '@/lib/api'
import { Product } from '@/lib/types'
import ProductCard from '@/components/ProductCard'
import HeroSlider from '@/components/HeroSlider'
import { Tag, ChevronLeft } from 'lucide-react'

export default function SalePage() {
  const [salePage, setSalePage] = useState<SalePageContent | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const page = await getSalePage()
        setSalePage(page)
        if (page.isActive) {
          const items = await getOnSaleProducts()
          setProducts(items)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return (
    <div className="min-h-screen animate-pulse">
      <div className="w-full aspect-[3/4] min-h-[380px] max-h-[520px] sm:aspect-[16/9] sm:min-h-[320px] md:aspect-[16/8] md:min-h-[420px] bg-white/10" />
      <div className="h-8 w-48 bg-white/10 rounded-full mx-auto my-8" />
      <div className="max-w-7xl mx-auto px-3 sm:px-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-1.5 sm:gap-3">
        {[...Array(9)].map((_, i) => (
          <div key={i} className="rounded-xl overflow-hidden bg-white/10" style={{ aspectRatio: '3/4' }} />
        ))}
      </div>
    </div>
  )

  // ── Sale admin se off he — page hi nahi khulna chahiye ──
  if (!salePage || !salePage.isActive) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-300 bg-gray-50 mb-6">
          <Tag size={13} className="text-gray-400" />
          <p className="text-gray-400 text-[11px] font-bold tracking-[0.3em] uppercase">Sale</p>
        </div>
        <h1 className="text-2xl md:text-4xl font-black text-black/80 uppercase tracking-widest mb-4">
          Sale Abhi Active Nahi Hai
        </h1>
        <p className="text-gray-400 text-sm max-w-xs leading-relaxed mb-8">
          Ye page abhi available nahi he. Jald wapas aayein!
        </p>
        <Link href="/"
          className="inline-flex items-center gap-1.5 text-[#0D2440] font-semibold text-sm hover:text-[#DC2626] transition-colors">
          <ChevronLeft size={15} /> Home par wapas jayein
        </Link>
      </div>
    )
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&display=swap');
        @keyframes saleFadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .sale-fade-up { animation: saleFadeUp 0.5s cubic-bezier(0.22,1,0.36,1) both; }
      `}</style>

      <div className="min-h-screen">
        {/* ── Slider ── */}
        <HeroSlider />

        {/* ── Centered heading (admin-controlled) ── */}
        {(salePage.heading || salePage.subheading) && (
          <div className="flex flex-col items-center text-center px-4 py-8 sale-fade-up">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#c9a84c]/50 bg-[#c9a84c]/10 mb-3">
              <Tag size={11} className="text-[#c9a84c]" />
              <p className="text-[#c9a84c] text-[10px] font-bold tracking-[0.3em] uppercase">Sale</p>
            </div>
            {salePage.heading && (
              <h1
                className="text-2xl md:text-4xl font-black text-[#0D2440] uppercase tracking-wide"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {salePage.heading}
              </h1>
            )}
            {salePage.subheading && (
              <p className="text-[#0D2440]/70 text-lg md:text-xl font-semibold mt-3 max-w-lg leading-snug">
                {salePage.subheading}
              </p>
            )}
            <div className="w-16 h-[2px] bg-gradient-to-r from-transparent via-[#c9a84c] to-transparent mt-5" />
          </div>
        )}

        {/* ── Products ── */}
        <div className="max-w-7xl mx-auto px-1 sm:px-4 pb-16">
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <h2
                className="text-2xl md:text-4xl font-black text-black/80 uppercase tracking-widest mb-4"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Sale
              </h2>
              <p className="text-gray-400 text-sm max-w-xs leading-relaxed">
                Abhi koi discounted product available nahi he.<br />Jald aa rahe hain — stay tuned!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-1.5 sm:gap-3">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
