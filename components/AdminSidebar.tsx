'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, useRef } from 'react'
import {
  X, LayoutDashboard, Layers, Package,
  ShoppingCart, Settings, Image as ImageIcon, Tag, FileEdit,
  AlertTriangle, ChevronRight, Edit2, Loader2, MessageSquare, MapPin, Sparkles,
} from 'lucide-react'
import { adminGetProducts, adminUpdateProduct } from '@/lib/api'

interface AdminSidebarProps {
  isOpen?:  boolean
  onClose?: () => void
  user?: { name?: string; email?: string } | null
}

interface LowStockProduct {
  _id:      string
  name:     string
  price:    number
  stock:    number
  isActive: boolean
  images?:  { url: string }[]
}

const DRAFT_KEY = 'dawraz_product_draft'
const LOW_STOCK_THRESHOLD = 5

/* ── Stock Alert Panel ── */
function StockAlertPanel({ onClose }: { onClose: () => void }) {
  const [products, setProducts] = useState<LowStockProduct[]>([])
  const [loading,  setLoading]  = useState(true)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function fetchLowStock() {
      try {
        const data = await adminGetProducts({ limit: 1000 })
        const all: LowStockProduct[] = (data.products || []) as any
        const low = all
          .filter(p => p.stock <= LOW_STOCK_THRESHOLD)
          .sort((a, b) => a.stock - b.stock)
        setProducts(low)
      } catch (err) {
        console.error('Stock alert fetch failed:', err)
        setProducts([])
      } finally {
        setLoading(false)
      }
    }
    fetchLowStock()
  }, [])

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const outOfStock = products.filter(p => p.stock === 0)
  const lowStock   = products.filter(p => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD)

  function handleStockUpdate(id: string, newStock: number) {
    setProducts(prev =>
      prev
        .map(p => p._id === id ? { ...p, stock: newStock } : p)
        .filter(p => p.stock <= LOW_STOCK_THRESHOLD)
    )
  }

  return (
    <>
      <div className="fixed inset-0 z-[60] bg-black/30" onClick={onClose} />
      <div
        ref={panelRef}
        className="fixed inset-y-0 left-0 right-0 md:left-64 md:right-auto z-[70] w-full md:w-80 bg-white border-l border-gray-200 flex flex-col shadow-2xl"
        style={{ animation: 'slideInLeft 0.2s ease' }}
      >
        <style>{`
          @keyframes slideInLeft {
            from { opacity: 0; transform: translateX(-12px); }
            to   { opacity: 1; transform: translateX(0); }
          }
        `}</style>

        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100 bg-red-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle size={16} className="text-red-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-800">Stock Alert</p>
              <p className="text-[11px] text-gray-500">
                {loading ? 'Loading...' : `${products.length} products need attention`}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-red-100 rounded-lg transition-colors">
            <X size={16} className="text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-gray-400">
              <Loader2 size={24} className="animate-spin" />
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400 px-4 text-center">
              <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mb-3">
                <Package size={24} className="text-green-400" />
              </div>
              <p className="text-xs font-semibold text-green-500 mt-1">All products are well stocked!</p>
            </div>
          ) : (
            <>
              {outOfStock.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-red-50 border-b border-red-100 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    <p className="text-[11px] font-bold text-red-600 uppercase tracking-wider">
                      Out of Stock ({outOfStock.length})
                    </p>
                  </div>
                  {outOfStock.map((p, i) => (
                    <StockProductRow
                      key={p._id}
                      product={p}
                      type="out"
                      onClose={onClose}
                      index={i + 1}
                      onStockUpdate={handleStockUpdate}
                    />
                  ))}
                </div>
              )}
              {lowStock.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-amber-50 border-b border-amber-100 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <p className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">
                      Low Stock — 1 to {LOW_STOCK_THRESHOLD} ({lowStock.length})
                    </p>
                  </div>
                  {lowStock.map((p, i) => (
                    <StockProductRow
                      key={p._id}
                      product={p}
                      type="low"
                      onClose={onClose}
                      index={outOfStock.length + i + 1}
                      onStockUpdate={handleStockUpdate}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="border-t border-gray-100 p-3">
          <Link
            href="/admin/products"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#002440] hover:bg-[#001828] text-white text-xs font-bold rounded-xl transition-colors"
          >
            <Package size={13} /> Sare Products Dekho
            <ChevronRight size={13} />
          </Link>
        </div>
      </div>
    </>
  )
}

/* ── Stock Product Row with inline edit ── */
function StockProductRow({
  product, type, onClose, index, onStockUpdate,
}: {
  product:        LowStockProduct
  type:           'out' | 'low'
  onClose:        () => void
  index:          number
  onStockUpdate:  (id: string, newStock: number) => void
}) {
  const imgUrl = product.images?.[0]?.url
  const [editing, setEditing] = useState(false)
  const [stock,   setStock]   = useState(String(product.stock))
  const [saving,  setSaving]  = useState(false)
  const [saved,   setSaved]   = useState(false)

  async function handleSave() {
    const val = parseInt(stock)
    if (isNaN(val) || val < 0) return
    try {
      setSaving(true)
      await adminUpdateProduct(product._id, { stock: val })
      onStockUpdate(product._id, val)
      setEditing(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error('Stock update failed:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors group">

      {/* Index */}
      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
        type === 'out' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
      }`}>
        {index}
      </div>

      {/* Image */}
      <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200">
        {imgUrl
          ? <img src={imgUrl} alt={product.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center text-gray-300 text-[9px]">No img</div>
        }
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-gray-800 truncate">{product.name}</p>

        {editing ? (
          <div className="flex items-center gap-1.5 mt-1">
            <input
              type="number"
              min={0}
              value={stock}
              onChange={e => setStock(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') { setEditing(false); setStock(String(product.stock)) } }}
              autoFocus
              className="w-16 text-xs font-bold px-2 py-0.5 border border-[#002440] rounded-lg focus:outline-none text-[#002440]"
            />
            <button
              onClick={handleSave}
              disabled={saving}
              className="text-[10px] font-bold px-2 py-0.5 bg-[#002440] text-white rounded-lg disabled:opacity-50 flex items-center gap-1"
            >
              {saving ? <Loader2 size={10} className="animate-spin" /> : 'Save'}
            </button>
            <button
              onClick={() => { setEditing(false); setStock(String(product.stock)) }}
              className="text-[10px] font-bold px-2 py-0.5 bg-gray-100 text-gray-500 rounded-lg"
            >
              ✕
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[11px] font-bold text-[#002440]">₨{product.price.toLocaleString()}</span>
            <button
              onClick={() => { setEditing(true); setSaved(false) }}
              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1 transition-colors ${
                saved
                  ? 'bg-green-100 text-green-600'
                  : type === 'out'
                    ? 'bg-red-100 text-red-600 hover:bg-red-200'
                    : 'bg-amber-100 text-amber-600 hover:bg-amber-200'
              }`}
            >
              {saved ? `✓ Stock: ${stock}` : type === 'out' ? 'Stock: 0' : `Stock: ${product.stock}`}
              {!saved && <Edit2 size={8} />}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ── Main Sidebar ── */
export default function AdminSidebar({ isOpen = true, onClose, user }: AdminSidebarProps) {
  const pathname = usePathname()
  const [draftName,      setDraftName]      = useState<string | null>(null)
  const [showStockAlert, setShowStockAlert] = useState(false)
  const [lowStockCount,  setLowStockCount]  = useState<number | null>(null)

  useEffect(() => {
    function checkDraft() {
      try {
        const saved = localStorage.getItem(DRAFT_KEY)
        if (saved) {
          const d = JSON.parse(saved)
          setDraftName(d?.form?.name || null)
        } else {
          setDraftName(null)
        }
      } catch { setDraftName(null) }
    }
    checkDraft()
    window.addEventListener('focus', checkDraft)
    return () => window.removeEventListener('focus', checkDraft)
  }, [pathname])

  useEffect(() => {
    async function fetchCount() {
      try {
        const data = await adminGetProducts({ limit: 1000 })
        const all: LowStockProduct[] = (data.products || []) as any
        setLowStockCount(all.filter(p => p.stock <= LOW_STOCK_THRESHOLD).length)
      } catch (err) {
        console.error('Low stock count fetch failed:', err)
        setLowStockCount(null)
      }
    }
    fetchCount()
  }, [pathname])

  const navItems = [
    { name: 'Dashboard',    href: '/admin',             icon: LayoutDashboard, draft: false },
    { name: 'Slider',       href: '/admin/slider',       icon: ImageIcon,       draft: false },
    { name: 'Categories',   href: '/admin/categories',   icon: Layers,          draft: false },
    { name: 'Products',     href: '/admin/products',     icon: Package,         draft: false },
    ...(draftName ? [{
      name: draftName,
      href: '/admin/products/new',
      icon: FileEdit,
      draft: true,
    }] : []),
    { name: 'Orders',       href: '/admin/orders',       icon: ShoppingCart,    draft: false },
    { name: 'Delivery Areas', href: '/admin/areas',      icon: MapPin,          draft: false }, 
    { name: 'Sale Products', href: '/admin/sale-products', icon: Tag,           draft: false },
    { name: 'Popular Products', href: '/admin/popular-products', icon: Sparkles, draft: false },
    { name: 'Coupons',      href: '/admin/coupons',       icon: Tag,             draft: false },
    { name: 'Testimonials', href: '/admin/testimonials', icon: MessageSquare,   draft: false },
    { name: 'Settings',     href: '/admin/settings',     icon: Settings,        draft: false },
  ]

  const handleNavClick = () => { if (onClose) onClose() }

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-white/50 md:hidden z-40" onClick={handleNavClick} />
      )}

      <aside className={`fixed md:static inset-y-0 left-0 w-64 bg-white border-r
                    border-gray-200 transition-transform duration-300 z-50
                    ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="h-full flex flex-col">

          <div className="border-b border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-dawraz-black" style={{ letterSpacing: '0.05em' }}>ADMIN</h2>
                <p className="text-xs text-dawraz-gold font-semibold">Panel</p>
              </div>
              {onClose && (
                <button onClick={handleNavClick} className="md:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <X size={20} className="text-dawraz-charcoal" />
                </button>
              )}
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive =
                  item.href === '/admin'
                    ? pathname === '/admin'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`)

                if (item.draft) {
                  return (
                    <li key="draft">
                      <Link
                        href={item.href}
                        onClick={handleNavClick}
                        className="flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-colors
                                   bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 ml-2"
                      >
                        <Icon size={16} className="flex-shrink-0 text-amber-500" />
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] font-bold text-amber-600 leading-none mb-0.5">Draft</p>
                          <p className="text-xs font-semibold truncate">{item.name}</p>
                        </div>
                        <span className="text-[10px] text-amber-400 font-bold flex-shrink-0">Resume →</span>
                      </Link>
                    </li>
                  )
                }

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={handleNavClick}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors
                                  ${isActive ? 'bg-dawraz-gold text-white' : 'text-dawraz-charcoal hover:bg-gray-100'}`}
                    >
                      <Icon size={20} />
                      {item.name}
                    </Link>
                  </li>
                )
              })}

              <li className="pt-2 mt-2 border-t border-gray-100">
                <button
                  onClick={() => setShowStockAlert(true)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all
                    ${lowStockCount && lowStockCount > 0
                      ? 'bg-red-50 hover:bg-red-100 text-red-600 border border-red-200'
                      : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
                    }`}
                >
                  <AlertTriangle size={20} className="flex-shrink-0" />
                  <span className="flex-1 text-left text-sm">Stock Alert</span>
                  {lowStockCount !== null && lowStockCount > 0 && (
                    <span className="flex-shrink-0 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[20px] text-center">
                      {lowStockCount}
                    </span>
                  )}
                  {lowStockCount === 0 && (
                    <span className="flex-shrink-0 bg-green-100 text-green-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      OK
                    </span>
                  )}
                </button>
              </li>
            </ul>
          </nav>

          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-dawraz-gold to-dawraz-gold-dark flex items-center justify-center text-white font-bold text-sm">
                {user?.name ? user.name.charAt(0).toUpperCase() : ''}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-dawraz-charcoal truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {showStockAlert && (
        <StockAlertPanel onClose={() => setShowStockAlert(false)} />
      )}
    </>
  )
}