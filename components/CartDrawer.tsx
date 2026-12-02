'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { X, Plus, Minus, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react'
import { getCart, updateCartItem, removeFromCart } from '../lib/api'
import { Cart, CartItem } from '../lib/types'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  open: boolean
  onClose: () => void
}

export default function CartDrawer({ open, onClose }: Props) {
  const router = useRouter()
  const [cart,     setCart]     = useState<Cart | null>(null)
  const [loading,  setLoading]  = useState(false)
  const [updating, setUpdating] = useState<string | null>(null)

  async function fetchCart() {
    try {
      setLoading(true)
      const c = await getCart()
      setCart(c as Cart)
    } catch {
      setCart(null)
    } finally {
      setLoading(false)
    }
  }

  // open prop change hone pe fetch karo
  useEffect(() => {
    if (open) fetchCart()
  }, [open])

  // cart-updated event pe bhi fetch karo (agar drawer already open ho)
  useEffect(() => {
    const handler = () => {
      if (open) fetchCart()
    }
    window.addEventListener('cart-updated', handler)
    return () => window.removeEventListener('cart-updated', handler)
  }, [open])

  async function handleQty(productId: string, qty: number) {
    if (qty < 1) return handleRemove(productId)
    try {
      setUpdating(productId)
      const res = await updateCartItem(productId, qty)
      setCart(res.cart)
      window.dispatchEvent(new CustomEvent('cart-updated'))
    } finally {
      setUpdating(null)
    }
  }

  async function handleRemove(productId: string) {
    try {
      setUpdating(productId)
      const res = await removeFromCart(productId)
      setCart(res.cart)
      window.dispatchEvent(new CustomEvent('cart-updated'))
    } finally {
      setUpdating(null)
    }
  }

  const items      = cart?.items || []
  const total      = cart?.totalAmount ?? items.reduce((s: number, i: CartItem) => s + i.price * i.quantity, 0)
  const totalItems = items.reduce((s: number, i: CartItem) => s + i.quantity, 0)

  // Crystal dark glass tokens
  const drawerGlass = {
    background:           'rgba(8,16,28,0.60)',
    backdropFilter:       'blur(48px)',
    WebkitBackdropFilter: 'blur(48px)',
  }
  const headerGlass = {
    background:           'rgba(255,255,255,0.06)',
    backdropFilter:       'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderBottom:         '1px solid rgba(255,255,255,0.10)',
  }
  const footerGlass = {
    background:           'rgba(255,255,255,0.05)',
    backdropFilter:       'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderTop:            '1px solid rgba(255,255,255,0.10)',
  }
  const itemBg = {
    background:   'rgba(255,255,255,0.07)',
    border:       '1px solid rgba(255,255,255,0.13)',
    borderRadius: '16px',
  }
  const qtyBg = {
    background:   'rgba(255,255,255,0.08)',
    border:       '1px solid rgba(255,255,255,0.16)',
    borderRadius: '10px',
  }
  const iconBtn = {
    background:   'rgba(255,255,255,0.08)',
    border:       '1px solid rgba(255,255,255,0.16)',
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9990]"
            style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 h-full w-full sm:w-[390px] z-[9991] flex flex-col"
            style={{
              ...drawerGlass,
              borderLeft: '1px solid rgba(255,255,255,0.12)',
              boxShadow:  '-16px 0 64px rgba(0,0,0,0.5)',
            }}
          >
            {/* ── Header ── */}
            <div className="flex items-center justify-between px-5 py-4" style={headerGlass}>
              <div className="flex items-center gap-2.5">
                <div className="w-0.5 h-5 rounded-full bg-white/60" />
                <ShoppingBag size={16} className="text-white/80" />
                <h2 className="font-black text-white/90 text-sm tracking-wide">Shopping Cart</h2>
                {totalItems > 0 && (
                  <span className="text-[10px] font-bold text-white px-2 py-0.5 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.25)' }}>
                    {totalItems}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center text-white/60 hover:text-white transition-colors"
                style={iconBtn}
                aria-label="Close cart"
              >
                <X size={15} />
              </button>
            </div>

            {/* ── Items ── */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {loading ? (
                <div className="flex items-center justify-center h-40">
                  <div className="w-7 h-7 border-2 rounded-full animate-spin"
                    style={{ borderColor: 'rgba(255,255,255,0.2)', borderTopColor: 'rgba(255,255,255,0.8)' }} />
                </div>

              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-52 gap-4 text-center">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.13)' }}>
                    <ShoppingBag size={28} className="text-white/25" />
                  </div>
                  <p className="text-white/40 text-sm font-medium">Your cart is empty</p>
                  <button
                    onClick={() => { onClose(); router.push('/categories') }}
                    className="text-white/60 hover:text-white text-sm font-bold transition-colors underline underline-offset-2"
                  >
                    Start Shopping →
                  </button>
                </div>

              ) : (
                items.map((item: CartItem) => {
                  const pid       = item.product._id
                  const imgUrl    = item.product.images?.[0]?.url || ''
                  const isUpd     = updating === pid
                  const sizeLabel = item.size
                    ? (typeof item.size === 'object' ? (item.size as any).size : item.size)
                    : null

                  return (
                    <motion.div
                      key={pid}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      transition={{ duration: 0.2 }}
                      className="flex gap-3 items-start p-3"
                      style={itemBg}
                    >
                      {/* image */}
                      <div className="relative w-[64px] h-[64px] flex-shrink-0 rounded-xl overflow-hidden"
                        style={{ border: '1px solid rgba(255,255,255,0.18)' }}>
                        {imgUrl
                          ? <Image src={imgUrl} alt={item.product.name} fill className="object-cover" sizes="64px" />
                          : <div className="w-full h-full bg-white/10" />
                        }
                      </div>

                      {/* info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white line-clamp-2 leading-snug mb-1">
                          {item.product.name}
                        </p>

                        {(sizeLabel || item.colour) && (
                          <div className="flex gap-1 flex-wrap mb-1.5">
                            {sizeLabel && (
                              <span className="text-[9px] font-bold text-white/70 px-1.5 py-0.5 rounded"
                                style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.18)' }}>
                                {sizeLabel}
                              </span>
                            )}
                            {item.colour && (
                              <span className="text-[9px] text-white/50 px-1.5 py-0.5 rounded"
                                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.13)' }}>
                                {item.colour}
                              </span>
                            )}
                          </div>
                        )}

                        <p className="text-white font-black text-xs mb-2">
                          Rs.{item.price.toLocaleString()}
                        </p>

                        {/* qty + remove + line total */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 px-1.5 py-1" style={qtyBg}>
                            <button
                              onClick={() => handleQty(pid, item.quantity - 1)}
                              disabled={isUpd}
                              className="w-5 h-5 flex items-center justify-center text-white/50 hover:text-white disabled:opacity-30 transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={10} />
                            </button>
                            <span className="w-5 text-center text-xs font-bold text-white">
                              {isUpd ? '·' : item.quantity}
                            </span>
                            <button
                              onClick={() => handleQty(pid, item.quantity + 1)}
                              disabled={isUpd}
                              className="w-5 h-5 flex items-center justify-center text-white/50 hover:text-white disabled:opacity-30 transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus size={10} />
                            </button>
                          </div>

                          <button
                            onClick={() => handleRemove(pid)}
                            disabled={isUpd}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-red-400 hover:text-red-300 transition-colors disabled:opacity-30"
                            style={{ background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.18)' }}
                            aria-label="Remove item"
                          >
                            <Trash2 size={12} />
                          </button>

                          <span className="ml-auto text-xs font-bold text-white">
                            Rs.{(item.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </div>

            {/* ── Footer ── */}
            {items.length > 0 && (
              <div className="px-4 py-4 space-y-3" style={footerGlass}>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-white/45">
                    <span>Subtotal ({totalItems} item{totalItems !== 1 ? 's' : ''})</span>
                    <span>Rs.{total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.10)' }}>
                    <span className="text-sm font-black text-white/80">Total</span>
                    <span className="text-lg font-black text-white">Rs.{total.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={() => { onClose(); router.push('/checkout') }}
                  className="w-full font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 text-white text-sm transition-all active:scale-95"
                  style={{
                    background: 'rgba(255,255,255,0.16)',
                    border:     '1px solid rgba(255,255,255,0.28)',
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.12)',
                  }}
                >
                  Checkout <ArrowRight size={16} />
                </button>

                <Link
                  href="/cart"
                  onClick={onClose}
                  className="w-full flex items-center justify-center text-xs text-white/35 hover:text-white/60 transition-colors py-1 font-medium"
                >
                  View full cart
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}