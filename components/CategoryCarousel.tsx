'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Category } from '@/lib/types'

interface CategoryCarouselProps {
  categories: Category[]
}

export default function CategoryCarousel({ categories }: CategoryCarouselProps) {
  const [current, setCurrent] = useState(0)
  const [autoplay, setAutoplay] = useState(true)

  useEffect(() => {
    if (!autoplay) return

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % categories.length)
    }, 5000)

    return () => clearInterval(timer)
  }, [autoplay, categories.length])

  const next = () => {
    setCurrent((prev) => (prev + 1) % categories.length)
    setAutoplay(false)
  }

  const prev = () => {
    setCurrent((prev) => (prev - 1 + categories.length) % categories.length)
    setAutoplay(false)
  }

  if (categories.length === 0) return null

  const category = categories[current]

  return (
    <div
      className="relative w-full h-96 md:h-[500px] overflow-hidden rounded-lg shadow-lg"
      onMouseEnter={() => setAutoplay(false)}
      onMouseLeave={() => setAutoplay(true)}
    >
      {/* Current Slide */}
      <div className="relative w-full h-full">
        <Image
          src={category.image}
          alt={category.name}
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/40" />

        {/* Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4" style={{ letterSpacing: '0.05em' }}>
            {category.name}
          </h2>
          <p className="text-lg text-gray-200 mb-6 max-w-2xl">
            {category.description}
          </p>
          <Link
            href={`/categories/${category.slug}`}
            className="inline-block bg-dawraz-gold hover:bg-dawraz-gold-dark text-white font-bold py-3 px-8 rounded-lg transition-colors"
          >
            Explore Collection
          </Link>
        </div>
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={prev}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-white p-2 rounded-full transition-all z-10 hidden sm:flex"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white text-white p-2 rounded-full transition-all z-10 hidden sm:flex"
      >
        <ChevronRight size={24} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
        {categories.map((_, index) => (
          <button
            key={index}
            onClick={() => {
              setCurrent(index)
              setAutoplay(false)
            }}
            className={`w-3 h-3 rounded-full transition-all ${
              index === current ? 'bg-dawraz-gold w-8' : 'bg-white/50 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
