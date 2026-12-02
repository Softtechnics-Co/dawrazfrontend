'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Category } from '@/lib/types'

export default function CategoryCard({
  cat,
  height = '260px',
  animDelay = 0,
}: {
  cat: Category
  height?: string
  animDelay?: number
}) {
  const [clicked, setClicked] = useState(false)

  const handleClick = () => {
    setClicked(true)
    setTimeout(() => setClicked(false), 350)
  }

  return (
    <Link
      href={`/categories/${cat.slug}`}
      onClick={handleClick}
      className="group relative overflow-hidden rounded-2xl block category-card w-full"
      style={{
        height,
        animationDelay: `${animDelay}ms`,
        transform: clicked ? 'scale(1.03)' : 'scale(1)',
        transition: clicked
          ? 'transform 0.12s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
          : 'transform 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        willChange: 'transform',
      }}
    >
      {/* dark bg */}
      <div className="absolute inset-0 bg-[#0f1923]" />

      {/* image with zoom */}
      {cat.image ? (
        <img
          src={cat.image}
          alt={cat.name}
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            transform: clicked
              ? 'scale(1.18)'
              : 'scale(1.0)',
            transition: clicked
              ? 'transform 0.12s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
              : 'transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            transformOrigin: 'center center',
          }}
        />
      ) : null}

      {/* click gold flash overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: clicked ? 'rgba(201,151,59,0.18)' : 'transparent',
          transition: 'background 0.3s ease',
        }}
      />

      {/* bottom gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

      {/* gold shimmer line hover */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#0D2440] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* label */}
      <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end justify-between">
        <div>
          <h3
            className="font-bold text-white drop-shadow-lg text-lg md:text-xl leading-tight"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {cat.name}
          </h3>
          <div className="h-[1.5px] w-0 bg-[#0D2440] group-hover:w-10 transition-all duration-300 mt-1" />
        </div>
        <div className="ml-3 flex-shrink-0 w-8 h-8 rounded-full bg-[#0D2440]/80 flex items-center justify-center opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  )
}