'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { addToCart } from '@/lib/api'
import { Product } from '@/lib/types'
import {
  ShoppingCart, ArrowLeft, Check, Minus, Plus,
  Loader2, PackageX, ZoomIn, Share2,
} from 'lucide-react'
import Link from 'next/link'
import RecentlyViewed, { saveRecentProduct } from '@/components/RecentlyViewed'

function decodeHtml(html: string): string {
  if (typeof window === 'undefined') return html
  const txt = document.createElement('textarea')
  txt.innerHTML = html
  return txt.value
}

function cleanHtml(html: string): string {
  if (!html) return html
  if (typeof window === 'undefined') return html
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  doc.querySelectorAll('[style]').forEach(el => el.removeAttribute('style'))
  doc.querySelectorAll('[width],[height]').forEach(el => {
    el.removeAttribute('width')
    el.removeAttribute('height')
  })
  doc.querySelectorAll('br').forEach(br => {
    br.replaceWith(document.createTextNode(' '))
  })
  doc.querySelectorAll('p').forEach(p => {
    let inner = p.innerHTML
      .replace(/<br[^>]*>/gi, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\u00AD/g, '')
      .replace(/\u200B/g, '')
      .replace(/  +/g, ' ')
      .trim()
    p.innerHTML = inner
  })
  return doc.body.innerHTML
    .replace(/&nbsp;/gi, ' ')
    .replace(/  +/g, ' ')
}

/* ─── Desktop Magnifier ── */
function ImageMagnifier({ src, alt }: { src: string; alt: string }) {
  const imgRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(false)
  const [pos, setPos] = useState({ x: 50, y: 50 })

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!imgRef.current) return
    const rect = imgRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) })
  }

  return (
    <div
      ref={imgRef}
      className="relative w-full overflow-hidden select-none"
      style={{ aspectRatio: '3 / 4' }}
      onMouseEnter={() => setZoom(true)}
      onMouseLeave={() => setZoom(false)}
      onMouseMove={handleMouseMove}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover transition-transform duration-100"
        style={
          zoom
            ? { transform: 'scale(2.5)', transformOrigin: `${pos.x}% ${pos.y}%`, cursor: 'zoom-in' }
            : { transform: 'scale(1)', transformOrigin: 'center center', cursor: 'zoom-in' }
        }
        draggable={false}
      />
      {!zoom && (
        <div className="absolute bottom-3 right-3 bg-black/40 text-white text-xs px-2.5 py-1.5 rounded-full flex items-center gap-1.5 pointer-events-none backdrop-blur-sm">
          <ZoomIn size={13} />
          Hover to zoom
        </div>
      )}
    </div>
  )
}

/* ─── Fullscreen Zoom Modal — tap to close, DOUBLE-TAP to zoom at point, pinch also works ── */
/* ─── Fullscreen Zoom Modal — tap to close, DOUBLE-TAP to zoom at point, pinch also works ── */
function ZoomModal({
  images,
  startIndex,
  onClose,
}: {
  images: string[]
  startIndex: number
  onClose: () => void
}) {
  const [current, setCurrent] = useState(startIndex)
  const [scale, setScale]     = useState(1)
  const [panX, setPanX]       = useState(0)
  const [panY, setPanY]       = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const touchStartX    = useRef(0)
  const touchStartY    = useRef(0)
  const lastDist       = useRef(0)
  const maxMove        = useRef(0)
  const touchStartTime = useRef(0)
  const directionLock  = useRef<'none' | 'horizontal' | 'vertical' | 'pinch'>('none')

  const lastTapRef      = useRef<{ time: number; x: number; y: number } | null>(null)
  const tapCloseTimer    = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── NEW: track agar close humne khud (via history.back) trigger kiya hai,
  // taake popstate listener dobara onClose() na chala de ──
  const closingViaBack = useRef(false)

  const count = images.length

  useEffect(() => {
    setScale(1); setPanX(0); setPanY(0)
    lastTapRef.current = null
    if (tapCloseTimer.current) { clearTimeout(tapCloseTimer.current); tapCloseTimer.current = null }
  }, [current])

  useEffect(() => {
    return () => { if (tapCloseTimer.current) clearTimeout(tapCloseTimer.current) }
  }, [])

  // ── NEW: modal khulte hi ek history entry push karo, taake phone/browser
  // ka back button page se bahar jaane ki bajaye modal band kare ──
  useEffect(() => {
    window.history.pushState({ zoomOpen: true }, '')

    const handlePopState = () => {
      closingViaBack.current = true
      onClose()
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
      // Agar modal band ho raha hai kisi aur wajah se (tap se), na ke back button se,
      // toh humne jo extra history entry push ki thi wo bhi clean kar do
      if (!closingViaBack.current && window.history.state?.zoomOpen) {
        window.history.back()
      }
    }
  }, [])

  function getDist(t: React.TouchEvent) {
    if (t.touches.length < 2) return 0
    const dx = t.touches[0].clientX - t.touches[1].clientX
    const dy = t.touches[0].clientY - t.touches[1].clientY
    return Math.sqrt(dx * dx + dy * dy)
  }

  function toggleZoomAtPoint(x: number, y: number) {
    if (scale > 1) {
      setScale(1)
      setPanX(0)
      setPanY(0)
    } else {
      const targetScale = 2.5
      const dx = x - window.innerWidth / 2
      const dy = y - window.innerHeight / 2
      setScale(targetScale)
      setPanX(-dx * targetScale)
      setPanY(-dy * targetScale)
    }
  }

  function onTouchStart(e: React.TouchEvent) {
    if (e.touches.length === 2) {
      directionLock.current = 'pinch'
      lastDist.current = getDist(e)
      return
    }
    touchStartX.current    = e.touches[0].clientX
    touchStartY.current    = e.touches[0].clientY
    touchStartTime.current = Date.now()
    maxMove.current        = 0
    directionLock.current  = 'none'
    setDragOffset(0)
    setIsAnimating(false)
  }

  function onTouchMove(e: React.TouchEvent) {
    if (e.touches.length === 2) {
      e.preventDefault()
      const dist  = getDist(e)
      const ratio = dist / (lastDist.current || dist)
      setScale(s => Math.min(5, Math.max(1, s * ratio)))
      lastDist.current = dist
      return
    }
    if (e.touches.length !== 1) return

    const dx    = e.touches[0].clientX - touchStartX.current
    const dy    = e.touches[0].clientY - touchStartY.current
    const absDx = Math.abs(dx)
    const absDy = Math.abs(dy)
    maxMove.current = Math.max(maxMove.current, absDx, absDy)

    if (scale > 1) {
      e.preventDefault()
      setPanX(x => x + dx * 0.5)
      setPanY(y => y + dy * 0.5)
      touchStartX.current = e.touches[0].clientX
      touchStartY.current = e.touches[0].clientY
      return
    }

    if (directionLock.current === 'none') {
      if (absDx > 6 || absDy > 6)
        directionLock.current = absDx >= absDy ? 'horizontal' : 'vertical'
      return
    }
    if (directionLock.current === 'vertical') return

    e.preventDefault()
    let offset = dx
    if ((current === 0 && dx > 0) || (current === count - 1 && dx < 0)) offset = dx * 0.2
    setDragOffset(offset)
  }

  // ── NEW: close ko wrap kar diya, taake har manual close (tap) pe
  // history.back() call ho, jisse humari extra entry consume ho jaye ──
  function requestClose() {
    if (window.history.state?.zoomOpen) {
      window.history.back()
    } else {
      onClose()
    }
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (directionLock.current === 'pinch') { directionLock.current = 'none'; return }

    const dx      = e.changedTouches[0].clientX - touchStartX.current
    const elapsed = Date.now() - touchStartTime.current
    const isTap   = maxMove.current < 10 && elapsed < 300

    if (isTap) {
      const tapX = e.changedTouches[0].clientX
      const tapY = e.changedTouches[0].clientY
      const now  = Date.now()

      if (
        lastTapRef.current &&
        now - lastTapRef.current.time < 300 &&
        Math.hypot(tapX - lastTapRef.current.x, tapY - lastTapRef.current.y) < 40
      ) {
        if (tapCloseTimer.current) { clearTimeout(tapCloseTimer.current); tapCloseTimer.current = null }
        lastTapRef.current = null
        toggleZoomAtPoint(tapX, tapY)
        return
      }

      lastTapRef.current = { time: now, x: tapX, y: tapY }
      tapCloseTimer.current = setTimeout(() => {
        lastTapRef.current = null
        if (scale <= 1) requestClose()
      }, 280)
      return
    }

    if (directionLock.current !== 'horizontal' || scale > 1) { setDragOffset(0); return }

    const width  = window.innerWidth
    const speed  = Math.abs(dx) / elapsed
    setIsAnimating(true)
    setDragOffset(0)

    if (count > 1 && (Math.abs(dx) > width * 0.25 || speed > 0.4)) {
      if (dx < 0 && current < count - 1) setCurrent(c => c + 1)
      else if (dx > 0 && current > 0)    setCurrent(c => c - 1)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[99999] bg-black flex flex-col"
      style={{ touchAction: 'none' }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {count > 1 && (
        <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-center pt-5 pb-2 pointer-events-none">
          <span className="text-white/70 text-sm font-medium bg-black/30 px-3 py-1 rounded-full">
            {current + 1} / {count}
          </span>
        </div>
      )}

      <div className="absolute top-5 right-4 z-10 pointer-events-none text-right">
        <span className="text-white/40 text-xs block">Tap to close</span>
        <span className="text-white/40 text-[10px] block">Double-tap to zoom</span>
      </div>

      <div className="flex-1 flex items-center overflow-hidden">
        <div
          className="flex h-full"
          style={{
            width: `${count * 100}vw`,
            transform: `translateX(calc(${-current * 100}vw + ${dragOffset}px))`,
            transition: isAnimating ? 'transform 0.3s cubic-bezier(0.25,0.46,0.45,0.94)' : 'none',
            willChange: 'transform',
          }}
          onTransitionEnd={() => setIsAnimating(false)}
        >
          {images.map((img, i) => (
            <div key={i} className="flex-shrink-0 flex items-center justify-center"
              style={{ width: '100vw', height: '100%' }}>
              <img
                src={img}
                alt={`image ${i + 1}`}
                className="max-w-full max-h-full object-contain"
                style={
                  i === current && scale > 1
                    ? { transform: `scale(${scale}) translate(${panX / scale}px, ${panY / scale}px)`, transformOrigin: 'center center', transition: 'transform 0.25s ease-out' }
                    : { transform: 'scale(1)', transition: 'transform 0.25s ease-out' }
                }
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 pointer-events-none">
          {images.map((_, i) => (
            <div key={i}
              className={`rounded-full transition-all duration-300 ${i === current ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/40'}`}
            />
          ))}
        </div>
      )}

      {scale > 1 && (
        <button
          onClick={() => { setScale(1); setPanX(0); setPanY(0) }}
          className="absolute bottom-8 right-4 bg-white/20 text-white text-xs px-3 py-1.5 rounded-full"
        >
          Reset zoom
        </button>
      )}
    </div>
  )
}
/* ─── Mobile Swipe Gallery — single tap opens zoom ── */
function MobileGallery({
  images,
  selectedImg,
  setSelectedImg,
  productName,
  discountPct,
  onZoom,
  onBack,
}: {
  images: string[]
  selectedImg: number
  setSelectedImg: (i: number) => void
  productName: string
  discountPct: number
  onZoom: (index: number) => void
  onBack: () => void
}) {
  const touchStartX    = useRef<number>(0)
  const touchStartY    = useRef<number>(0)
  const touchStartTime = useRef<number>(0)
  const trackRef       = useRef<HTMLDivElement>(null)
  const [dragOffset, setDragOffset]   = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const directionLock = useRef<'none' | 'horizontal' | 'vertical'>('none')
  const maxMove       = useRef(0)

  const count = images.length

  function handleTouchStart(e: React.TouchEvent) {
    if (e.touches.length !== 1) return
    touchStartX.current    = e.touches[0].clientX
    touchStartY.current    = e.touches[0].clientY
    touchStartTime.current = Date.now()
    directionLock.current  = 'none'
    maxMove.current        = 0
    setDragOffset(0)
    setIsAnimating(false)
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (e.touches.length !== 1) return
    const dx    = e.touches[0].clientX - touchStartX.current
    const dy    = e.touches[0].clientY - touchStartY.current
    const absDx = Math.abs(dx)
    const absDy = Math.abs(dy)
    maxMove.current = Math.max(maxMove.current, absDx, absDy)

    if (directionLock.current === 'none') {
      if (absDx > 6 || absDy > 6)
        directionLock.current = absDx >= absDy ? 'horizontal' : 'vertical'
      return
    }
    if (directionLock.current === 'vertical') return

    e.preventDefault()
    let offset = dx
    if ((selectedImg === 0 && dx > 0) || (selectedImg === count - 1 && dx < 0))
      offset = dx * 0.25
    setDragOffset(offset)
  }

  function handleTouchEnd(e: React.TouchEvent) {
    const endX    = e.changedTouches[0].clientX
    const dx      = endX - touchStartX.current
    const elapsed = Date.now() - touchStartTime.current

    if (maxMove.current < 10 && elapsed < 300) {
      onZoom(selectedImg)
      return
    }

    if (directionLock.current !== 'horizontal') { setDragOffset(0); return }

    const width = trackRef.current?.offsetWidth ?? 300
    const speed = Math.abs(dx) / elapsed
    setIsAnimating(true)
    setDragOffset(0)

    if (count > 1 && (Math.abs(dx) > width * 0.25 || speed > 0.4)) {
      if (dx < 0 && selectedImg < count - 1) setSelectedImg(selectedImg + 1)
      else if (dx > 0 && selectedImg > 0)    setSelectedImg(selectedImg - 1)
    }
  }

  return (
    <div className="px-3 pt-2">
      <div
        ref={trackRef}
        className="img-box relative w-full overflow-hidden"
        style={{ aspectRatio: '3 / 4', touchAction: 'pan-y' }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex w-full h-full"
          style={{
            transform: `translateX(calc(${-selectedImg * 100}% + ${dragOffset}px))`,
            transition: isAnimating ? 'transform 0.3s cubic-bezier(0.25,0.46,0.45,0.94)' : 'none',
            willChange: 'transform',
          }}
          onTransitionEnd={() => setIsAnimating(false)}
        >
          {images.map((img, i) => (
            <div key={i} className="flex-shrink-0 w-full h-full" style={{ minWidth: '100%' }}>
              <img
                src={img}
                alt={`${productName} ${i + 1}`}
                className="w-full h-full object-cover"
                draggable={false}
                style={{ userSelect: 'none', pointerEvents: 'none' }}
              />
            </div>
          ))}
        </div>
        {discountPct > 0 && (
          <span className="absolute top-3 right-3 z-10 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">
            -{discountPct}% SALE
          </span>
        )}

        <div className="absolute bottom-10 right-3 z-10 bg-black/40 text-white text-[10px] px-2 py-1 rounded-full flex items-center gap-1 pointer-events-none backdrop-blur-sm">
          <ZoomIn size={11} /> Tap to zoom
        </div>

        {count > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
            {images.map((_, i) => (
              <button key={i} onClick={() => setSelectedImg(i)}
                className={`rounded-full transition-all duration-300 ${
                  i === selectedImg ? 'w-5 h-1.5 bg-[#002440]' : 'w-1.5 h-1.5 bg-white/60'
                }`}
              />
            ))}
          </div>
        )}

        {count > 1 && (
          <span className="absolute bottom-3 right-3 z-10 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
            {selectedImg + 1}/{count}
          </span>
        )}
      </div>
    </div>
  )
}

export default function ProductDetailClient({ product }: { product: Product | null }) {
  const router = useRouter()

  const [selectedImg, setSelectedImg] = useState(0)
  const [zoomIndex, setZoomIndex]   = useState<number | null>(null)
  const [selectedSize, setSelectedSize]   = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity]     = useState(1)
  const [adding, setAdding]         = useState(false)
  const [added, setAdded]           = useState(false)
  const [error, setError]           = useState('')
  const [descOpen, setDescOpen]     = useState(true)
  const [deliveryOpen, setDeliveryOpen] = useState(false)

  useEffect(() => {
    if (product) {
      saveRecentProduct({
        id: product.id, slug: product.slug || product.id,
        name: product.name, price: product.price, image: product.image || '',
      })
    }
  }, [product])

  if (!product) return (
  <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-gray-500">
    <PackageX size={52} className="text-dawraz-gold/40" />
    <p className="text-xl font-semibold">Product not found</p>
    <Link href="/" className="text-dawraz-gold underline text-sm">Go back to Home</Link>
  </div>
)
  const images = product.images?.length ? product.images : product.image ? [product.image] : []

  const normalizedSizes = (product.sizes ?? []).map((s: any) =>
    typeof s === 'string'
      ? { label: s, price: null as number | null, originalPrice: null as number | null }
      : { label: s.size as string, price: s.price as number | null, originalPrice: s.originalPrice as number | null }
  )

  const active         = normalizedSizes.find(s => s.label === selectedSize)
  const displayPrice   = active?.price ?? product.price
  const displayOriginal = active?.originalPrice ?? product.originalPrice
  const discountPct    = displayOriginal && displayOriginal > displayPrice
    ? Math.round(((displayOriginal - displayPrice) / displayOriginal) * 100) : 0

  const hasSizes  = normalizedSizes.length > 0
  const hasColors = (product.colours ?? []).length > 0

  // ── Colour → image index, with positional fallback agar manually image assign nahi ──
  function getColourImageIndex(colourName: string): number | null {
    const list = product!.colours ?? []
    const posIdx = list.findIndex(c => c.name?.toLowerCase() === colourName.toLowerCase())
    if (posIdx < 0) return null

    const url = (list[posIdx] as any)?.image
    if (url) {
      const urlIdx = images.indexOf(url)
      if (urlIdx >= 0) return urlIdx
    }
    // Fallback — colour ki position = image ki position
    return posIdx < images.length ? posIdx : null
  }

  function validate(): string {
    if (hasSizes && !selectedSize && hasColors && !selectedColor)
      return 'Please select a size and colour before adding to cart.'
    if (hasSizes && !selectedSize)  return 'Please select a size before adding to cart.'
    if (hasColors && !selectedColor) return 'Please select a colour before adding to cart.'
    return ''
  }

async function handleAddToCart() {
  const validationError = validate()
  if (validationError) { setError(validationError); return }
  try {
    setAdding(true); setError('')
    await addToCart(product!.id, quantity, selectedSize || undefined, selectedColor || undefined)
    setAdded(true)
    // ── NEW: cart count refresh + CartDrawer khol do (jaisa ProductCard karta hai) ──
    window.dispatchEvent(new CustomEvent('cart-updated'))
    window.dispatchEvent(new CustomEvent('open-cart'))
    setTimeout(() => setAdded(false), 2500)
  } catch (e: any) {
    setError(e.message || 'Could not add to cart')
  } finally {
    setAdding(false)
  }
}

  const [shared, setShared] = useState(false)

  async function handleShare() {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : ''
    const shareData = {
      title: product!.name,
      text: `${product!.name} — ₨${displayPrice.toLocaleString()} | Dawra'z Collection`,
      url: shareUrl,
    }
    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(shareUrl)
        setShared(true)
        setTimeout(() => setShared(false), 2000)
      }
    } catch {
      // user cancelled share sheet — ignore
    }
  }

  function onSizeSelect(label: string)  { setSelectedSize(label);  if (error) setError('') }

  function onColorSelect(color: string) {
    setSelectedColor(color)
    if (error) setError('')
    const idx = getColourImageIndex(color)
    if (idx !== null) setSelectedImg(idx)
  }

  return (
    <>
      <style>{`
        .product-description h1,
        .product-description h2,
        .product-description h3 { font-weight:700; margin-bottom:6px; margin-top:10px; color:#1f2937; }
        .product-description h1 { font-size:1.1rem; }
        .product-description h2 { font-size:1rem; }
        .product-description h3 { font-size:.95rem; }
        .product-description p  { margin-bottom:6px; color:#4b5563; line-height:1.7; font-size:.875rem; }
        .product-description ul { list-style:disc; padding-left:18px; margin-bottom:6px; color:#4b5563; font-size:.875rem; }
        .product-description ol { list-style:decimal; padding-left:18px; margin-bottom:6px; color:#4b5563; font-size:.875rem; }
        .product-description li { margin-bottom:3px; }
        .product-description strong { font-weight:700; color:#111827; }
        .product-description em { font-style:italic; }
        .product-description blockquote { border-left:3px solid #002440; padding-left:10px; color:#6b7280; font-style:italic; margin:6px 0; }
        .img-box {
          box-shadow: 0 4px 24px rgba(0,0,0,0.10);
          border: 1px solid rgba(0,36,64,0.10);
          border-radius: 16px;
          overflow: hidden;
          background: #f9f9f9;
        }
        .sticky-bar {
          background: rgba(255,255,255,0.96);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-top: 1px solid rgba(0,36,64,0.08);
        }
      `}</style>

      {zoomIndex !== null && (
        <ZoomModal
          images={images}
          startIndex={zoomIndex}
          onClose={() => setZoomIndex(null)}
        />
      )}

      {/* ══════════ MOBILE ══════════ */}
      <div className="md:hidden flex flex-col min-h-screen bg-white pb-28">

        <MobileGallery
          images={images}
          selectedImg={selectedImg}
          setSelectedImg={setSelectedImg}
          productName={product.name}
          discountPct={discountPct}
          onZoom={setZoomIndex}
          onBack={() => router.back()}
        />

        {images.length > 1 && (
          <div className="flex gap-2 px-3 pt-2 pb-1 overflow-x-auto">
            {images.map((img, i) => (
              <button key={i} onClick={() => setSelectedImg(i)}
                className={`flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition-all
                  ${selectedImg === i ? 'border-[#002440] shadow-md' : 'border-gray-200'}`}>
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="px-4 pt-3 space-y-3">

          {product.category && (
            <p className="text-[11px] text-[#002440] font-semibold uppercase tracking-wider">
              {product.parentCategory ? `${product.parentCategory} › ` : ''}{product.category}
            </p>
          )}

          <div className="flex items-start justify-between gap-3">
            <h1 className="text-lg font-bold text-gray-900 leading-snug flex-1 min-w-0">{product.name}</h1>
            <div className="flex items-center gap-1 flex-shrink-0 border border-gray-200 rounded-xl px-2 py-1 bg-gray-50">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-[#002440] rounded-lg hover:bg-gray-100 transition-all">
                <Minus size={14} />
              </button>
              <span className="text-sm font-bold w-6 text-center">{quantity}</span>
              <button onClick={() => setQuantity(q => q + 1)}
                className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-[#002440] rounded-lg hover:bg-gray-100 transition-all">
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
              ${product.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
              <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${product.inStock ? 'bg-green-500' : 'bg-red-500'}`} />
              {product.inStock
                ? ((product as any).stock === 1 ? 'Only 1 left!' : 'In Stock')
                : 'Out of Stock'}
            </div>
            <button onClick={handleShare}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-300 text-gray-700 active:scale-95 transition-transform">
              <Share2 size={13} /> {shared ? 'Link Copied!' : 'Share'}
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-2xl font-bold text-[#002440]">₨{displayPrice.toLocaleString()}</span>
            {displayOriginal && displayOriginal > displayPrice && (
              <span className="text-sm text-gray-400 line-through">₨{displayOriginal.toLocaleString()}</span>
            )}
            {discountPct > 0 && (
              <span className="text-xs bg-red-500 text-white font-bold px-2 py-0.5 rounded-full">-{discountPct}%</span>
            )}
          </div>

          {hasSizes && (
            <div>
              <p className={`text-xs font-bold mb-1.5 flex items-center gap-1
                ${error && !selectedSize ? 'text-red-500' : 'text-gray-700'}`}>
                Size:
                {error && !selectedSize && <span className="text-red-500 text-[10px] font-normal">(required)</span>}
              </p>
              <div className={`flex flex-wrap gap-1.5 p-1.5 rounded-xl transition-all
                ${error && !selectedSize ? 'bg-red-50 outline outline-1 outline-red-300' : ''}`}>
                {normalizedSizes.map(({ label, price }) => (
                  <button key={label} onClick={() => onSizeSelect(label)}
                    className={`flex flex-col items-center px-3 py-1.5 rounded-xl border text-xs font-medium transition-all
                      ${selectedSize === label
                        ? 'border-[#002440] bg-[#002440] text-white'
                        : error && !selectedSize
                        ? 'border-red-300 text-gray-700 bg-white'
                        : 'border-gray-300 text-gray-700'}`}>
                    <span>{label}</span>
                    {price !== null && (
                      <span className={`text-[10px] font-bold ${selectedSize === label ? 'text-white/80' : 'text-[#002440]'}`}>
                        ₨{price.toLocaleString()}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {hasColors && (
            <div>
              <p className={`text-xs font-bold mb-1.5 flex items-center gap-1
                ${error && !selectedColor ? 'text-red-500' : 'text-gray-700'}`}>
                Color:
                {error && !selectedColor && <span className="text-red-500 text-[10px] font-normal">(required)</span>}
              </p>
              <div className={`flex flex-wrap gap-1.5 p-1.5 rounded-xl transition-all
                ${error && !selectedColor ? 'bg-red-50 outline outline-1 outline-red-300' : ''}`}>
                {(product.colours ?? []).map(colour => (
                  <button key={colour.name} onClick={() => onColorSelect(colour.name)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-all
                      ${selectedColor === colour.name
                        ? 'border-[#002440] bg-[#002440] text-white'
                        : error && !selectedColor
                        ? 'border-red-300 text-gray-700 bg-white'
                        : 'border-gray-300 text-gray-700'}`}>
                    {colour.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="text-red-600 text-xs bg-red-50 border border-red-200 px-3 py-2 rounded-lg flex items-center gap-1.5">
              <span>⚠️</span> {error}
            </p>
          )}

          <div className="border-t border-gray-100" />

          <div>
            <button onClick={() => setDescOpen(o => !o)}
              className="w-full flex items-center justify-between py-3">
              <span className="text-sm font-bold text-gray-900">Product Description</span>
              {descOpen ? <Minus size={18} className="text-gray-500 flex-shrink-0" />
                        : <Plus  size={18} className="text-gray-500 flex-shrink-0" />}
            </button>
            {descOpen && product.description && (
              <div style={{ width:'100%', maxWidth:'100%', overflowX:'hidden', boxSizing:'border-box', paddingRight:'4px' }}>
                <div className="product-description pb-3"
                  dangerouslySetInnerHTML={{ __html: cleanHtml(decodeHtml(product.description)) }} />
              </div>
            )}
          </div>

          <div className="border-t border-gray-100" />

          <div>
            <button onClick={() => setDeliveryOpen(o => !o)}
              className="w-full flex items-center justify-between py-3">
              <span className="text-sm font-bold text-gray-900">Estimated Delivery</span>
              {deliveryOpen ? <Minus size={18} className="text-gray-500 flex-shrink-0" />
                            : <Plus  size={18} className="text-gray-500 flex-shrink-0" />}
            </button>
            {deliveryOpen && (
              <div className="pb-3 text-sm text-gray-600 space-y-1">
                <p>🚚 <strong>Karachi:</strong> 1-2 business days</p>
                <p>📦 <strong>Other cities:</strong> 3-5 business days</p>
                <p>💵 Cash on Delivery available</p>
              </div>
            )}
          </div>

          <div className="border-t border-gray-100" />
        </div>

        <div className="px-4 mt-2">
          <RecentlyViewed currentId={product.id} />
        </div>

        <div className="sticky-bar fixed bottom-0 left-0 right-0 px-4 py-3 z-50">
          {error && <p className="text-red-500 text-[11px] text-center mb-1.5 font-medium">{error}</p>}
          <button onClick={handleAddToCart} disabled={adding || !product.inStock}
            className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-base transition-all shadow-lg
              ${added
                ? 'bg-green-500 text-white'
                : product.inStock
                ? 'bg-[#002440] hover:bg-[#001828] text-white active:scale-[0.98]'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
            {adding  ? <><Loader2 size={20} className="animate-spin" /> Adding...</>
             : added ? <><Check   size={20} /> Added to Cart!</>
             :          <><ShoppingCart size={20} /> Add to Cart</>}
          </button>
        </div>
      </div>

      {/* ══════════ DESKTOP ══════════ */}
      <div className="hidden md:block max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-500 hover:text-[#002440] transition-colors text-sm font-medium group">
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform duration-200" /> Back
          </button>
          <button onClick={handleShare}
            className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:border-[#002440] hover:text-[#002440] transition-colors">
            <Share2 size={16} /> {shared ? 'Link Copied!' : 'Share'}
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          <div className="flex flex-col gap-3">
            <div className="img-box">
              {images[selectedImg] ? (
                <ImageMagnifier src={images[selectedImg]} alt={product.name} />
              ) : (
                <div className="w-full flex items-center justify-center text-gray-300 text-sm" style={{ aspectRatio:'3/4' }}>No image</div>
              )}
              {discountPct > 0 && (
                <div className="px-4 pb-3 pt-2">
                  <span className="inline-block bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                    -{discountPct}% SALE
                  </span>
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImg(i)}
                    className={`flex-shrink-0 w-[72px] h-[72px] rounded-xl overflow-hidden border-2 transition-all duration-200 hover:scale-105
                      ${selectedImg === i ? 'border-[#002440] shadow-md' : 'border-gray-200 hover:border-gray-400'}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-5">
            {product.category && (
              <p className="text-xs text-[#002440] font-semibold uppercase tracking-wider">
                {product.parentCategory ? `${product.parentCategory} › ` : ''}{product.category}
              </p>
            )}
            <h1 className="text-2xl md:text-3xl font-bold text-[#002440] leading-tight">{product.name}</h1>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-[#002440]">₨{displayPrice.toLocaleString()}</span>
              {displayOriginal && displayOriginal > displayPrice && (
                <span className="text-lg text-gray-400 line-through">₨{displayOriginal.toLocaleString()}</span>
              )}
              {discountPct > 0 && (
                <span className="text-sm text-red-500 font-bold bg-red-50 px-2 py-0.5 rounded-full">Save {discountPct}%</span>
              )}
            </div>
            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold w-fit
              ${product.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
              <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${product.inStock ? 'bg-green-500' : 'bg-red-500'}`} />
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </div>

            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <button onClick={() => setDescOpen(o => !o)}
                className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors">
                <span className="text-sm font-bold text-gray-900">Product Description</span>
                {descOpen ? <Minus size={18} className="text-gray-500 flex-shrink-0" />
                           : <Plus  size={18} className="text-gray-500 flex-shrink-0" />}
              </button>
              {descOpen && product.description && (
                <div className="product-description px-4 py-3"
                  style={{ maxWidth:'100%', wordBreak:'normal', overflowWrap:'anywhere', hyphens:'none' }}
                  dangerouslySetInnerHTML={{ __html: cleanHtml(decodeHtml(product.description)) }} />
              )}
            </div>

            {hasSizes && (
              <div>
                <p className={`text-sm font-semibold mb-2 flex items-center gap-1.5
                  ${error && !selectedSize ? 'text-red-500' : 'text-gray-700'}`}>
                  Size:
                  {error && !selectedSize && <span className="text-red-500 text-xs font-normal">(please select)</span>}
                </p>
                <div className={`flex flex-wrap gap-2 p-2 rounded-xl transition-all
                  ${error && !selectedSize ? 'bg-red-50 outline outline-1 outline-red-300' : ''}`}>
                  {normalizedSizes.map(({ label, price }) => (
                    <button key={label} onClick={() => onSizeSelect(label)}
                      className={`flex flex-col items-center px-4 py-1.5 rounded-xl border text-sm font-medium transition-all hover:scale-105 active:scale-95
                        ${selectedSize === label
                          ? 'border-[#002440] bg-[#002440] text-white'
                          : error && !selectedSize
                          ? 'border-red-300 text-gray-700 bg-white'
                          : 'border-gray-300 text-gray-700'}`}>
                      <span>{label}</span>
                      {price !== null && (
                        <span className={`text-[10px] font-bold ${selectedSize === label ? 'text-white/80' : 'text-[#002440]'}`}>
                          ₨{price.toLocaleString()}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hasColors && (
              <div>
                <p className={`text-sm font-semibold mb-2 flex items-center gap-1.5
                  ${error && !selectedColor ? 'text-red-500' : 'text-gray-700'}`}>
                  Color:
                  {error && !selectedColor && <span className="text-red-500 text-xs font-normal">(please select)</span>}
                </p>
                <div className={`flex flex-wrap gap-2 p-2 rounded-xl transition-all
                  ${error && !selectedColor ? 'bg-red-50 outline outline-1 outline-red-300' : ''}`}>
                  {(product.colours ?? []).map(colour => (
                    <button key={colour.name} onClick={() => onColorSelect(colour.name)}
                      className={`px-4 py-1.5 rounded-xl border text-sm font-medium transition-all hover:scale-105 active:scale-95
                        ${selectedColor === colour.name
                          ? 'border-[#002440] bg-[#002440] text-white'
                          : error && !selectedColor
                          ? 'border-red-300 text-gray-700 bg-white'
                          : 'border-gray-300 text-gray-700'}`}>
                      {colour.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">Quantity:</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-xl border border-gray-300 flex items-center justify-center hover:border-[#002440] hover:bg-[#002440]/5 transition-all">
                  <Minus size={16} />
                </button>
                <span className="w-10 text-center font-bold text-lg">{quantity}</span>
                <button onClick={() => setQuantity(q => q + 1)}
                  className="w-9 h-9 rounded-xl border border-gray-300 flex items-center justify-center hover:border-[#002440] hover:bg-[#002440]/5 transition-all">
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {error && (
              <p className="text-red-600 text-sm bg-red-50 border border-red-200 px-3 py-2 rounded-lg flex items-center gap-2">
                <span>⚠️</span> {error}
              </p>
            )}

            <button onClick={handleAddToCart} disabled={adding || !product.inStock}
              className={`flex items-center justify-center gap-2 w-full py-4 rounded-2xl font-bold text-base transition-all active:scale-95
                ${added
                  ? 'bg-green-500 text-white'
                  : product.inStock
                  ? 'bg-[#002440] hover:bg-[#001828] text-white hover:shadow-xl hover:-translate-y-0.5'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
              {adding  ? <><Loader2 size={20} className="animate-spin" /> Adding...</>
               : added ? <><Check   size={20} /> Added to Cart!</>
               :          <><ShoppingCart size={20} /> Add to Cart</>}
            </button>

            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <button onClick={() => setDeliveryOpen(o => !o)}
                className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors">
                <span className="text-sm font-bold text-gray-900">Estimated Delivery</span>
                {deliveryOpen ? <Minus size={18} className="text-gray-500 flex-shrink-0" />
                              : <Plus  size={18} className="text-gray-500 flex-shrink-0" />}
              </button>
              {deliveryOpen && (
                <div className="px-4 py-3 text-sm text-gray-600 space-y-1">
                  <p>🚚 <strong>Karachi:</strong> 1-2 business days</p>
                  <p>💵 Cash on Delivery available</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <RecentlyViewed currentId={product.id} />
      </div>
    </>
  )
}