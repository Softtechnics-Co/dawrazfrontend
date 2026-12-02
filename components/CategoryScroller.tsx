'use client'

import { useRef, useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function CategoryScroller({ categories }: { categories: any[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [showLeft, setShowLeft] = useState(false)
  const [showRight, setShowRight] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const updateArrows = () => {
    const el = scrollRef.current
    if (!el) return
    setShowLeft(el.scrollLeft > 10)
    setShowRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 10)
  }

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    updateArrows()
    el.addEventListener('scroll', updateArrows)
    window.addEventListener('resize', updateArrows)
    return () => {
      el.removeEventListener('scroll', updateArrows)
      window.removeEventListener('resize', updateArrows)
    }
  }, [categories])

  const scroll = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'left' ? -220 : 220, behavior: 'smooth' })
  }

  return (
    <div className="relative px-8 md:px-0">
      {/* Left Arrow */}
      {isMobile && showLeft && (
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-6 z-10 bg-white border border-black/10 rounded-full w-8 h-8 flex items-center justify-center shadow-md"
        >
          <ChevronLeft size={18} />
        </button>
      )}

      {/* Scrollable Row — plain circle image + name below, professional & uncropped */}
      <div
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide md:flex-wrap md:justify-center"
      >
        {categories.map((category: any) => (
          <Link
            key={category._id || category.id}
            href={`/categories/${category.slug}`}
            className="group flex-shrink-0 flex flex-col items-center gap-2 w-24"
          >
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-black/10 bg-white flex-shrink-0 transition-colors group-hover:border-[#0D2440] flex items-center justify-center">
              {category.image ? (
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-contain p-1.5"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-2xl font-bold">
                  {category.name?.[0]?.toUpperCase()}
                </div>
              )}
            </div>
            <p className="text-xs sm:text-sm font-semibold text-[#0D2440]/80 group-hover:text-[#0D2440] transition-colors text-center leading-tight line-clamp-2">
              {category.name}
            </p>
          </Link>
        ))}
      </div>

      {/* Right Arrow */}
      {isMobile && showRight && (
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-6 z-10 bg-white border border-black/10 rounded-full w-8 h-8 flex items-center justify-center shadow-md"
        >
          <ChevronRight size={18} />
        </button>
      )}
    </div>
  )
}
