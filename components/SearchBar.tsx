'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Search, X, Loader2, TrendingUp } from 'lucide-react'
import { searchProducts } from '@/lib/api'
import { Product } from '@/lib/types'

interface Props {
  onSearch?: (query: string) => void
  placeholder?: string
  fullPage?: boolean
}

const POPULAR = ['Bedding', 'Cushion', 'Towel', 'Duvet', 'Fitted Sheet']

export default function SearchBar({ onSearch, placeholder = 'Search products...', fullPage = false }: Props) {
  const router   = useRouter()
  const ref      = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const [query, setQuery]             = useState('')
  const [suggestions, setSuggestions] = useState<Product[]>([])
  const [loading, setLoading]         = useState(false)
  const [open, setOpen]               = useState(false)
  const [debounceTimer, setTimer]     = useState<NodeJS.Timeout | null>(null)

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Debounced search — fires even for a single character
  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer)
    if (!query.trim()) {
      setSuggestions([])
      setLoading(false)
      return
    }
    setLoading(true)
    const t = setTimeout(async () => {
      try {
        const results = await searchProducts(query)
        setSuggestions(results.slice(0, 6))
      } catch {
        setSuggestions([])
      } finally {
        setLoading(false)
      }
    }, 350)
    setTimer(t)
    return () => clearTimeout(t)
  }, [query])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setOpen(false)
    if (fullPage) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
    } else {
      onSearch?.(query.trim())
    }
  }

  function handleSelect(product: Product) {
    setOpen(false)
    setQuery('')
    router.push(`/products/${product.slug || product.id}`)
  }

  function handleClear() {
    setQuery('')
    setSuggestions([])
    setOpen(false)
    onSearch?.('')
    inputRef.current?.focus()
  }

  const discountPct = (p: Product) =>
    p.originalPrice && p.originalPrice > p.price
      ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
      : 0

  return (
    <div ref={ref} className="relative w-full">
      <form onSubmit={handleSubmit}>
        <div className="relative flex items-center">
          <Search size={16} className="absolute left-3.5 text-gray-400 pointer-events-none z-10" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setOpen(true) }}
            onFocus={() => setOpen(true)}
            placeholder={placeholder}
            autoComplete="off"
            className="w-full pl-9 pr-9 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:border-dawraz-gold focus:ring-2 focus:ring-dawraz-gold/20 text-sm transition-all"
          />
          <div className="absolute right-3">
            {loading
              ? <Loader2 size={15} className="animate-spin text-dawraz-gold" />
              : query
                ? <button type="button" onClick={handleClear}>
                    <X size={15} className="text-gray-400 hover:text-gray-600" />
                  </button>
                : null
            }
          </div>
        </div>
      </form>

      {/* Dropdown */}
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden max-h-[420px] overflow-y-auto">

          {/* No query — show popular */}
          {!query.trim() && (
            <div className="p-3">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1 mb-2">
                <TrendingUp size={11} /> Popular Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map(p => (
                  <button key={p}
                    onClick={() => { setQuery(p); setOpen(true) }}
                    className="text-xs px-3 py-1 rounded-full bg-gray-100 hover:bg-dawraz-gold/10 hover:text-dawraz-gold border border-gray-200 hover:border-dawraz-gold/30 transition-colors font-medium">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading */}
          {loading && query.trim() && (
            <div className="px-4 py-6 text-center text-sm text-gray-400 flex items-center justify-center gap-2">
              <Loader2 size={16} className="animate-spin text-dawraz-gold" /> Searching...
            </div>
          )}

          {/* Results */}
          {!loading && query.trim() && suggestions.length > 0 && (
            <div>
              <p className="px-3 pt-2.5 pb-1 text-[11px] font-bold text-gray-400 uppercase tracking-wide">
                {suggestions.length} result{suggestions.length > 1 ? 's' : ''} for &quot;{query}&quot;
              </p>
              {suggestions.map(product => {
                const pct = discountPct(product)
                return (
                  <button key={product.id} onClick={() => handleSelect(product)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 transition-colors text-left">
                    {/* Thumbnail */}
                    <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-100">
                      {product.image
                        ? <Image src={product.image} alt={product.name} fill className="object-cover" sizes="44px" />
                        : <div className="w-full h-full bg-gray-100" />
                      }
                    </div>
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 line-clamp-1">{product.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {product.category && (
                          <span className="text-[10px] text-dawraz-gold font-medium">{product.category}</span>
                        )}
                        {!product.inStock && (
                          <span className="text-[10px] text-red-500 font-medium">• Out of Stock</span>
                        )}
                      </div>
                    </div>
                    {/* Price */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-dawraz-gold">₨{product.price.toLocaleString()}</p>
                      {pct > 0 && (
                        <p className="text-[10px] text-red-500 font-semibold">-{pct}%</p>
                      )}
                    </div>
                  </button>
                )
              })}
              {/* View all */}
              <button onClick={handleSubmit as any}
                className="w-full px-3 py-2.5 text-sm font-semibold text-dawraz-gold hover:bg-dawraz-gold/5 border-t border-gray-100 transition-colors text-center">
                View all results for &quot;{query}&quot; →
              </button>
            </div>
          )}

          {/* No results */}
          {!loading && query.trim() && suggestions.length === 0 && (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-gray-500">No products found for &quot;{query}&quot;</p>
              <p className="text-xs text-gray-400 mt-1">Try a different search term</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}