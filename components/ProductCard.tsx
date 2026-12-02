'use client'

import Link from 'next/link'
import { useState, useRef, useEffect } from 'react'
import { Product } from '@/lib/types'
import { addToCart } from '@/lib/api'
import {
  ShoppingCart, Heart, CheckCircle, Loader2, AlertCircle,
  ChevronLeft, ChevronRight, X, Star as StarIcon, Plus, Minus,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  product: Product
  onCartOpen?: () => void
}

const CMAP: Record<string, string> = {
  red: '#ef4444', blue: '#3b82f6', green: '#22c55e', black: '#111827',
  white: '#f9fafb', yellow: '#eab308', pink: '#ec4899', purple: '#a855f7',
  orange: '#f97316', gray: '#9ca3af', grey: '#9ca3af', brown: '#92400e',
  navy: '#1e3a5f', beige: '#d4b483', gold: '#d4a017', silver: '#c0c0c0',
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#\d+;/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
}

function capitalize(s: string): string {
  if (!s) return s
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function Burst({ x, y }: { x: number; y: number }) {
  return (
    <div className="fixed pointer-events-none z-[99999]" style={{ left: x, top: y }}>
      {Array.from({ length: 8 }, (_, i) => ({
        angle: (i / 8) * 360,
        dist: 32 + Math.random() * 14,
        color: ['#fff','#22c55e','#3b82f6','#f97316','#ec4899','#a855f7','#eab308','#ef4444'][i],
      })).map((p, i) => (
        <motion.div
          key={i}
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={{
            x: Math.cos(p.angle * Math.PI / 180) * p.dist,
            y: Math.sin(p.angle * Math.PI / 180) * p.dist,
            scale: 0, opacity: 0,
          }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="absolute w-2 h-2 rounded-full"
          style={{ backgroundColor: p.color, left: -4, top: -4 }}
        />
      ))}
    </div>
  )
}

function PickerModal({
  product, onClose, onConfirm, loading,
}: {
  product: Product
  onClose: () => void
  onConfirm: (size?: string, colour?: string) => void
  loading: boolean
}) {
  const hasSizes   = !!(product.sizes?.length)
  const hasColours = !!(product.colours?.length)
  const [selSize,   setSelSize]   = useState<string>()
  const [selColour, setSelColour] = useState<string>()
  const [err,       setErr]       = useState('')

  function confirm() {
    if (hasSizes   && !selSize)   { setErr('Select your size');   return }
    if (hasColours && !selColour) { setErr('Select your colour'); return }
    setErr('')
    onConfirm(selSize, selColour)
  }

  const modalGlass = {
    background:           'rgba(8,16,28,0.92)',
    backdropFilter:       'blur(40px)',
    WebkitBackdropFilter: 'blur(40px)',
    border:               '1px solid rgba(255,255,255,0.20)',
    boxShadow:            '0 -8px 48px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.10)',
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9998] flex items-end sm:items-center justify-center px-0 sm:px-4"
      style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="w-full sm:max-w-xs rounded-t-2xl sm:rounded-2xl p-4 space-y-3"
        style={modalGlass}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-center mb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-white/30" />
        </div>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-white/50">Add to your Basket</p>
            <p className="text-sm font-bold line-clamp-1 mt-0.5 text-white">{product.name}</p>
            <p className="text-sm font-bold mt-0.5 text-white/80">Rs.{product.price.toLocaleString()}</p>
          </div>
          <button onClick={onClose} className="p-1 text-white/50 hover:text-white">
            <X size={18} />
          </button>
        </div>
        {hasSizes && (
          <div>
            <p className="text-xs font-semibold mb-2 text-white/80">
              Size <span className="text-red-400">*</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {(product.sizes as any[]).map((s: any, i: number) => {
                const label = typeof s === 'string' ? s : s.size
                const price = typeof s === 'object' ? s.price : undefined
                const stock = typeof s === 'object' ? s.stock : undefined
                const outOfStock = stock !== undefined && stock <= 0
                return (
                  <button
                    key={i}
                    disabled={outOfStock}
                    onClick={() => { if (!outOfStock) { setSelSize(label); setErr('') } }}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all text-white relative disabled:opacity-35 disabled:cursor-not-allowed"
                    style={{
                      background: selSize === label ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.08)',
                      border: selSize === label ? '1.5px solid rgba(255,255,255,0.7)' : '1px solid rgba(255,255,255,0.2)',
                    }}
                  >
                    {label}
                    {price && <span className="ml-1 opacity-60">Rs{price.toLocaleString()}</span>}
                    {outOfStock && <span className="ml-1 text-[9px] text-red-400">Out</span>}
                  </button>
                )
              })}
            </div>
          </div>
        )}
        {hasColours && (
          <div>
            <p className="text-xs font-semibold mb-2 text-white/80">
              Colour <span className="text-red-400">*</span>
              {selColour && <span className="ml-2 font-normal capitalize text-white/50">{selColour}</span>}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {(product.colours as any[]).map((c: any) => {
                const name = typeof c === 'string' ? c : c.name
                const outOfStock = typeof c === 'object' && c.stock !== undefined && c.stock <= 0
                return (
                  <button
                    key={name}
                    disabled={outOfStock}
                    onClick={() => { if (!outOfStock) { setSelColour(name); setErr('') } }}
                    title={outOfStock ? `${name} (Out of Stock)` : name}
                    className="w-8 h-8 rounded-full transition-all relative disabled:cursor-not-allowed"
                    style={{
                      background: selColour === name
                        ? `${CMAP[name.toLowerCase()] || name}55`
                        : `${CMAP[name.toLowerCase()] || name}28`,
                      border: selColour === name
                        ? `2.5px solid ${CMAP[name.toLowerCase()] || name}`
                        : `1.5px solid ${CMAP[name.toLowerCase()] || name}55`,
                      boxShadow: selColour === name
                        ? `0 0 0 3px rgba(255,255,255,0.15), inset 0 1px 0 rgba(255,255,255,0.35)`
                        : `inset 0 1px 0 rgba(255,255,255,0.2)`,
                      backdropFilter: 'blur(4px)',
                      transform: selColour === name ? 'scale(1.15)' : 'scale(1)',
                      opacity: outOfStock ? 0.3 : 1,
                    }}
                  >
                    {outOfStock && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-full h-[1.5px] bg-white/70 rotate-45 absolute" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}
        {err && <p className="text-xs text-red-400 font-medium">{err}</p>}
        <button
          onClick={confirm}
          disabled={loading}
          className="w-full font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 text-white transition-all"
          style={{
            background: 'rgba(255,255,255,0.15)',
            border: '1px solid rgba(255,255,255,0.3)',
            backdropFilter: 'blur(10px)',
          }}
        >
          {loading
            ? <><Loader2 size={16} className="animate-spin" />Adding...</>
            : <><ShoppingCart size={16} />Add to Cart</>}
        </button>
      </motion.div>
    </motion.div>
  )
}

function QtyStepper({ qty, setQty }: { qty: number; setQty: React.Dispatch<React.SetStateAction<number>> }) {
  return (
    <div>
      <p className="text-[10px] sm:text-xs font-semibold mb-1.5 text-white/60">Quantity</p>
      <div
        className="inline-flex items-center gap-3 px-1.5 py-1.5 rounded-xl"
        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
      >
        <button
          onClick={() => setQty(q => Math.max(1, q - 1))}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white"
          style={{ background: 'rgba(255,255,255,0.10)' }}
        >
          <Minus size={13} />
        </button>
        <span className="text-sm font-bold text-white w-5 text-center">{qty}</span>
        <button
          onClick={() => setQty(q => Math.min(99, q + 1))}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white"
          style={{ background: 'rgba(255,255,255,0.10)' }}
        >
          <Plus size={13} />
        </button>
      </div>
    </div>
  )
}

export default function ProductCard({ product, onCartOpen }: Props) {
  const [cartStatus,   setCartStatus]   = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [cartErrorMsg, setCartErrorMsg] = useState('')
  const [burstPos,     setBurstPos]     = useState<{ x: number; y: number } | null>(null)
  const [wished,       setWished]       = useState(false)
  const [imgIdx,       setImgIdx]       = useState(0)
  const [showPicker,   setShowPicker]   = useState(false)
  const [hovered,      setHovered]      = useState(false)
  const [showSideInfo, setShowSideInfo] = useState(false)
  const [activeColour, setActiveColour] = useState<string | null>(null)
  const [qty,          setQty]          = useState(1)

  const imgRef  = useRef<HTMLImageElement>(null)
  const autoRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const txRef   = useRef<number | null>(null)
  const tyRef   = useRef<number | null>(null)
  const qvTxRef = useRef<number | null>(null)
  const qvTyRef = useRef<number | null>(null)

  const images      = product.images?.length ? product.images : product.image ? [product.image] : []
  const needsPicker = !!(product.sizes?.length || product.colours?.length)
  const discPct     = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  function colourName(c: any): string {
    return typeof c === 'string' ? c : c.name
  }
  function colourImage(c: any): string | undefined {
    return typeof c === 'string' ? undefined : c.image
  }
  function colourStock(c: any): number | undefined {
    return typeof c === 'string' ? undefined : c.stock
  }

  function getColourImageIdx(name: string): number {
    if (!product.colours || !images.length) return 0
    const list = product.colours as any[]
    const posIdx = list.findIndex(c => colourName(c).toLowerCase() === name.toLowerCase())
    if (posIdx < 0) return 0

    const url = colourImage(list[posIdx])
    if (url) {
      const urlIdx = images.indexOf(url)
      if (urlIdx >= 0) return urlIdx
    }
    return posIdx < images.length ? posIdx : 0
  }

  function handleColourClick(e: React.MouseEvent, name: string) {
    e.preventDefault(); e.stopPropagation()
    setActiveColour(name); setImgIdx(getColourImageIdx(name))
  }

  const mainCardColourName = activeColour
    ? activeColour
    : (product.colours && product.colours.length > 0 ? colourName((product.colours as any[])[0]) : undefined)

  function quickViewColourName(): string | undefined {
    if (!product.colours || product.colours.length === 0) return undefined
    const list = product.colours as any[]
    const match = list.find(c => getColourImageIdx(colourName(c)) === imgIdx)
    return match ? colourName(match) : colourName(list[0])
  }

  function openQuickView(e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation()
    setQty(1)
    setShowSideInfo(true)
  }

  useEffect(() => {
    if (hovered && images.length > 1 && !activeColour) {
      autoRef.current = setInterval(() => setImgIdx(i => (i + 1) % images.length), 2500)
    } else {
      if (autoRef.current) clearInterval(autoRef.current)
    }
    return () => { if (autoRef.current) clearInterval(autoRef.current) }
  }, [hovered, images.length, activeColour])

  function prevImg(e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation()
    setActiveColour(null); setImgIdx(i => (i - 1 + images.length) % images.length)
  }
  function nextImg(e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation()
    setActiveColour(null); setImgIdx(i => (i + 1) % images.length)
  }
  function onTS(e: React.TouchEvent) {
    txRef.current = e.touches[0].clientX
    tyRef.current = e.touches[0].clientY
  }
  function onTE(e: React.TouchEvent) {
    if (txRef.current === null || images.length <= 1) return
    const dx = e.changedTouches[0].clientX - txRef.current!
    const dy = e.changedTouches[0].clientY - tyRef.current!
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
      setActiveColour(null)
      setImgIdx(i => dx < 0 ? (i + 1) % images.length : (i - 1 + images.length) % images.length)
    }
    txRef.current = null
  }

  // Quick View image slider — swipe support (mobile bottom sheet)
  function qvPrevImg() { setImgIdx(i => (i - 1 + images.length) % images.length) }
  function qvNextImg() { setImgIdx(i => (i + 1) % images.length) }
  function onQvTS(e: React.TouchEvent) {
    qvTxRef.current = e.touches[0].clientX
    qvTyRef.current = e.touches[0].clientY
  }
  function onQvTE(e: React.TouchEvent) {
    if (qvTxRef.current === null || images.length <= 1) return
    const dx = e.changedTouches[0].clientX - qvTxRef.current!
    const dy = e.changedTouches[0].clientY - qvTyRef.current!
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
      dx < 0 ? qvNextImg() : qvPrevImg()
    }
    qvTxRef.current = null
  }

  function flyToCart(src: string) {
    const ci  = document.getElementById('cart-icon')
    const img = imgRef.current
    if (!ci || !img || !src) return
    const ir = img.getBoundingClientRect()
    const cr = ci.getBoundingClientRect()
    const el = document.createElement('img')
    el.src = src
    el.style.cssText = `
      position:fixed;
      left:${ir.left + ir.width / 2 - 28}px;
      top:${ir.top + ir.height / 2 - 28}px;
      width:56px;height:56px;object-fit:cover;border-radius:10px;
      border:2px solid white;box-shadow:0 6px 20px rgba(0,0,0,0.5);
      z-index:99999;pointer-events:none;
      transition:left .6s cubic-bezier(.4,0,.2,1),top .6s cubic-bezier(.4,0,.2,1),
                 width .6s ease,height .6s ease,opacity .5s ease,border-radius .35s ease;`
    document.body.appendChild(el)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.style.left         = `${cr.left + cr.width / 2 - 4}px`
      el.style.top          = `${cr.top + cr.height / 2 - 4}px`
      el.style.width        = '8px'
      el.style.height       = '8px'
      el.style.opacity      = '0'
      el.style.borderRadius = '50%'
    }))
    setTimeout(() => { if (document.body.contains(el)) document.body.removeChild(el) }, 700)
  }

  async function doAddToCart(size?: string, colour?: string, quantity: number = 1) {
    if (!product.inStock) return
    if (cartStatus === 'loading') return // slow network par double-tap se duplicate request na jaye
    if (images[imgIdx]) flyToCart(images[imgIdx])
    try {
      setCartStatus('loading')
      setCartErrorMsg('')
      await addToCart(product.id, quantity, size, colour)
      setCartStatus('success')
      const ci = document.getElementById('cart-icon')
      if (ci) {
        const r = ci.getBoundingClientRect()
        setBurstPos({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
        setTimeout(() => setBurstPos(null), 700)
        ci.style.transition = 'transform 0.18s ease'
        ci.style.transform  = 'scale(1.5)'
        setTimeout(() => { ci.style.transform = 'scale(1)' }, 220)
      }
      window.dispatchEvent(new CustomEvent('cart-updated'))
      onCartOpen?.()
      window.dispatchEvent(new CustomEvent('open-cart'))
      setTimeout(() => setCartStatus('idle'), 2200)
    } catch (e: any) {
      setCartStatus('error')
      setCartErrorMsg(e?.message || 'Add to cart failed. Please try again.')
      setTimeout(() => {
        setCartStatus('idle')
        setCartErrorMsg('')
      }, 3500) // pehle 2000ms tha — user ko error padhne ka time hi nahi milta tha
    }
  }

  function handleCart(e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation()
    if (!product.inStock) return
    needsPicker ? setShowPicker(true) : doAddToCart()
  }

  const cardStyle: React.CSSProperties = {
    background:   '#ffffff',
    border:       hovered ? '1px solid rgba(26,58,92,0.18)' : '1px solid rgba(26,58,92,0.09)',
    boxShadow:    hovered
      ? '0 20px 48px rgba(26,58,92,0.13), 0 4px 12px rgba(26,58,92,0.07)'
      : '0 2px 16px rgba(26,58,92,0.07)',
    borderRadius: '18px',
    transition:   'border 0.25s ease, box-shadow 0.25s ease',
    overflow:     'hidden',
  }

  // ── TRUE crystal/glass style — transparent frosted glass, not solid dark ──
  const crystalBtn: React.CSSProperties = {
    background:           'rgba(255,255,255,0.18)',
    backdropFilter:       'blur(14px) saturate(180%)',
    WebkitBackdropFilter: 'blur(14px) saturate(180%)',
    border:               '1px solid rgba(255,255,255,0.45)',
    boxShadow:            '0 4px 14px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.5)',
  }

  // ── Icon drop-shadow — taake light backgrounds pe bhi clear dikhe ──
  const iconShadow: React.CSSProperties = {
    filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.45))',
  }

  const sideGlass: React.CSSProperties = {
    background:           'rgba(8,16,28,0.92)',
    backdropFilter:       'blur(48px)',
    WebkitBackdropFilter: 'blur(48px)',
    border:               '1px solid rgba(255,255,255,0.14)',
    boxShadow:            '0 24px 64px rgba(0,0,0,0.6)',
  }
  const sideHeaderGlass: React.CSSProperties = {
    background:     'rgba(255,255,255,0.06)',
    backdropFilter: 'blur(20px)',
    borderBottom:   '1px solid rgba(255,255,255,0.10)',
  }
  const sideFooterGlass: React.CSSProperties = {
    background:     'rgba(255,255,255,0.05)',
    backdropFilter: 'blur(20px)',
    borderTop:      '1px solid rgba(255,255,255,0.10)',
  }

  return (
    <>
      <AnimatePresence>{burstPos && <Burst x={burstPos.x} y={burstPos.y} />}</AnimatePresence>

      <AnimatePresence>
        {showPicker && (
          <PickerModal
            product={product}
            onClose={() => setShowPicker(false)}
            onConfirm={(s, c) => { setShowPicker(false); doAddToCart(s, c, qty) }}
            loading={cartStatus === 'loading'}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSideInfo && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-end sm:items-center sm:justify-center px-0 sm:px-6"
            style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}
            onClick={() => setShowSideInfo(false)}
          >
            {/* ── MOBILE: bottom sheet ── */}
            <motion.div
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="sm:hidden w-full flex flex-col rounded-t-2xl overflow-hidden"
              style={{ maxHeight: '85vh', ...sideGlass }}
              onClick={e => e.stopPropagation()}
            >
              <div className="px-4 pb-2 pt-3 flex items-center justify-between flex-shrink-0">
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-white/40">Quick View</p>
                  <p className="text-sm font-bold text-white line-clamp-1 mt-0.5">{product.name}</p>
                </div>
                <button onClick={() => setShowSideInfo(false)} className="w-7 h-7 rounded-full flex items-center justify-center" style={crystalBtn}>
                  <X size={13} className="text-white" style={iconShadow} />
                </button>
              </div>

              <div className="overflow-y-auto flex-1 px-4 pb-2 space-y-3">
                {images.length > 0 && (
                  <div
                    className="relative w-full rounded-xl overflow-hidden flex items-center justify-center"
                    style={{ height: 320, background: 'rgba(255,255,255,0.06)' }}
                    onTouchStart={onQvTS}
                    onTouchEnd={onQvTE}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.img
                        key={imgIdx}
                        src={images[imgIdx]}
                        alt={product.name}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="w-full h-full object-contain"
                      />
                    </AnimatePresence>

                    {images.length > 1 && (
                      <>
                        <button onClick={qvPrevImg}
                          className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center" style={crystalBtn}>
                          <ChevronLeft size={15} className="text-white" style={iconShadow} />
                        </button>
                        <button onClick={qvNextImg}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center" style={crystalBtn}>
                          <ChevronRight size={15} className="text-white" style={iconShadow} />
                        </button>
                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                          {images.slice(0, 8).map((_, i) => (
                            <button key={i} onClick={() => setImgIdx(i)}
                              className="rounded-full transition-all"
                              style={{ width: i === imgIdx ? 10 : 5, height: 5, background: i === imgIdx ? 'white' : 'rgba(255,255,255,0.4)' }} />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}

                <div className="space-y-1">
                  {product.category && (
                    <p className="text-[9px] uppercase tracking-wider text-white/40 truncate">
                      {product.parentCategory ? `${product.parentCategory} / ` : ''}{product.category}
                    </p>
                  )}
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-base font-black text-white">Rs.{product.price.toLocaleString()}</span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-xs line-through text-white/35">Rs.{product.originalPrice.toLocaleString()}</span>
                    )}
                    {discPct > 0 && <span className="text-[10px] font-bold text-red-400">{discPct}% OFF</span>}
                  </div>
                  <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${product.inStock ? 'text-green-400' : 'text-red-400'}`}
                    style={{
                      background: product.inStock ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
                      border: `1px solid ${product.inStock ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.2)'}`,
                    }}>
                    <span className={`w-1 h-1 rounded-full ${product.inStock ? 'bg-green-400' : 'bg-red-400'}`} />
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </div>
                </div>

                {product.sizes && product.sizes.length > 0 && (
                  <div>
                    <p className="text-[10px] font-semibold mb-1.5 text-white/60">Sizes</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(product.sizes as any[]).slice(0, 8).map((s: any, i: number) => (
                        <span key={i} className="px-2 py-0.5 text-[10px] rounded-md font-medium text-white/75"
                          style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.15)' }}>
                          {typeof s === 'string' ? s : s.size}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {product.colours && product.colours.length > 0 && (
                  <div>
                    <p className="text-[10px] font-semibold mb-1.5 text-white/60">
                      Colour: <span className="text-white/90 capitalize">{quickViewColourName()}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(product.colours as any[]).map((c: any) => {
                        const name = colourName(c)
                        const isActive = imgIdx === getColourImageIdx(name)
                        return (
                          <button key={name} onClick={() => setImgIdx(getColourImageIdx(name))} title={name}
                            className="w-6 h-6 rounded-full transition-all"
                            style={{
                              background: CMAP[name.toLowerCase()] || name,
                              border: isActive ? `2px solid white` : `1.5px solid rgba(255,255,255,0.3)`,
                              transform: isActive ? 'scale(1.2)' : 'scale(1)',
                            }} />
                        )
                      })}
                    </div>
                  </div>
                )}

                {product.inStock && <QtyStepper qty={qty} setQty={setQty} />}

                {product.description && (
                  <p className="text-[10px] leading-relaxed line-clamp-3 text-white/45">
                    {stripHtml(product.description)}
                  </p>
                )}
              </div>

              <div className="px-4 py-3 flex gap-2 flex-shrink-0" style={sideFooterGlass}>
                <Link
                  href={`/products/${product.slug || product.id}`}
                  onClick={() => setShowSideInfo(false)}
                  className="flex-1 font-bold py-2.5 rounded-xl text-xs text-center text-white"
                  style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.18)' }}>
                  View Details
                </Link>
                {product.inStock && (
                  <button
                    onClick={() => { setShowSideInfo(false); needsPicker ? setShowPicker(true) : doAddToCart(undefined, undefined, qty) }}
                    className="flex-1 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 text-white"
                    style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.26)' }}>
                    <ShoppingCart size={13} /> Add to Cart
                  </button>
                )}
              </div>
            </motion.div>

            {/* ── DESKTOP: centered modal ── */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="hidden sm:flex w-full max-w-3xl rounded-2xl overflow-hidden"
              style={{ ...sideGlass, maxHeight: '85vh' }}
              onClick={e => e.stopPropagation()}
            >
              <div className="relative w-96 flex-shrink-0 flex flex-col">
                <div
                  className="relative flex-1 overflow-hidden flex items-center justify-center"
                  style={{ minHeight: 320, background: 'rgba(255,255,255,0.05)' }}
                >
                  {images.length > 0 ? (
                    <img src={images[imgIdx]} alt={product.name} className="w-full h-full object-contain" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/20 text-xs bg-white/5">No Image</div>
                  )}
                  {images.length > 1 && (
                    <>
                      <button onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center" style={crystalBtn}>
                        <ChevronLeft size={13} className="text-white" style={iconShadow} />
                      </button>
                      <button onClick={() => setImgIdx(i => (i + 1) % images.length)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center" style={crystalBtn}>
                        <ChevronRight size={13} className="text-white" style={iconShadow} />
                      </button>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
                        {images.map((_, i) => (
                          <button key={i} onClick={() => setImgIdx(i)} className="rounded-full transition-all"
                            style={{ width: i === imgIdx ? 14 : 5, height: 5, background: i === imgIdx ? 'white' : 'rgba(255,255,255,0.35)' }} />
                        ))}
                      </div>
                    </>
                  )}
                  {discPct > 0 && (
                    <span className="absolute top-3 left-3 text-white text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(239,68,68,0.88)', backdropFilter: 'blur(4px)' }}>
                      -{discPct}% OFF
                    </span>
                  )}
                </div>
                {images.length > 1 && (
                  <div className="flex gap-1.5 p-2 overflow-x-auto flex-shrink-0"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.2)' }}>
                    {images.map((img, i) => (
                      <button key={i} onClick={() => setImgIdx(i)}
                        className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 transition-all flex items-center justify-center"
                        style={{ border: i === imgIdx ? '2px solid white' : '1px solid rgba(255,255,255,0.18)', opacity: i === imgIdx ? 1 : 0.6, background: 'rgba(255,255,255,0.05)' }}>
                        <img src={img} alt="" className="w-full h-full object-contain" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex-1 flex flex-col min-w-0" style={{ borderLeft: '1px solid rgba(255,255,255,0.10)' }}>
                <div className="px-5 py-4 flex items-start justify-between flex-shrink-0" style={sideHeaderGlass}>
                  <div>
                    <p className="text-[9px] uppercase tracking-wider text-white/40 mb-0.5">Quick View</p>
                    {product.category && (
                      <p className="text-[9px] uppercase tracking-wider text-white/30">
                        {product.parentCategory ? `${product.parentCategory} / ` : ''}{product.category}
                      </p>
                    )}
                  </div>
                  <button onClick={() => setShowSideInfo(false)}
                    className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ml-2" style={crystalBtn}>
                    <X size={13} className="text-white" style={iconShadow} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  <h2 className="text-base font-bold leading-snug text-white">{product.name}</h2>

                  {product.rating && (
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[1,2,3,4,5].map(s => (
                          <StarIcon key={s} size={12} className={s <= Math.round(product.rating!) ? 'fill-yellow-400 text-yellow-400' : 'text-white/20'} />
                        ))}
                      </div>
                      <span className="text-[10px] text-white/35">({product.reviews})</span>
                    </div>
                  )}

                  <div className="flex items-baseline gap-3 flex-wrap">
                    <span className="text-xl font-black text-white">Rs.{product.price.toLocaleString()}</span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-sm line-through text-white/30">Rs.{product.originalPrice.toLocaleString()}</span>
                    )}
                    {discPct > 0 && <span className="text-xs text-red-400 font-bold">{discPct}% OFF</span>}
                  </div>

                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${product.inStock ? 'text-green-400' : 'text-red-400'}`}
                    style={{
                      background: product.inStock ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
                      border: `1px solid ${product.inStock ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.25)'}`,
                    }}>
                    <span className={`w-1.5 h-1.5 rounded-full ${product.inStock ? 'bg-green-400' : 'bg-red-400'}`} />
                    {product.inStock ? 'In Stock' : 'Out of Stock'}
                  </div>

                  {product.sizes && product.sizes.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold mb-2 text-white/60">Sizes</p>
                      <div className="flex flex-wrap gap-1.5">
                        {(product.sizes as any[]).map((s: any, i: number) => (
                          <span key={i} className="px-2.5 py-1 text-xs rounded-lg font-medium text-white/75"
                            style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.15)' }}>
                            {typeof s === 'string' ? s : s.size}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {product.colours && product.colours.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold mb-2 text-white/60">
                        Colour: <span className="text-white/90 capitalize">{quickViewColourName()}</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(product.colours as any[]).map((c: any) => {
                          const name = colourName(c)
                          const isActive = imgIdx === getColourImageIdx(name)
                          return (
                            <button key={name} onClick={() => setImgIdx(getColourImageIdx(name))} title={name}
                              className="w-7 h-7 rounded-full transition-all hover:scale-110"
                              style={{
                                background: CMAP[name.toLowerCase()] || name,
                                border: isActive ? `2.5px solid white` : `1.5px solid rgba(255,255,255,0.3)`,
                                boxShadow: isActive ? `0 0 0 3px rgba(255,255,255,0.15)` : 'none',
                                transform: isActive ? 'scale(1.2)' : 'scale(1)',
                              }} />
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {product.inStock && <QtyStepper qty={qty} setQty={setQty} />}

                  {product.description && (
                    <p className="text-xs leading-relaxed text-white/50 line-clamp-5">
                      {stripHtml(product.description)}
                    </p>
                  )}
                </div>

                <div className="p-4 flex gap-2 flex-shrink-0" style={sideFooterGlass}>
                  <Link
                    href={`/products/${product.slug || product.id}`}
                    onClick={() => setShowSideInfo(false)}
                    className="flex-1 font-bold py-3 rounded-xl text-sm text-center text-white"
                    style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.18)' }}>
                    View Details
                  </Link>
                  {product.inStock && (
                    <button
                      onClick={() => { setShowSideInfo(false); needsPicker ? setShowPicker(true) : doAddToCart(undefined, undefined, qty) }}
                      className="flex-1 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 text-white"
                      style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.26)' }}>
                      <ShoppingCart size={14} /> Add to Cart
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════ MAIN CARD ══════════════════════════════ */}
      {/* w-full h-full min-w-0: card grid cell ki poori width/height leta he (FeaturedProductsGrid ke size ke barabar) */}
      <motion.div
        className="group relative flex flex-col w-full h-full min-w-0"
        style={cardStyle}
        whileHover={{ y: -4 }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          className="relative overflow-hidden flex-shrink-0"
          style={{ borderRadius: '17px 17px 0 0' }}
          onTouchStart={onTS}
          onTouchEnd={onTE}
        >
          {/* ── Mobile image height ab chhoti — 150% se ── */}
          <div className="relative w-full pt-[150%] sm:pt-[135%] lg:pt-[120%] bg-[#fafafa]">

            <Link href={`/products/${product.slug || product.id}`} className="absolute inset-0 block">
              {images.length > 0 ? (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={imgIdx}
                    ref={imgRef}
                    src={images[imgIdx]}
                    alt={product.name}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: hovered ? 1.06 : 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="absolute inset-0 w-full h-full object-contain object-center"
                    draggable={false}
                  />
                </AnimatePresence>
              ) : (
                <div className="absolute inset-0 w-full h-full flex items-center justify-center text-xs text-[#1a3a5c]/30 bg-[#f5f7fa]">
                  No Image
                </div>
              )}
            </Link>

            {images.length > 1 && (
              <>
                {/* ── Bottom scrim: dots ko har image pe readable/professional rakhta he ── */}
                <div
                  className="absolute inset-x-0 bottom-0 h-14 pointer-events-none z-[5]"
                  style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.16), rgba(0,0,0,0))' }}
                />

                <motion.button
                  onClick={prevImg}
                  initial={false}
                  animate={{ opacity: hovered ? 1 : 0 }}
                  transition={{ duration: 0.2 }}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full items-center justify-center sm:flex hidden"
                  style={crystalBtn}>
                  <ChevronLeft size={14} className="text-white" style={iconShadow} />
                </motion.button>
                <motion.button
                  onClick={nextImg}
                  initial={false}
                  animate={{ opacity: hovered ? 1 : 0 }}
                  transition={{ duration: 0.2 }}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full items-center justify-center sm:flex hidden"
                  style={crystalBtn}>
                  <ChevronRight size={14} className="text-white" style={iconShadow} />
                </motion.button>

                {/* ── Mobile: arrows hamesha halke visible (touch pe hover nahi hota) ── */}
                <button onClick={prevImg}
                  className="absolute left-1.5 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full flex items-center justify-center sm:hidden"
                  style={crystalBtn}>
                  <ChevronLeft size={12} className="text-white" style={iconShadow} />
                </button>
                <button onClick={nextImg}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full flex items-center justify-center sm:hidden"
                  style={crystalBtn}>
                  <ChevronRight size={12} className="text-white" style={iconShadow} />
                </button>
              </>
            )}

            {images.length > 1 && (
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 z-10">
                {images.map((_, i) => (
                  <button key={i}
                    onClick={e => { e.preventDefault(); e.stopPropagation(); setActiveColour(null); setImgIdx(i) }}
                    aria-label={`Image ${i + 1}`}
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: i === imgIdx ? 16 : 5.5,
                      height: 5.5,
                      background: i === imgIdx ? '#ffffff' : 'rgba(255,255,255,0.55)',
                      boxShadow: i === imgIdx
                        ? '0 1px 4px rgba(0,0,0,0.35)'
                        : '0 1px 2px rgba(0,0,0,0.25)',
                    }} />
                ))}
              </div>
            )}

            {discPct > 0 && (
              <span className="absolute top-2 left-2 z-10 text-white text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(239,68,68,0.88)', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                -{discPct}% SALE
              </span>
            )}
            {!product.inStock && (
              <span className="absolute top-2 left-2 z-10 text-white text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(0,0,0,0.70)', backdropFilter: 'blur(4px)' }}>
                SOLD OUT
              </span>
            )}

            <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5">
              <button
                onClick={e => { e.preventDefault(); e.stopPropagation(); setWished(w => !w) }}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                style={crystalBtn}>
                <Heart size={14} className={wished ? 'fill-red-400 text-red-400' : 'text-white'} style={wished ? undefined : iconShadow} />
              </button>
              <button
                onClick={openQuickView}
                className="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
                style={crystalBtn}>
                <Plus size={14} className="text-white" style={iconShadow} />
              </button>
            </div>

            {product.inStock && (
              <div className="absolute bottom-2 right-2 z-20">
                {cartStatus === 'error' && cartErrorMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="absolute bottom-full right-0 mb-2 w-max max-w-[180px] text-[11px] leading-snug text-white px-2.5 py-1.5 rounded-lg"
                    style={{ background: 'rgba(190,30,30,0.92)', boxShadow: '0 4px 14px rgba(0,0,0,0.35)' }}>
                    {cartErrorMsg} — tap to retry
                  </motion.div>
                )}
                <motion.button
                  onClick={handleCart}
                  disabled={cartStatus === 'loading'}
                  whileTap={{ scale: 0.88 }}
                  className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{
                    background: cartStatus === 'success' ? 'rgba(34,197,94,0.80)'
                      : cartStatus === 'error' ? 'rgba(190,30,30,0.85)'
                      : 'rgba(8,16,28,0.72)',
                    border: '1.5px solid rgba(255,255,255,0.30)',
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.4)',
                  }}>
                  <AnimatePresence mode="wait">
                    {cartStatus === 'loading' && (
                      <motion.span key="l" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                        <Loader2 size={15} className="animate-spin text-white" />
                      </motion.span>
                    )}
                    {cartStatus === 'success' && (
                      <motion.span key="s" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
                        <CheckCircle size={15} className="text-white" />
                      </motion.span>
                    )}
                    {cartStatus === 'error' && (
                      <motion.span key="e" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                        <AlertCircle size={15} className="text-white" />
                      </motion.span>
                    )}
                    {cartStatus === 'idle' && (
                      <motion.span key="i" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                        <ShoppingCart size={15} className="text-white" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            )}
          </div>
        </div>

        {/* flex-1: info section bachi hui height le leta he, taake sab cards ki height barabar rahe */}
        <div className="pt-2.5 px-3 pb-3 flex-1" style={{ borderTop: '1px solid rgba(26,58,92,0.07)', background: '#ffffff' }}>
          {product.category && (
            <p className="text-[9px] uppercase tracking-wide mb-0.5 truncate font-semibold" style={{ color: 'rgba(26,58,92,0.38)' }}>
              {product.parentCategory ? `${product.parentCategory} / ` : ''}{product.category}
            </p>
          )}

          <Link href={`/products/${product.slug || product.id}`}>
            <h3
              className="text-xs font-bold leading-snug mb-1 transition-opacity"
              style={{
                color: '#1a3a5c',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                minHeight: '2.4em',
              }}
            >
              {product.name}
            </h3>
          </Link>

          {product.rating ? (
            <div className="flex items-center gap-1 mb-1">
              <div className="flex">
                {[1,2,3,4,5].map(s => (
                  <StarIcon key={s} size={9} className={s <= Math.round(product.rating!) ? 'fill-yellow-500 text-yellow-500' : ''} style={s > Math.round(product.rating!) ? { color: 'rgba(26,58,92,0.15)' } : {}} />
                ))}
              </div>
              <span className="text-[9px]" style={{ color: 'rgba(26,58,92,0.35)' }}>({product.reviews})</span>
            </div>
          ) : null}

          <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
            <span className="text-sm font-bold" style={{ color: '#1a3a5c' }}>Rs.{product.price.toLocaleString()}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs line-through" style={{ color: 'rgba(26,58,92,0.35)' }}>Rs.{product.originalPrice.toLocaleString()}</span>
            )}
            {discPct > 0 && (
              <span className="text-[10px] font-bold"
                style={{ color: '#ef4444', background: 'rgba(239,68,68,0.10)', padding: '1px 5px', borderRadius: 4 }}>
                -{discPct}%
              </span>
            )}
          </div>

          {product.colours && product.colours.length > 0 && (
            <div className="mb-1">
              {mainCardColourName && (
                <p className="text-[9px] font-medium mb-1" style={{ color: 'rgba(26,58,92,0.55)' }}>
                  Color: <span className="font-bold" style={{ color: '#1a3a5c' }}>{capitalize(mainCardColourName)}</span>
                </p>
              )}
              <div className="flex items-center gap-1.5 flex-wrap">
                {(product.colours as any[]).slice(0, 6).map((c: any) => {
                  const name = colourName(c)
                  const stock = colourStock(c)
                  const outOfStock = stock !== undefined && stock <= 0
                  return (
                    <button key={name} title={outOfStock ? `${name} (Out of Stock)` : name}
                      onClick={e => !outOfStock && handleColourClick(e, name)}
                      disabled={outOfStock}
                      className="w-4 h-4 rounded-full transition-all relative overflow-hidden disabled:cursor-not-allowed"
                      style={{
                        background: CMAP[name.toLowerCase()] || name,
                        border: activeColour === name
                          ? `2px solid ${CMAP[name.toLowerCase()] || name}`
                          : `1.5px solid rgba(26,58,92,0.20)`,
                        boxShadow: activeColour === name
                          ? `0 0 0 2px rgba(26,58,92,0.15)`
                          : 'none',
                        transform: activeColour === name ? 'scale(1.3)' : 'scale(1)',
                        opacity: outOfStock ? 0.3 : 1,
                      }} />
                  )
                })}
                {product.colours.length > 6 && (
                  <span className="text-[9px]" style={{ color: 'rgba(26,58,92,0.4)' }}>+{product.colours.length - 6}</span>
                )}
              </div>
            </div>
          )}

          {product.sizes && product.sizes.length > 0 && (
            <div className="flex items-center gap-0.5 flex-wrap mb-1">
              {(product.sizes as any[]).slice(0, 4).map((s: any, i: number) => (
                <span key={i} className="text-[9px] px-1.5 py-0.5 rounded font-medium"
                  style={{
                    color: 'rgba(26,58,92,0.65)',
                    background: 'rgba(26,58,92,0.07)',
                    border: '1px solid rgba(26,58,92,0.13)',
                  }}>
                  {typeof s === 'string' ? s : s.size}
                </span>
              ))}
              {product.sizes.length > 4 && (
                <span className="text-[9px]" style={{ color: 'rgba(26,58,92,0.4)' }}>+{product.sizes.length - 4}</span>
              )}
            </div>
          )}
        </div>

        {!product.inStock && (
          <div className="px-3 pb-3" style={{ background: '#ffffff' }}>
            <div className="w-full text-center text-[10px] font-bold text-red-400 py-2 rounded-xl"
              style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)' }}>
              Out of Stock
            </div>
          </div>
        )}
      </motion.div>
    </>
  )
}