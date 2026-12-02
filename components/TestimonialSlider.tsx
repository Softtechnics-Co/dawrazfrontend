'use client'

import { useState, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Testimonial {
  _id: string
  name: string
  rating: number
  comment: string
  createdAt: string
}

export default function TestimonialSlider({ testimonials }: { testimonials: Testimonial[] }) {
  const [index, setIndex]   = useState(0)
  const [perView, setPerView] = useState(3)
  const autoRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // ── Responsive: kitne cards ek baar mein dikhen ──
  useEffect(() => {
    function update() {
      if (window.innerWidth < 640) setPerView(1)
      else if (window.innerWidth < 1024) setPerView(2)
      else setPerView(3)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const maxIndex = Math.max(0, testimonials.length - perView)

  function next() { setIndex(i => (i >= maxIndex ? 0 : i + 1)) }
  function prev() { setIndex(i => (i <= 0 ? maxIndex : i - 1)) }

  // ── Auto-play ──
  useEffect(() => {
    autoRef.current = setInterval(next, 4000)
    return () => { if (autoRef.current) clearInterval(autoRef.current) }
  }, [maxIndex])

  function pauseAndRestart(fn: () => void) {
    if (autoRef.current) clearInterval(autoRef.current)
    fn()
    autoRef.current = setInterval(next, 4000)
  }

  if (testimonials.length === 0) return null

  return (
    <div className="relative">
      {/* Track */}
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${index * (100 / perView)}%)` }}
        >
          {testimonials.map(t => {
            const dt = new Date(t.createdAt)
            const dateStr = dt.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })
            const timeStr = dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
            return (
              <div
                key={t._id}
                className="flex-shrink-0 px-2"
                style={{ width: `${100 / perView}%` }}
              >
                <div className="testimonial-card p-5 flex flex-col gap-2.5 h-full">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-[#1a3a5c] text-sm">{t.name}</p>
                    <div className="flex items-center gap-0.5">
                      {[1,2,3,4,5].map(s => (
                        <span key={s} className={s <= t.rating ? 'text-dawraz-gold text-xs' : 'text-gray-200 text-xs'}>★</span>
                      ))}
                    </div>
                  </div>
                  {t.comment && (
                    <p className="text-xs text-[#1a3a5c]/70 leading-relaxed line-clamp-4 flex-1">"{t.comment}"</p>
                  )}
                  <p className="text-[10px] text-[#1a3a5c]/35 mt-1">{dateStr} · {timeStr}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Arrows — sirf jab scroll karne layak items hon */}
      {testimonials.length > perView && (
        <>
          <button
            onClick={() => pauseAndRestart(prev)}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 sm:-translate-x-5 z-10 w-9 h-9 rounded-full bg-white border border-[#1a3a5c]/15 shadow-md flex items-center justify-center hover:bg-[#1a3a5c] hover:text-white transition-colors text-[#1a3a5c]"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => pauseAndRestart(next)}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 sm:translate-x-5 z-10 w-9 h-9 rounded-full bg-white border border-[#1a3a5c]/15 shadow-md flex items-center justify-center hover:bg-[#1a3a5c] hover:text-white transition-colors text-[#1a3a5c]"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {/* Dots */}
      {testimonials.length > perView && (
        <div className="flex justify-center gap-1.5 mt-6">
          {Array.from({ length: maxIndex + 1 }).map((_, i) => (
            <button
              key={i}
              onClick={() => pauseAndRestart(() => setIndex(i))}
              className="rounded-full transition-all"
              style={{
                width: i === index ? 20 : 6,
                height: 6,
                background: i === index ? '#D2A123' : 'rgba(26,58,92,0.2)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}