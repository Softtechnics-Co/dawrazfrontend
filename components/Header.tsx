'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Menu, X, Search, ShoppingCart, Settings, User, ChevronDown, ChevronRight, Package, LogOut, KeyRound } from 'lucide-react'
import { NAV_LINKS } from '@/lib/constants'
import { getCart, getCategories, getSaleStatus } from '@/lib/api'
import { Category } from '@/lib/types'
import SearchBar from '@/components/SearchBar'

interface HeaderProps {
  onCartOpen?: () => void
}

interface CartToast {
  id: number
  productName: string
  productImage: string
  visible: boolean
}

interface FlyingBasket {
  id: number
  startX: number
  startY: number
  active: boolean
}

export default function Header({ onCartOpen }: HeaderProps) {
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen]             = useState(false)
  const [showSearch, setShowSearch]             = useState(false)
  const [cartCount, setCartCount]               = useState(0)
  const [categories, setCategories]             = useState<Category[]>([])
  const [allCategories, setAllCategories]       = useState<Category[]>([])
  const [dropdownOpen, setDropdownOpen]         = useState(false)
  const [hoveredParent, setHoveredParent]       = useState<string | null>(null)
  const [mobileCategories, setMobileCategories] = useState(false)
  const [mobileOpenParent, setMobileOpenParent] = useState<string | null>(null)
  const [scrolled, setScrolled]                 = useState(false)
  const dropdownRef                             = useRef<HTMLDivElement>(null)
  const cartIconRef                             = useRef<HTMLButtonElement>(null)

  // ── account dropdown (desktop) ──
  const [accountOpen, setAccountOpen] = useState(false)
  const accountRef                    = useRef<HTMLDivElement>(null)
  const [userName, setUserName]       = useState('')

  // ── NEW: account dropdown (mobile, accordion-style, placed at bottom) ──
  const [mobileAccountOpen, setMobileAccountOpen] = useState(false)

  // Toast & flying basket state
  const [toasts, setToasts]                 = useState<CartToast[]>([])
  const [flyingBaskets, setFlyingBaskets]   = useState<FlyingBasket[]>([])
  const toastIdRef                          = useRef(0)
  const basketIdRef                         = useRef(0)

  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const checkAuth = () => {
      setIsLoggedIn(!!localStorage.getItem('token'))
      try {
        const rawUser = localStorage.getItem('user')
        if (rawUser) setUserName(JSON.parse(rawUser)?.name || '')
      } catch {}
    }
    checkAuth()
    window.addEventListener('auth-changed', checkAuth)
    return () => window.removeEventListener('auth-changed', checkAuth)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return
    getCart().then(cart => {
      setCartCount(cart?.items?.reduce((s: number, i: any) => s + i.quantity, 0) || 0)
    }).catch(() => {})
  }, [])

  // cart-updated pe count refresh + toast + flying basket
  useEffect(() => {
    const handler = (e: Event) => {
      const token = localStorage.getItem('token')
      if (!token) return

      getCart().then(cart => {
        setCartCount(cart?.items?.reduce((s: number, i: any) => s + i.quantity, 0) || 0)
      }).catch(() => {})

      // Product info from event
      const detail = (e as CustomEvent)?.detail
      const productName  = detail?.productName  || 'Product'
      const productImage = detail?.productImage || ''
      const sourceX      = detail?.sourceX
      const sourceY      = detail?.sourceY

      // Flying basket — start from click position or center of screen
      const cartRect = cartIconRef.current?.getBoundingClientRect()
      const startX   = sourceX ?? window.innerWidth / 2
      const startY   = sourceY ?? window.innerHeight / 2

      const basketId = ++basketIdRef.current
      setFlyingBaskets(prev => [...prev, { id: basketId, startX, startY, active: true }])

      // Remove flying basket after animation
      setTimeout(() => {
        setFlyingBaskets(prev => prev.filter(b => b.id !== basketId))
        // Bounce cart icon
        if (cartIconRef.current) {
          cartIconRef.current.classList.add('cart-bounce')
          setTimeout(() => cartIconRef.current?.classList.remove('cart-bounce'), 400)
        }
      }, 700)

      // Toast
      const toastId = ++toastIdRef.current
      setToasts(prev => [...prev, { id: toastId, productName, productImage, visible: true }])

      // Auto remove toast after 3s
      setTimeout(() => {
        setToasts(prev => prev.map(t => t.id === toastId ? { ...t, visible: false } : t))
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== toastId))
        }, 400)
      }, 3000)
    }

    window.addEventListener('cart-updated', handler)
    return () => window.removeEventListener('cart-updated', handler)
  }, [])

  useEffect(() => {
    getCategories().then(cats => {
      setAllCategories(cats)
      setCategories(cats.filter(c => !c.parentCategory))
    }).catch(() => {})
  }, [])

  const [saleActive, setSaleActive] = useState(true)
  useEffect(() => {
    getSaleStatus().then(setSaleActive).catch(() => {})
  }, [])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
        setHoveredParent(null)
      }
      // ── account dropdown outside-click close ──
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    function getScrollY() {
      return window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0
    }
    function onScroll() { setScrolled(getScrollY() > 20) }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('scroll', onScroll)
    }
  }, [])

  function getChildren(parentId: string) {
    return allCategories.filter(c =>
      c.parentCategory?.id === parentId || (c.parentCategory as any)?._id === parentId
    )
  }

  // ── logout handler for account dropdown ──
  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setAccountOpen(false)
    setMobileAccountOpen(false)
    window.dispatchEvent(new CustomEvent('auth-changed'))
    router.push('/')
  }

  const [whatsappNumber, setWhatsappNumber] = useState('923223971174')
  useEffect(() => {
    try {
      const saved = localStorage.getItem('dawraz_store_settings_v2')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.whatsappNumber) {
          const num = parsed.whatsappNumber.replace(/^0/, '92').replace(/-/g, '')
          setWhatsappNumber(num)
        }
      }
    } catch {}
  }, [])
  const WHATSAPP_MSG = encodeURIComponent("Hi! I'd like to know more about your products.")
  const WHATSAPP_URL = `https://wa.me/${whatsappNumber}?text=${WHATSAPP_MSG}`

  // Cart icon screen position (for flying basket target)
  function getCartIconPos() {
    const rect = cartIconRef.current?.getBoundingClientRect()
    if (!rect) return { x: window.innerWidth - 40, y: 30 }
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  }

  return (
    <>
      <style>{`
        .nav-link {
          position: relative;
          color: #0D2440;
          font-weight: 500;
          font-size: 0.875rem;
          letter-spacing: 0.025em;
          padding: 4px 10px;
          border-radius: 6px;
          transition: color 0.2s ease, background 0.2s ease;
          text-decoration: none;
        }
        .nav-link:hover { color: #ffffff !important; background: #0D2440; }
        .nav-link-sale {
          position: relative;
          color: #DC2626;
          font-weight: 700;
          font-size: 0.875rem;
          letter-spacing: 0.03em;
          padding: 4px 12px;
          border-radius: 6px;
          border: 1px solid rgba(220,38,38,0.35);
          transition: color 0.2s ease, background 0.2s ease, border-color 0.2s ease;
          text-decoration: none;
        }
        .nav-link-sale:hover { color: #ffffff !important; background: #DC2626; border-color: #DC2626; }
        .nav-btn {
          position: relative;
          display: flex;
          align-items: center;
          gap: 4px;
          color: #0D2440;
          font-weight: 500;
          font-size: 0.875rem;
          letter-spacing: 0.025em;
          padding: 4px 10px;
          border-radius: 6px;
          background: transparent;
          border: none;
          cursor: pointer;
          transition: color 0.2s ease, background 0.2s ease;
        }
        .nav-btn:hover, .nav-btn.open { color: #ffffff !important; background: #0D2440; }
        .nav-btn.open svg, .nav-btn:hover svg { color: #ffffff; }

        /* Flying basket keyframes */
        @keyframes flyToCart {
          0%   { transform: translate(0, 0) scale(1);   opacity: 1; }
          60%  { transform: translate(var(--dx), var(--dy)) scale(0.7); opacity: 0.9; }
          100% { transform: translate(var(--dx), var(--dy)) scale(0.2); opacity: 0; }
        }
        .flying-basket {
          position: fixed;
          z-index: 99999;
          pointer-events: none;
          animation: flyToCart 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        /* Cart bounce */
        @keyframes cartBounce {
          0%   { transform: scale(1); }
          30%  { transform: scale(1.35); }
          60%  { transform: scale(0.9); }
          100% { transform: scale(1); }
        }
        .cart-bounce { animation: cartBounce 0.4s ease forwards; }

        /* Toast slide-in */
        @keyframes toastSlideIn {
          from { transform: translateY(20px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        @keyframes toastSlideOut {
          from { transform: translateY(0);    opacity: 1; }
          to   { transform: translateY(20px); opacity: 0; }
        }
        .toast-enter { animation: toastSlideIn 0.35s ease forwards; }
        .toast-exit  { animation: toastSlideOut 0.35s ease forwards; }

        /* account dropdown fade-in */
        @keyframes accountDropIn {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .account-drop { animation: accountDropIn 0.15s ease forwards; }
      `}</style>

      {/* ── Flying Baskets ── */}
      {flyingBaskets.map(basket => {
        const cartPos = getCartIconPos()
        const dx = cartPos.x - basket.startX
        const dy = cartPos.y - basket.startY
        return (
          <div
            key={basket.id}
            className="flying-basket"
            style={{
              left: basket.startX - 16,
              top:  basket.startY - 16,
              '--dx': `${dx}px`,
              '--dy': `${dy}px`,
            } as React.CSSProperties}
          >
            <div className="w-8 h-8 rounded-full bg-[#002440] flex items-center justify-center shadow-lg">
              <ShoppingCart size={16} color="white" />
            </div>
          </div>
        )
      })}

      {/* ── Toasts ── */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[99998] flex flex-col gap-2 items-center pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border border-white/30 min-w-[260px] max-w-[320px] ${toast.visible ? 'toast-enter' : 'toast-exit'}`}
            style={{
              background: 'rgba(0, 36, 64, 0.92)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
          >
            {/* Product image */}
            <div className="w-11 h-11 rounded-xl overflow-hidden bg-white/10 flex-shrink-0 border border-white/20">
              {toast.productImage
                ? <img src={toast.productImage} alt={toast.productName} className="w-full h-full object-cover" />
                : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ShoppingCart size={18} className="text-white/60" />
                  </div>
                )}
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <p className="text-white/60 text-[11px] font-medium uppercase tracking-wider">Added to cart</p>
              <p className="text-white text-sm font-semibold truncate leading-tight mt-0.5">{toast.productName}</p>
            </div>

            {/* Check icon */}
            <div className="w-7 h-7 rounded-full bg-green-500/20 border border-green-400/30 flex items-center justify-center flex-shrink-0">
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M2.5 6.5L5.5 9.5L10.5 4" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
        ))}
      </div>

      <header
        className="sticky top-0 z-50"
        style={{
          background: 'rgba(255, 255, 255, 0.7)',
          borderRadius: scrolled ? '0 0 16px 16px' : '0',
          boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
          backdropFilter: 'blur(2.4px)',
          WebkitBackdropFilter: 'blur(2.4px)',
          border: '1px solid rgba(255, 255, 255, 0.46)',
          transition: 'border-radius 0.3s ease',
        }}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="grid items-center" style={{ gridTemplateColumns: '1fr auto 1fr' }}>

            {/* Left */}
            <div className="flex items-center gap-2">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-1.5 hover:bg-[#002440]/10 rounded-lg transition-all duration-200 active:scale-95">
                <span className={`block transition-all duration-300 ${isMenuOpen ? 'rotate-90' : 'rotate-0'}`}>
                  {isMenuOpen
                    ? <X size={20} className="text-[#002440]" />
                    : <Menu size={20} className="text-[#002440]" />}
                </span>
              </button>

              <div className="hidden md:flex items-center gap-3">
                {[
                  { href: 'https://www.facebook.com/profile.php?id=100071583084547', svg: <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>, hover: 'hover:text-blue-600' },
                  { href: 'https://www.instagram.com/dawrazcollection/', svg: <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>, hover: 'hover:text-pink-500' },
                  { href: 'https://www.tiktok.com/@dawrazcollection', svg: <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.16 8.16 0 004.77 1.52V6.76a4.85 4.85 0 01-1-.07z"/>, hover: 'hover:text-white' },
                  { href: 'https://youtube.com/@dawrazcollection', svg: <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>, hover: 'hover:text-red-600' },
                ].map((icon, i) => (
                  <a key={i} href={icon.href} target="_blank" rel="noopener noreferrer"
                    className={`text-[#002440]/60 ${icon.hover} transition-all duration-200 hover:scale-110 active:scale-95`}>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">{icon.svg}</svg>
                  </a>
                ))}
              </div>
            </div>

            {/* Center — Logo */}
            <Link href="/" className="flex justify-center transition-transform duration-200 hover:scale-105 active:scale-95">
              <img src="/logo.png" alt="Dawra'z Collection" className="w-auto object-contain" style={{ maxHeight: '90px' }} />
            </Link>

            {/* Right */}
            <div className="flex items-center justify-end gap-0.5 sm:gap-1">
              <button onClick={() => setShowSearch(s => !s)}
                className="p-1.5 hover:bg-[#002440]/10 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 text-[#002440]">
                <Search size={18} />
              </button>

              {/* Account button + dropdown (desktop only, unchanged) */}
              {isLoggedIn ? (
                <div className="relative hidden sm:block" ref={accountRef}>
                  <button
                    onClick={() => setAccountOpen(o => !o)}
                    className={`p-1.5 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 ${accountOpen ? 'bg-[#002440]/10' : 'hover:bg-[#002440]/10'}`}
                    aria-label="Account menu"
                  >
                    <User size={18} className="text-[#002440]" />
                  </button>

                  {accountOpen && (
                    <div className="account-drop absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                      {userName && (
                        <div className="px-4 py-2 border-b border-gray-100 mb-1">
                          <p className="text-xs text-gray-400">Signed in as</p>
                          <p className="text-sm font-bold text-[#002440] truncate">{userName}</p>
                        </div>
                      )}
                      <Link href="/profile" onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:text-[#002440] hover:bg-gray-50 transition-colors">
                        <User size={14} /> My Profile
                      </Link>
                      <Link href="/my-orders" onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:text-[#002440] hover:bg-gray-50 transition-colors">
                        <Package size={14} /> My Orders
                      </Link>
                      <Link href="/profile?tab=security" onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:text-[#002440] hover:bg-gray-50 transition-colors">
                        <KeyRound size={14} /> Change Email / Password
                      </Link>
                      <button onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors mt-1 border-t border-gray-100 pt-2.5">
                        <LogOut size={14} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/login"
                  className="p-1.5 hover:bg-[#002440]/10 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 hidden sm:block">
                  <User size={18} className="text-[#002440]" />
                </Link>
              )}

              {/* Cart button */}
              <button
                id="cart-icon"
                ref={cartIconRef}
                onClick={onCartOpen}
                className="p-1.5 hover:bg-[#002440]/10 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 relative"
                aria-label="Open cart"
              >
                <ShoppingCart size={18} className="text-[#002440]" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#002440] text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Nav bar — desktop */}
        <div className="hidden md:block border-t border-[#002440]/10">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex items-center justify-center gap-2 h-10">
              {NAV_LINKS.map((link) => {
                if (link.name === 'Categories') {
                  return (
                    <div key={link.href} className="relative" ref={dropdownRef}>
                      <button onClick={() => { setDropdownOpen(o => !o); setHoveredParent(null) }}
                        className={`nav-btn ${dropdownOpen ? 'open' : ''}`}>
                        {link.name}
                        <ChevronDown size={14} className={`transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {dropdownOpen && categories.length > 0 && (
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 flex">
                          <div className="w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-2">
                            <Link href="/categories"
                              onClick={() => { setDropdownOpen(false); setHoveredParent(null) }}
                              className="flex items-center px-4 py-2 text-sm font-bold text-[#002440] hover:bg-[#e8f0f7] transition-colors border-b border-gray-100 mb-1">
                              All Categories →
                            </Link>
                            {categories.map(cat => {
                              const children = getChildren(cat.id)
                              return (
                                <div key={cat.id}
                                  onMouseEnter={() => setHoveredParent(cat.id)}
                                  className={`flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:text-[#002440] hover:bg-gray-50 transition-colors cursor-pointer ${hoveredParent === cat.id ? 'bg-gray-50 text-[#002440]' : ''}`}>
                                  <div className="w-7 h-7 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                                    {cat.image
                                      ? <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                                      : <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs font-bold">{cat.name[0]}</div>}
                                  </div>
                                  <Link href={`/categories/${cat.slug}`}
                                    onClick={() => { setDropdownOpen(false); setHoveredParent(null) }}
                                    className="flex-1 font-medium">{cat.name}</Link>
                                  {children.length > 0 && <ChevronRight size={13} className="text-gray-400 flex-shrink-0" />}
                                </div>
                              )
                            })}
                          </div>
                          {hoveredParent && getChildren(hoveredParent).length > 0 && (
                            <div className="w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 ml-1">
                              <p className="px-4 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 mb-1">
                                {categories.find(c => c.id === hoveredParent)?.name}
                              </p>
                              {getChildren(hoveredParent).map(sub => (
                                <Link key={sub.id} href={`/categories/${sub.slug}`}
                                  onClick={() => { setDropdownOpen(false); setHoveredParent(null) }}
                                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-600 hover:text-[#002440] hover:bg-gray-50 transition-colors">
                                  <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                                    {sub.image
                                      ? <img src={sub.image} alt={sub.name} className="w-full h-full object-cover" />
                                      : <div className="w-full h-full flex items-center justify-center text-gray-400 text-[10px] font-bold">{sub.name[0]}</div>}
                                  </div>
                                  <span className="font-medium">{sub.name}</span>
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                }
                if (link.name === 'Sale') {
                  if (!saleActive) return null
                  return <Link key={link.href} href={link.href} className="nav-link-sale">{link.name}</Link>
                }
                return <Link key={link.href} href={link.href} className="nav-link">{link.name}</Link>
              })}
            </nav>
          </div>
        </div>

        {/* Search */}
        {showSearch && (
          <div className="border-t border-[#002440]/10 px-4 py-2"
            style={{
              background: 'rgba(255,255,255,0.7)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
            }}>
            <div className="max-w-2xl mx-auto">
              <SearchBar fullPage placeholder="Search products..." />
            </div>
          </div>
        )}

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-[#002440]/10"
            style={{
              background: 'rgba(255,255,255,0.64)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}>

            {NAV_LINKS.map((link) => {
              if (link.name === 'Categories') {
                return (
                  <div key={link.href}>
                    <button onClick={() => { setMobileCategories(o => !o); setMobileAccountOpen(false) }}
                      className="w-full flex items-center justify-between px-4 py-3 text-[#002440] hover:bg-[#0D2440] hover:text-white font-medium text-sm border-b border-[#002440]/10 transition-colors">
                      <span>Categories</span>
                      <ChevronDown size={14} className={`transition-transform duration-200 ${mobileCategories ? 'rotate-180' : ''}`} />
                    </button>
                    {mobileCategories && (
                      <div className="bg-gray-50 border-b border-gray-100">
                        <Link href="/categories"
                          className="block px-6 py-2.5 text-sm font-bold text-[#002440] hover:bg-[#0D2440] hover:text-white transition-colors border-b border-gray-200"
                          onClick={() => setIsMenuOpen(false)}>
                          All Categories →
                        </Link>
                        {categories.map(cat => {
                          const children = getChildren(cat.id)
                          const isOpen   = mobileOpenParent === cat.id
                          return (
                            <div key={cat.id}>
                              <div className="flex items-center border-b border-gray-100">
                                <Link href={`/categories/${cat.slug}`}
                                  onClick={() => setIsMenuOpen(false)}
                                  className="flex items-center gap-3 flex-1 px-6 py-2.5 text-sm text-gray-700 hover:text-[#002440] transition-colors">
                                  <div className="w-6 h-6 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                                    {cat.image
                                      ? <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                                      : <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs font-bold">{cat.name[0]}</div>}
                                  </div>
                                  <span className="font-medium">{cat.name}</span>
                                </Link>
                                {children.length > 0 && (
                                  <button onClick={() => setMobileOpenParent(isOpen ? null : cat.id)}
                                    className="px-4 py-2.5 text-gray-400 hover:text-[#002440] transition-colors">
                                    <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                                  </button>
                                )}
                              </div>
                              {isOpen && children.length > 0 && (
                                <div className="bg-white border-b border-gray-100">
                                  {children.map(sub => (
                                    <Link key={sub.id} href={`/categories/${sub.slug}`}
                                      onClick={() => setIsMenuOpen(false)}
                                      className="flex items-center gap-3 pl-12 pr-6 py-2 text-sm text-gray-500 hover:text-white hover:bg-[#0D2440] transition-colors">
                                      <div className="w-5 h-5 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                                        {sub.image
                                          ? <img src={sub.image} alt={sub.name} className="w-full h-full object-cover" />
                                          : <div className="w-full h-full flex items-center justify-center text-gray-400 text-[10px] font-bold">{sub.name[0]}</div>}
                                      </div>
                                      <span>↳ {sub.name}</span>
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }
              if (link.name === 'Sale') {
                if (!saleActive) return null
                return (
                  <Link key={link.href} href={link.href}
                    className="block px-4 py-3 text-[#DC2626] hover:bg-[#DC2626] hover:text-white font-bold text-sm border-b border-[#002440]/10 transition-colors"
                    onClick={() => setIsMenuOpen(false)}>
                    {link.name}
                  </Link>
                )
              }
              return (
                <Link key={link.href} href={link.href}
                  className="block px-4 py-3 text-[#002440] hover:bg-[#0D2440] hover:text-white font-medium text-sm border-b border-[#002440]/10 transition-colors"
                  onClick={() => setIsMenuOpen(false)}>
                  {link.name}
                </Link>
              )
            })}

            {/* ── Account block — moved to bottom, accordion-style ── */}
            {isLoggedIn ? (
              <div>
                <button
                  onClick={() => { setMobileAccountOpen(o => !o); setMobileCategories(false) }}
                  className="w-full flex items-center justify-between px-4 py-3 text-[#002440] hover:bg-[#0D2440] hover:text-white font-medium text-sm border-b border-[#002440]/10 transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <User size={15} /> {userName || 'My Account'}
                  </span>
                  <ChevronDown size={14} className={`transition-transform duration-200 ${mobileAccountOpen ? 'rotate-180' : ''}`} />
                </button>

                {mobileAccountOpen && (
                  <div className="bg-gray-50 border-b border-gray-100">
                    {userName && (
                      <div className="px-6 py-2 text-xs text-gray-500 border-b border-gray-200">
                        Signed in as <span className="font-bold text-[#002440]">{userName}</span>
                      </div>
                    )}
                    <Link href="/profile"
                      onClick={() => { setIsMenuOpen(false); setMobileAccountOpen(false) }}
                      className="flex items-center gap-2.5 px-6 py-2.5 text-sm text-gray-700 hover:text-white hover:bg-[#0D2440] transition-colors border-b border-gray-100">
                      <User size={14} /> My Profile
                    </Link>
                    <Link href="/my-orders"
                      onClick={() => { setIsMenuOpen(false); setMobileAccountOpen(false) }}
                      className="flex items-center gap-2.5 px-6 py-2.5 text-sm text-gray-700 hover:text-white hover:bg-[#0D2440] transition-colors border-b border-gray-100">
                      <Package size={14} /> My Orders
                    </Link>
                    <Link href="/profile?tab=security"
                      onClick={() => { setIsMenuOpen(false); setMobileAccountOpen(false) }}
                      className="flex items-center gap-2.5 px-6 py-2.5 text-sm text-gray-700 hover:text-white hover:bg-[#0D2440] transition-colors border-b border-gray-100">
                      <KeyRound size={14} /> Change Email / Password
                    </Link>
                    <button
                      onClick={() => { handleLogout(); setIsMenuOpen(false) }}
                      className="w-full flex items-center gap-2.5 px-6 py-2.5 text-red-500 hover:bg-red-50 text-sm transition-colors"
                    >
                      <LogOut size={14} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-2.5 px-4 py-3 text-[#002440] hover:bg-[#0D2440] hover:text-white font-medium text-sm border-b border-[#002440]/10 transition-colors">
                <User size={15} /> Login / Sign Up
              </Link>
            )}
          </div>
        )}
      </header>

      {/* WhatsApp */}
      <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-[9999] flex items-center justify-center rounded-full shadow-lg transition-transform hover:scale-110 active:scale-95"
        style={{ backgroundColor: '#25D366', width: '52px', height: '52px' }} title="Chat on WhatsApp">
        <svg viewBox="0 0 24 24" fill="white" className="w-7 h-7">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>
    </>
  )
}