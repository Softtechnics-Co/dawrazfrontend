'use client'

import { useState, useEffect } from 'react'
import { trackOrder } from '@/lib/api'
import { generateCustomerReceiptHTML } from '@/lib/receipt'
import { Search, Package, MapPin, Phone, Loader2, FileText, Download, Star } from 'lucide-react'


const STATUS_STEPS = ['pending', 'confirmed', 'dispatched', 'delivered']
const STEP_INFO = [
  { icon: '🛒', label: 'Order Placed' },
  { icon: '✅', label: 'Confirmed' },
  { icon: '🚚', label: 'Dispatched' },
  { icon: '📦', label: 'Delivered' },
]
const STATUS_COLORS: Record<string, string> = {
  pending:    'bg-yellow-100 text-yellow-800',
  confirmed:  'bg-blue-100 text-blue-800',
  dispatched: 'bg-purple-100 text-purple-800',
  delivered:  'bg-green-100 text-green-800',
  cancelled:  'bg-red-100 text-red-800',
}
const STATUS_MESSAGES: Record<string, string> = {
  pending:    '⏳ Your order has been received — it will be confirmed soon.',
  confirmed:  '✅  Your order has been confirmed — it will be dispatched shortly.',
  dispatched: '🚚 Your order is on the way — it will be delivered soon.',
  delivered:  '🎉 Your order has been delivered successfully!',
}

// ── Feedback Popup — Delivered hone par auto khulta hai ──────────────────────
function FeedbackModal({
  order, onClose, onSubmitted,
}: {
  order: any
  onClose: () => void
  onSubmitted: () => void
}) {
  const [name,    setName]    = useState(order?.shippingAddress?.fullName || '')
  const [phone,   setPhone]   = useState(order?.shippingAddress?.phone || '')
  const [rating,  setRating]  = useState(0)
  const [hover,   setHover]   = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error,   setError]   = useState('')
  const [done,    setDone]    = useState(false)

  async function handleSubmit() {
    if (!name.trim())  { setError('Naam likhiye'); return }
    if (!phone.trim()) { setError('Phone number likhiye'); return }
    if (!rating)       { setError('Rating select karo'); return }
    try {
      setSubmitting(true); setError('')
      const { submitTestimonial } = await import('@/lib/api')
      await submitTestimonial({ name, phone, rating, comment, orderId: order._id })
      localStorage.setItem(`dawraz_testimonial_${order._id}`, '1')
      setDone(true)
      setTimeout(() => onSubmitted(), 1400)
    } catch (e: any) {
      setError(e.message || 'Feedback submit nahi ho saka')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        {done ? (
          <div className="text-center py-6">
            <div className="text-4xl mb-3">🎉</div>
            <p className="font-bold text-green-700">Thanks for your feedback!</p>
          </div>
        ) : (
          <>
            <div className="text-center mb-4">
              <div className="text-3xl mb-2">📦</div>
              <h2 className="text-lg font-bold text-dawraz-black">Order Delivered!</h2>
              <p className="text-sm text-gray-500 mt-1">Please share your experience with us</p>
            </div>

            <div className="space-y-3">
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-dawraz-gold" />
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone number"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-dawraz-gold" />

              <div className="flex justify-center gap-2 py-2">
                {[1,2,3,4,5].map(s => (
                  <button key={s} type="button"
                    onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(s)} className="transition-transform hover:scale-125">
                    <Star size={30} className={s <= (hover || rating) ? 'fill-dawraz-gold text-dawraz-gold' : 'text-gray-200'} />
                  </button>
                ))}
              </div>

              <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3}
                placeholder="Comment (optional)..."
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-dawraz-gold resize-none" />

              {error && <p className="text-red-500 text-xs">{error}</p>}

              <button onClick={handleSubmit} disabled={submitting}
                className="w-full bg-dawraz-gold hover:bg-yellow-600 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
                {submitting ? <><Loader2 size={16} className="animate-spin" /> Submitting...</> : 'Submit Feedback'}
              </button>
              <button onClick={onClose} className="w-full text-center text-xs text-gray-400 hover:text-gray-600 py-1">
                Skip for now
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function TrackOrderPage() {
  const [input,   setInput]   = useState('')
  const [order,   setOrder]   = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [downloading, setDownloading] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const num    = params.get('number')
    if (!num) return
    const full = num.toUpperCase().startsWith('DWZ-') ? num.toUpperCase() : 'DWZ-' + num.toUpperCase()
    setInput(full)
    setLoading(true)
    trackOrder(full)
      .then(res => setOrder((res as any).order))
      .catch(() => setError('Tracking number nahi mila'))
      .finally(() => setLoading(false))
  }, [])

  // ── Delivered ho gaya aur feedback abhi tak nahi diya → popup auto khulta hai ──
  useEffect(() => {
    if (!order || order.status !== 'delivered') return
    const already = localStorage.getItem(`dawraz_testimonial_${order._id}`)
    if (already) return
    const t = setTimeout(() => setShowFeedback(true), 700)
    return () => clearTimeout(t)
  }, [order])

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim()) return
    let trackNum = input.trim().toUpperCase()
    if (!trackNum.startsWith('DWZ-')) trackNum = 'DWZ-' + trackNum
    try {
      setLoading(true)
      setError('')
      setOrder(null)
      const res = await trackOrder(trackNum)
      setOrder((res as any).order)
    } catch {
      setError('Tracking number not found. Please check and try again.')
    } finally {
      setLoading(false)
    }
  }

  async function viewReceipt() {
    if (!order) return
    const html = await generateCustomerReceiptHTML(order)
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url  = URL.createObjectURL(blob)
    window.open(url, '_blank')
  }

  async function downloadReceipt() {
    if (!order) return
    setDownloading(true)
    try {
      const html     = await generateCustomerReceiptHTML(order)
      const blob     = new Blob([html], { type: 'text/html;charset=utf-8' })
      const url      = URL.createObjectURL(blob)
      const name     = (order.shippingAddress?.fullName || 'Customer').replace(/\s+/g, '-')
      const tracking = order.trackingNumber || order._id?.slice(-8).toUpperCase()
      const a        = document.createElement('a')
      a.href         = url
      a.download     = `${name}_${tracking}.html`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } finally {
      setDownloading(false)
    }
  }

  const stepIdx     = order ? STATUS_STEPS.indexOf(order.status) : -1
  const isCancelled = order?.status === 'cancelled'

  const itemsSubtotal  = order ? (order.items || []).reduce((s: number, i: any) => s + i.price * i.quantity, 0) : 0
  const deliveryCharge = order?.deliveryCharge ?? 0

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">

      {showFeedback && order && (
        <FeedbackModal
          order={order}
          onClose={() => setShowFeedback(false)}
          onSubmitted={() => setShowFeedback(false)}
        />
      )}

      {/* Hero */}
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-dawraz-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Package size={32} className="text-dawraz-gold" />
        </div>
        <h1 className="text-3xl font-bold text-dawraz-black mb-2">Order Track Karein</h1>
        <p className="text-gray-500 text-sm">Enter your tracking number to find out your order status.</p>
      </div>

      {/* Search Box */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3.5 top-3 text-gray-400" />
          <input
            value={input}
            onChange={e => setInput(e.target.value.toUpperCase())}
            placeholder="DWZ-XXXXXXXX"
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-dawraz-gold font-mono text-sm uppercase tracking-widest"
          />
        </div>
        <button type="submit" disabled={loading}
          className="bg-dawraz-gold hover:bg-yellow-500 disabled:opacity-60 text-white font-bold px-6 py-3 rounded-xl transition-colors">
          {loading ? <Loader2 size={18} className="animate-spin" /> : 'Track'}
        </button>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-6 text-center">
          {error}
        </div>
      )}

      {/* Result */}
      {order && (
        <div className="space-y-4">

          {/* Header card */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Order No.</p>
                <p className="font-mono font-bold text-dawraz-charcoal text-sm">
                  #{order._id?.slice(-8).toUpperCase()}
                </p>
                {order.trackingNumber && (
                  <p className="font-mono text-dawraz-gold font-bold text-base mt-1 tracking-widest">
                    {order.trackingNumber}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(order.createdAt).toLocaleDateString('en-PK', { day: '2-digit', month: 'long', year: 'numeric' })}
                </p>
              </div>
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full capitalize ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
                {order.status}
              </span>
            </div>
          </div>

          {/* Receipt row — view + download */}
          <div className="flex gap-2 justify-end">
            <button onClick={viewReceipt}
              className="flex items-center gap-1.5 bg-white border border-gray-300 text-gray-700 text-xs font-semibold px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
              <FileText size={13} /> View Receipt
            </button>
            <button onClick={downloadReceipt} disabled={downloading}
              className="flex items-center gap-1.5 bg-dawraz-gold hover:bg-yellow-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors disabled:opacity-60">
              {downloading ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
              Download
            </button>
          </div>

          {/* Progress Stepper */}
          {!isCancelled && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-sm font-bold text-gray-700 mb-6">Delivery Progress</h2>
              <div className="relative">
                <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-200 z-0" />
                <div
                  className="absolute top-5 left-5 h-0.5 bg-dawraz-gold z-0 transition-all duration-700"
                  style={{ width: stepIdx >= 0 ? `${(stepIdx / (STATUS_STEPS.length - 1)) * 100}%` : '0%' }}
                />
                <div className="relative flex justify-between">
                  {STEP_INFO.map((step, i) => {
                    const done    = i <= stepIdx
                    const current = false
                    return (
                      <div key={i} className="flex flex-col items-center gap-2 flex-1">
                        <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center z-10 text-lg
                          ${done
                            ? 'bg-dawraz-gold border-dawraz-gold text-white shadow-md'
                            : 'bg-white border-gray-200'}`}>
                          {done ? '✓' : step.icon}
                        </div>
                        <p className={`text-xs font-semibold text-center ${i <= stepIdx ? 'text-dawraz-gold' : 'text-gray-300'}`}>
                          {step.label}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>

              {STATUS_MESSAGES[order.status] && (
                <div className={`mt-6 p-3 rounded-lg text-center text-sm font-semibold
                  ${order.status === 'delivered'  ? 'bg-green-50 text-green-700' :
                    order.status === 'dispatched' ? 'bg-purple-50 text-purple-700' :
                    order.status === 'confirmed'  ? 'bg-blue-50 text-blue-700' :
                    'bg-yellow-50 text-yellow-700'}`}>
                  {STATUS_MESSAGES[order.status]}
                </div>
              )}
            </div>
          )}

          {isCancelled && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
              <p className="text-red-700 font-bold">❌ Yeh order cancel ho chuka hai</p>
            </div>
          )}

          {/* Delivery Address */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <p className="font-bold text-gray-700 text-sm mb-3 flex items-center gap-2">
              <MapPin size={14} className="text-dawraz-gold" /> Delivery Address
              {order.areaName && (
                <span className="text-[10px] font-bold px-2 py-0.5 bg-dawraz-gold/10 text-dawraz-gold rounded-full">
                  {order.areaName}
                </span>
              )}
            </p>
            <p className="text-sm font-semibold text-dawraz-charcoal">{order.shippingAddress?.fullName}</p>
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
              <Phone size={11} /> {order.shippingAddress?.phone}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {order.shippingAddress?.address}, {order.shippingAddress?.city}, Sindh
            </p>
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <p className="font-bold text-gray-700 text-sm mb-3 flex items-center gap-2">
              <Package size={14} className="text-dawraz-gold" /> Order Items
            </p>
            <div className="space-y-2">
              {order.items.map((item: any, i: number) => {
                const img    = item.image || item.product?.images?.[0]?.url || ''
                const colour = item.colour || item.color || ''
                return (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                    <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      {img
                        ? <img src={img} alt={item.name || item.productName} className="w-full h-full object-cover" />
                        : <div className="w-full h-full bg-gray-100" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-700 line-clamp-1">{item.name || item.productName}</p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="text-xs text-gray-400">x{item.quantity}</span>
                        {item.size && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-dawraz-gold/10 text-dawraz-gold rounded">
                            Size: {item.size}
                          </span>
                        )}
                        {colour && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 bg-dawraz-gold/10 text-dawraz-gold rounded">
                            Colour: {colour}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm font-bold text-dawraz-gold flex-shrink-0">
                      ₨{(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                )
              })}
            </div>

            <div className="mt-3 pt-2 border-t border-gray-100 space-y-1.5">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Items Subtotal</span>
                <span className="font-semibold">₨{itemsSubtotal.toLocaleString()}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>🏷️ Coupon{order.couponCode ? ` (${order.couponCode})` : ''}</span>
                  <span className="font-semibold">-₨{order.discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-gray-500">
                <span>📍 Delivery Area</span>
                <span className="font-semibold text-gray-700">{order.areaName || order.shippingAddress?.city || 'Karachi'}</span>
              </div>
              {/* ── NEW: delivery charge ka amount bhi seedha show ho raha hai ── */}
              <div className="flex justify-between text-sm text-gray-500">
                <span>🚚 Delivery Charges</span>
                <span className="font-semibold">₨{deliveryCharge.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-1.5 border-t border-gray-100">
                <span>Grand Total</span>
                <span className="text-dawraz-gold">₨{(order.totalAmount ?? (itemsSubtotal + deliveryCharge)).toLocaleString()}</span>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  )
}