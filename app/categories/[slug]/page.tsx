'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { getCategories, getProducts } from '@/lib/api'
import { Category, Product } from '@/lib/types'
import ProductCard from '@/components/ProductCard'
import { SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react'

export default function CategoryDetailPage() {
  const params = useParams()
  const slug   = params?.slug as string

  const [category, setCategory] = useState<Category | null>(null)
  const [subCats, setSubCats]   = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [filtered, setFiltered] = useState<Product[]>([])
  const [loading, setLoading]   = useState(true)

  const [sortBy, setSortBy]           = useState('newest')
  const [showFilter, setShowFilter]   = useState(false)
  const [priceRange, setPriceRange]   = useState<[number, number]>([0, 100000])
  const [activeSize, setActiveSize]   = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)

  const [filterBarVisible, setFilterBarVisible] = useState(true)
  const lastScrollY = useRef(0)
  const scrollRef   = useRef<HTMLDivElement>(null)


  useEffect(() => {
    if (!slug) return
    async function load() {
      try {
        setLoading(true)
        const cats  = await getCategories()
        const found = cats.find(c => c.slug === slug)
        if (!found) { setLoading(false); return }
        setCategory(found)

        const children = cats.filter(c => c.parentCategory?.id === found.id)
        setSubCats(children)

        const catIds = [found.id, ...children.map(c => c.id)]
        const results = await Promise.all(
          catIds.map(catId => getProducts({ category: catId, limit: 100 }))
        )
        const allProducts: Product[] = results.flat()

        const unique = Array.from(new Map(allProducts.map(p => [p.id, p])).values())
        setProducts(unique)
        setFiltered(unique)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [slug])

  const allSizes: string[] = [
    ...new Set(
      products.flatMap(p =>
        (p.sizes || []).map((s: any) => (typeof s === 'string' ? s : s.size as string))
      )
    ),
  ]

  useEffect(() => {
    let res = [...products]
    if (inStockOnly) res = res.filter(p => p.inStock)
    if (activeSize) {
      res = res.filter(p =>
        (p.sizes || []).some((s: any) =>
          (typeof s === 'string' ? s : s.size) === activeSize
        )
      )
    }
    res = res.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1])
    if (sortBy === 'price-low')  res.sort((a, b) => a.price - b.price)
    if (sortBy === 'price-high') res.sort((a, b) => b.price - a.price)
    if (sortBy === 'rating')     res.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    setFiltered(res)
  }, [products, sortBy, priceRange, activeSize, inStockOnly])

  useEffect(() => {
    function onScroll() {
      const currentY = window.scrollY
      setFilterBarVisible(currentY <= lastScrollY.current || currentY < 60)
      lastScrollY.current = currentY
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function scrollSubCats(dir: 'left' | 'right') {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === 'left' ? -200 : 200, behavior: 'smooth' })
    }
  }

  if (loading) return (
    <div className="min-h-screen animate-pulse">
      <div className="w-full h-[260px] sm:h-[340px] bg-white/10" />
      <div className="flex justify-center gap-5 py-5 bg-white/5">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="w-16 h-16 sm:w-[76px] sm:h-[76px] rounded-full bg-white/15" />
        ))}
      </div>
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-1.5 sm:gap-3">
        {[...Array(9)].map((_, i) => (
          <div key={i} className="rounded-xl overflow-hidden bg-white/10" style={{ aspectRatio: '3/4' }} />
        ))}
      </div>
    </div>
  )

  if (!category) return (
    <div className="flex items-center justify-center min-h-[60vh] text-white/60">
      Category not found
    </div>
  )

  const centerSubcats = subCats.length > 0 && subCats.length <= 3

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&display=swap');

        .filter-bar {
          background: rgba(0, 36, 64, 0.92);
          backdrop-filter: blur(20px) saturate(180%);
          -webkit-backdrop-filter: blur(20px) saturate(180%);
          border-bottom: 1px solid rgba(255,255,255,0.10);
          border-top: 1px solid rgba(255,255,255,0.10);
          transition: transform 0.28s ease;
        }
        .filter-panel {
          background: rgba(0, 36, 64, 0.95);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-top: 1px solid rgba(255,255,255,0.08);
        }
        .glass-input {
          background: rgba(255,255,255,0.12) !important;
          border: 1px solid rgba(255,255,255,0.25) !important;
          color: #fff !important;
          border-radius: 8px;
        }
        .glass-input::placeholder { color: rgba(255,255,255,0.45); }
        .glass-input:focus { outline: none; border-color: rgba(255,255,255,0.6) !important; }
        .glass-input option { background: #002440; color: #fff; }

        .subcat-strip {
          background: rgba(255,255,255,0.7);
          border-bottom: 1px solid rgba(0,36,64,0.12);
        }
        .subcat-circle {
          width: 64px; height: 64px;
          border-radius: 50%;
          border: 2.5px solid rgba(0,36,64,0.25);
          overflow: hidden; flex-shrink: 0;
          transition: border-color 0.2s ease, transform 0.2s ease;
          background: #e5e7eb;
        }
        @media (min-width: 640px) { .subcat-circle { width: 76px; height: 76px; } }
        .subcat-circle:hover { border-color: rgba(0,36,64,0.80); transform: scale(1.06); }
        .subcat-circle img { width:100%; height:100%; object-fit:cover; object-position:center; display:block; border-radius:50%; }

        .scroll-btn {
          background: rgba(0,36,64,0.12);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(0,36,64,0.25);
          color: #002440; transition: background 0.2s;
        }
        .scroll-btn:hover { background: rgba(0,36,64,0.22); }

        .size-pill {
          background: rgba(0,36,64,0.08);
          border: 1px solid rgba(255,255,255,0.30);
          color: rgba(255,255,255,0.90);
          transition: all 0.15s ease;
        }
        .size-pill:hover { border-color: rgba(255,255,255,0.7); color: #fff; }
        .size-pill.active { background: rgba(0,36,64,0.9); border-color: rgba(255,255,255,0.5); color: #fff; }

        .filter-btn {
          background: rgba(255,255,255,0.15);
          border: 1px solid rgba(255,255,255,0.30);
          color: rgba(255,255,255,0.95);
          transition: all 0.2s;
        }
        .filter-btn:hover, .filter-btn.active {
          background: rgba(255,255,255,0.25);
          border-color: rgba(255,255,255,0.5);
          color: #fff;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) both; }

        @keyframes comingSoonPulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.6; }
        }
        .coming-soon-pulse { animation: comingSoonPulse 2.5s ease-in-out infinite; }

        .hide-scroll { scrollbar-width: none; -ms-overflow-style: none; }
        .hide-scroll::-webkit-scrollbar { display: none; }
      `}</style>

      <div className="min-h-screen relative">
        <div className="relative z-10">

          {/* ── Hero Banner ── */}
          <div className="relative w-full h-44 sm:h-60 md:h-72 overflow-hidden">
            {category.image
              ? <img src={category.image} alt={category.name} className="w-full h-full object-cover" />
              : <div className="w-full h-full bg-gradient-to-br from-gray-900 to-gray-950" />
            }
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 text-center fade-up">
              <h1
                className="text-3xl md:text-5xl font-black text-white uppercase tracking-widest drop-shadow-xl"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {category.name}
              </h1>
            </div>
          </div>

          {/* ── Sub-categories ── */}
          {subCats.length > 0 && (
            <div className="subcat-strip py-5 px-4">
              <div className="max-w-5xl mx-auto relative">
                {!centerSubcats && (
                  <button onClick={() => scrollSubCats('left')}
                    className="scroll-btn absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full flex items-center justify-center md:hidden">
                    <ChevronLeft size={16} />
                  </button>
                )}
                <div
                  ref={scrollRef}
                  className={`hide-scroll flex gap-5 ${centerSubcats ? 'justify-center flex-wrap px-4' : 'px-6 overflow-x-auto flex-nowrap'} md:overflow-x-visible md:flex-wrap md:justify-center`}
                >
                  {subCats.map(sub => (
                    <Link key={sub.id} href={`/categories/${sub.slug}`}
                      className="group flex flex-col items-center gap-2 flex-shrink-0">
                      <div className="subcat-circle group-hover:border-[#002440]">
                        {sub.image && sub.image.trim() !== '' ? (
                          <img src={sub.image} alt={sub.name}
                            onError={(e) => {
                              const el = e.target as HTMLImageElement
                              el.style.display = 'none'
                              const parent = el.parentElement
                              if (parent) {
                                parent.innerHTML = `<span style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:1.25rem;font-weight:700;color:#002440;border-radius:50%;">${sub.name[0].toUpperCase()}</span>`
                              }
                            }}
                          />
                        ) : (
                          <span style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.25rem', fontWeight:700, color:'#002440' }}>
                            {sub.name[0].toUpperCase()}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] sm:text-xs font-semibold text-[#002440]/80 group-hover:text-[#002440] transition-colors text-center leading-tight max-w-[72px]">
                        {sub.name}
                      </p>
                    </Link>
                  ))}
                </div>
                {!centerSubcats && (
                  <button onClick={() => scrollSubCats('right')}
                    className="scroll-btn absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full flex items-center justify-center md:hidden">
                    <ChevronRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ── Filter Bar ── */}
          <div
            className="filter-bar sticky top-[57px] z-30"
            style={{ transform: filterBarVisible ? 'translateY(0)' : 'translateY(-100%)' }}
          >
            <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-12 gap-3">
              <button
                onClick={() => setShowFilter(!showFilter)}
                className={`filter-btn flex items-center gap-2 text-sm font-semibold px-3 py-1.5 rounded-lg ${showFilter ? 'active' : ''}`}
              >
                <SlidersHorizontal size={14} /> Filters
              </button>
              <div className="flex items-center gap-2 ml-auto">
                <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                  className="glass-input text-sm px-3 py-1.5">
                  <option value="newest">Newest</option>
                  <option value="price-low">Price ↑</option>
                  <option value="price-high">Price ↓</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {showFilter && (
              <div className="filter-panel px-4 py-4">
                <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs font-bold text-white/50 uppercase mb-2 tracking-wider">Price (₨)</p>
                    <div className="flex items-center gap-1">
                      <input type="number" value={priceRange[0]} min={0}
                        onChange={e => setPriceRange([Number(e.target.value), priceRange[1]])}
                        className="glass-input w-full text-xs px-2 py-1.5" placeholder="Min" />
                      <span className="text-white/40 text-xs">-</span>
                      <input type="number" value={priceRange[1]} min={0}
                        onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])}
                        className="glass-input w-full text-xs px-2 py-1.5" placeholder="Max" />
                    </div>
                  </div>
                  {allSizes.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-white/50 uppercase mb-2 tracking-wider">Size</p>
                      <div className="flex flex-wrap gap-1">
                        {allSizes.map(s => (
                          <button key={s} onClick={() => setActiveSize(activeSize === s ? '' : s)}
                            className={`size-pill text-xs px-2 py-1 rounded font-semibold ${activeSize === s ? 'active' : ''}`}>
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={inStockOnly}
                        onChange={e => setInStockOnly(e.target.checked)}
                        className="accent-white w-4 h-4" />
                      <span className="text-xs font-semibold text-white/80">In Stock Only</span>
                    </label>
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={() => { setActiveSize(''); setInStockOnly(false); setPriceRange([0, 100000]) }}
                      className="text-xs text-red-400 font-semibold flex items-center gap-1 hover:text-red-300 transition-colors">
                      <X size={11} /> Clear All
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── Products Grid ── */}
          <div className="max-w-7xl mx-auto px-1 sm:px-4 py-8">
            {products.length === 0 ? (
              /* ── Coming Soon ── */
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <h2
                  className="text-3xl md:text-5xl font-black text-black/90 uppercase tracking-widest drop-shadow-xl mb-4"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {category.name}
                </h2>

                <div className="w-20 h-[2px] bg-gradient-to-r from-transparent via-[#c9a84c] to-transparent mb-7" />

                <div className="coming-soon-pulse px-7 py-2.5 rounded-full border border-[#c9a84c]/50 bg-[#c9a84c]/10 mb-6">
                  <p className="text-[#c9a84c] text-sm font-bold tracking-[0.35em] uppercase">
                    Coming Soon
                  </p>
                </div>

                <p className="text-white/35 text-sm max-w-xs leading-relaxed">
                  Is category mein products abhi add nahi hue.<br />Jald aa rahe hain — stay tuned!
                </p>

                <Link href="/categories"
                  className="mt-10 inline-flex items-center gap-1.5 text-white/45 font-semibold text-sm hover:text-white transition-colors">
                  <ChevronLeft size={15} /> Browse other categories
                </Link>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-xl text-white/40">No products found</p>
                <button
                  onClick={() => { setActiveSize(''); setInStockOnly(false); setPriceRange([0, 100000]) }}
                  className="mt-3 text-white/60 font-semibold text-sm hover:text-white transition-colors">
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-1.5 sm:gap-3">
                {filtered.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  )
}