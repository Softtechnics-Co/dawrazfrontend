'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { getCart, updateCartItem, removeFromCart, clearCart, applyCoupon, getUserCoupons } from '@/lib/api'
import { Cart, CartItem } from '@/lib/types'
import {
  Trash2, Plus, Minus, ShoppingCart, Loader2, ArrowRight,
  CheckCircle, X, Tag, ChevronDown, ChevronUp, Ban, Truck,
} from 'lucide-react'

const DELIVERY = 300

interface AvailableCoupon {
  code:        string
  discount:    number
  type:        'percentage' | 'fixed'
  alreadyUsed: boolean
  expiresAt:   string
}

export default function CartPage() {
  const router = useRouter()
  const [cart, setCart]         = useState<Cart | null>(null)
  const [loading, setLoading]   = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  const [couponCode, setCouponCode]       = useState('')
  const [coupon, setCoupon]               = useState<any>(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponError, setCouponError]     = useState('')

  const [availableCoupons, setAvailableCoupons]    = useState<AvailableCoupon[]>([])
  const [couponsListOpen, setCouponsListOpen]       = useState(false)
  const [couponsListLoading, setCouponsListLoading] = useState(false)

  useEffect(() => {
    getCart().then(c => setCart(c as Cart)).finally(() => setLoading(false))
    loadAvailableCoupons()
  }, [])

  async function loadAvailableCoupons() {
    try {
      setCouponsListLoading(true)
      const res = await getUserCoupons()
      setAvailableCoupons(res.coupons)
    } catch {
      // silently fail
    } finally {
      setCouponsListLoading(false)
    }
  }

  function handleSelectCoupon(code: string) {
    setCouponCode(code)
    setCoupon(null)
    setCouponError('')
    setCouponsListOpen(false)
    applyCouponByCode(code)
  }

  async function applyCouponByCode(code: string) {
    if (!code.trim()) return
    try {
      setCouponLoading(true)
      setCouponError('')
      const subtotal = cart?.totalAmount || 0
      const res = await applyCoupon(code, subtotal)
      setCoupon(res)
      setCouponCode(code)
    } catch (e: any) {
      setCouponError(e.message || 'Invalid coupon')
      setCoupon(null)
      loadAvailableCoupons()
    } finally {
      setCouponLoading(false)
    }
  }

  async function handleApplyCoupon() {
    applyCouponByCode(couponCode)
  }

  async function handleQty(productId: string, qty: number) {
    if (qty < 1) return handleRemove(productId)
    try {
      setUpdating(productId)
      const res = await updateCartItem(productId, qty)
      setCart(res.cart)
      setCoupon(null)
    } finally { setUpdating(null) }
  }

  async function handleRemove(productId: string) {
    try {
      setUpdating(productId)
      const res = await removeFromCart(productId)
      setCart(res.cart)
      setCoupon(null)
    } finally { setUpdating(null) }
  }

  async function handleClear() {
    if (!confirm('Are you sure you want to clear the cart?')) return
    await clearCart()
    setCart(null)
    setCoupon(null)
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 size={32} className="animate-spin text-dawraz-gold" />
    </div>
  )

  const items      = cart?.items || []
  const total      = cart?.totalAmount ?? items.reduce((s: number, i: CartItem) => s + i.price * i.quantity, 0)
  const totalItems = items.reduce((s: number, i: CartItem) => s + i.quantity, 0)
  const discount   = coupon ? coupon.discount : 0
  const grandTotal = total - discount + DELIVERY

  if (items.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <ShoppingCart size={56} className="mx-auto mb-4 text-dawraz-gold/40" />
      <h1 className="text-2xl font-bold text-dawraz-black mb-2">Your cart is empty</h1>
      <p className="text-gray-500 mb-6">Add some products and enjoy shopping!</p>
      <Link href="/categories"
        className="inline-block bg-dawraz-gold hover:bg-yellow-600 text-white font-bold py-3 px-8 rounded-lg transition-colors">
        Start Shopping
      </Link>
    </div>
  )

  const usableCoupons = availableCoupons.filter(c => !c.alreadyUsed)
  const usedCoupons   = availableCoupons.filter(c =>  c.alreadyUsed)

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">

      {/* Header */}
      <div className="flex items-center justify-between mb-6 md:mb-10">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-dawraz-black">Shopping Cart</h1>
          <p className="text-gray-500 text-sm mt-1">{totalItems} item{totalItems !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={handleClear}
          className="text-sm text-red-500 hover:text-red-700 font-semibold transition-colors flex items-center gap-1">
          <Trash2 size={14} /> Clear Cart
        </button>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10 items-start">

        {/* LEFT: Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item: CartItem) => {
            const pid        = item.product._id
            const imgUrl     = item.product.images?.[0]?.url || ''
            const isUpdating = updating === pid
            return (
              <div key={pid}
                className="bg-white rounded-2xl border border-gray-100 p-3 md:p-4 flex gap-3 md:gap-4 items-center shadow-sm hover:shadow-md transition-shadow">

                <div className="relative w-16 h-16 md:w-20 md:h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
                  {imgUrl
                    ? <Image src={imgUrl} alt={item.product.name} fill className="object-cover" sizes="80px" />
                    : <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">No img</div>
                  }
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-dawraz-charcoal line-clamp-2 text-sm leading-snug">{item.product.name}</p>
                  <p className="text-dawraz-gold font-bold text-sm mt-1">₨{item.price.toLocaleString()}</p>
                  {(item.size || item.colour) && (
                    <div className="flex gap-1 mt-0.5 flex-wrap">
                      {item.size && (
                        <span className="text-[9px] text-dawraz-gold border border-dawraz-gold/30 px-1.5 py-0.5 rounded font-bold">
                          {typeof item.size === 'object' ? (item.size as { size: string; price: number }).size : item.size}
                        </span>
                      )}
                      {item.colour && (
                        <span className="text-[9px] text-gray-500 border border-gray-200 px-1.5 py-0.5 rounded">
                          {item.colour}
                        </span>
                      )}
                    </div>
                  )}
                  {item.product.stock <= 0 && (
                    <p className="text-red-500 text-xs mt-0.5 font-semibold">Out of Stock</p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button onClick={() => handleQty(pid, item.quantity - 1)} disabled={isUpdating}
                    className="w-7 h-7 md:w-8 md:h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors disabled:opacity-50">
                    <Minus size={12} />
                  </button>
                  <span className="w-6 text-center font-bold text-sm">
                    {isUpdating ? <Loader2 size={12} className="animate-spin mx-auto" /> : item.quantity}
                  </span>
                  <button onClick={() => handleQty(pid, item.quantity + 1)} disabled={isUpdating}
                    className="w-7 h-7 md:w-8 md:h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors disabled:opacity-50">
                    <Plus size={12} />
                  </button>
                </div>

                <p className="font-bold text-dawraz-charcoal text-sm w-20 md:w-24 text-right flex-shrink-0 hidden sm:block">
                  ₨{(item.price * item.quantity).toLocaleString()}
                </p>

                <button onClick={() => handleRemove(pid)} disabled={isUpdating}
                  className="p-1.5 md:p-2 hover:bg-red-50 rounded-lg text-red-400 hover:text-red-600 transition-colors flex-shrink-0">
                  <Trash2 size={15} />
                </button>
              </div>
            )
          })}
        </div>

        {/* RIGHT: Order Summary */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm lg:sticky lg:top-24 space-y-5">
          <h2 className="text-lg font-bold text-dawraz-black">Order Summary</h2>

          {/* Coupon Section */}
          <div className="border border-dashed border-dawraz-gold/40 rounded-xl p-4 bg-amber-50/40 space-y-3">
            <p className="text-sm font-bold text-dawraz-black flex items-center gap-1.5">
              <Tag size={14} className="text-dawraz-gold" /> Redeem Code
            </p>

            <div className="flex gap-2">
              <input
                value={couponCode}
                onChange={e => {
                  setCouponCode(e.target.value.toUpperCase())
                  setCoupon(null)
                  setCouponError('')
                }}
                onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                placeholder="Enter coupon code"
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-dawraz-gold uppercase font-mono bg-white min-w-0"
              />
              <button
                onClick={handleApplyCoupon}
                disabled={couponLoading || !couponCode.trim()}
                className="px-4 py-2 bg-dawraz-gold hover:bg-yellow-600 text-white text-sm font-bold rounded-lg transition-colors disabled:opacity-50 flex-shrink-0">
                {couponLoading ? <Loader2 size={14} className="animate-spin" /> : 'Apply'}
              </button>
            </div>

            {couponError && (
              <p className="text-xs text-red-500 font-medium">{couponError}</p>
            )}

            {coupon && (
              <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                <CheckCircle size={14} className="text-green-600 flex-shrink-0" />
                <span className="text-xs text-green-700 font-semibold flex-1">
                  {coupon.coupon.type === 'percentage'
                    ? `${coupon.coupon.discount}% off applied! (-₨${coupon.discount.toLocaleString()})`
                    : `₨${coupon.discount.toLocaleString()} off applied!`}
                </span>
                <button onClick={() => { setCoupon(null); setCouponCode('') }}
                  className="text-red-400 hover:text-red-600 flex-shrink-0">
                  <X size={12} />
                </button>
              </div>
            )}

            {availableCoupons.length > 0 && (
              <div>
                <button
                  onClick={() => setCouponsListOpen(p => !p)}
                  className="flex items-center gap-1.5 text-xs text-dawraz-gold font-semibold hover:text-yellow-600 transition-colors w-full">
                  {couponsListLoading
                    ? <Loader2 size={12} className="animate-spin" />
                    : <Tag size={12} />
                  }
                  <span className="flex-1 text-left">
                    {usableCoupons.length > 0
                      ? `${usableCoupons.length} coupon${usableCoupons.length > 1 ? 's' : ''} available`
                      : 'View coupons'}
                  </span>
                  {couponsListOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>

                {couponsListOpen && (
                  <div className="mt-2 space-y-2">
                    {usableCoupons.map(c => (
                      <button
                        key={c.code}
                        onClick={() => handleSelectCoupon(c.code)}
                        className="w-full flex items-center justify-between gap-2 bg-white border border-dawraz-gold/30 hover:border-dawraz-gold hover:bg-dawraz-gold/5 rounded-lg px-3 py-2 transition-all group">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono font-bold text-dawraz-gold text-xs tracking-wider bg-dawraz-gold/10 px-2 py-0.5 rounded">
                            {c.code}
                          </span>
                          <span className="text-[10px] text-gray-500 truncate">
                            {c.type === 'percentage' ? `${c.discount}% off` : `₨${c.discount} off`}
                          </span>
                        </div>
                        <span className="text-[10px] text-dawraz-gold font-semibold flex-shrink-0 group-hover:underline">
                          Apply →
                        </span>
                      </button>
                    ))}

                    {usedCoupons.length > 0 && (
                      <>
                        {usableCoupons.length > 0 && (
                          <p className="text-[10px] text-gray-400 font-semibold pt-1 px-1">Already used</p>
                        )}
                        {usedCoupons.map(c => (
                          <div key={c.code}
                            className="w-full flex items-center justify-between gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 opacity-60 cursor-not-allowed">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono font-bold text-gray-400 text-xs tracking-wider bg-gray-100 px-2 py-0.5 rounded line-through">
                                {c.code}
                              </span>
                              <span className="text-[10px] text-gray-400 truncate">
                                {c.type === 'percentage' ? `${c.discount}% off` : `₨${c.discount} off`}
                              </span>
                            </div>
                            <span className="text-[10px] text-red-400 font-bold flex items-center gap-0.5 flex-shrink-0">
                              <Ban size={10} /> Used
                            </span>
                          </div>
                        ))}
                      </>
                    )}

                    {usableCoupons.length === 0 && usedCoupons.length > 0 && (
                      <p className="text-[10px] text-gray-400 text-center py-1">
                        You've used all available coupons
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal ({totalItems} item{totalItems !== 1 ? 's' : ''})</span>
              <span className="font-medium">₨{total.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600 font-semibold">
                <span>Discount</span>
                <span>-₨{discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span className="flex items-center gap-1.5">
                <Truck size={13} className="text-gray-400" /> Delivery
              </span>
              <span className="font-semibold">₨{DELIVERY.toLocaleString()}</span>
            </div>
          </div>

          <div className="border-t border-gray-100" />

          <div className="flex justify-between items-center">
            <span className="font-bold text-base text-dawraz-black">Total</span>
            <span className="text-dawraz-gold text-2xl font-bold">₨{grandTotal.toLocaleString()}</span>
          </div>

          <button
            onClick={() => router.push(`/checkout${coupon ? `?coupon=${couponCode}&discount=${discount}` : ''}`)}
            className="w-full flex items-center justify-center gap-2 bg-dawraz-gold hover:bg-yellow-600 text-white font-bold py-3.5 rounded-xl transition-colors text-base">
            Checkout <ArrowRight size={18} />
          </button>

          <Link href="/categories"
            className="w-full flex items-center justify-center text-sm text-gray-400 hover:text-dawraz-gold transition-colors py-1">
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}