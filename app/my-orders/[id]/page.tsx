'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { getOrderById, submitReview } from '@/lib/api'
import { generateCustomerReceiptHTML  } from '@/lib/receipt'
import { MapPin, Phone, Package, Star, Loader2, CheckCircle, ChevronLeft, Download, FileText } from 'lucide-react'


const STATUS_STEPS = ['pending', 'confirmed', 'dispatched', 'delivered']
const STEP_INFO = [
  { icon: '🛒', label: 'Order Placed',  desc: 'Your order has been received' },
  { icon: '✅', label: 'Confirmed',     desc: 'Approved by admin' },
  { icon: '🚚', label: 'Dispatched',    desc: 'Your order is on its way' },
  { icon: '📦', label: 'Delivered',     desc: 'Your order has been delivered' },
]
const STATUS_COLORS: Record<string, string> = {
  pending:   'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  dispatched: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function OrderDetailPage() {
  const params   = useParams()
  const router   = useRouter()
  const id       = params?.id as string

  const [order, setOrder]       = useState<any>(null)
  const [loading, setLoading]   = useState(true)
  const [downloading, setDownloading] = useState(false)

  const [rating, setRating]         = useState(0)
  const [hoverRating, setHover]     = useState(0)
  const [comment, setComment]       = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [reviewDone, setReviewDone] = useState(false)
  const [reviewError, setReviewError] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { router.push('/login'); return }
    if (!id) return
    getOrderById(id).then((o: any) => {
      setOrder(o)
      if (o?.review?.rating) setReviewDone(true)
    }).finally(() => setLoading(false))
  }, [id, router])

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

async function viewReceipt() {
  if (!order) return
  const html = await generateCustomerReceiptHTML(order)
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url  = URL.createObjectURL(blob)
  window.open(url, '_blank')
}

  async function handleReview() {
    if (!rating) return setReviewError('Please provide a rating')
    try {
      setSubmitting(true)
      setReviewError('')
      await submitReview(id, rating, comment)
      setReviewDone(true)
    } catch (e: any) {
      setReviewError(e.message || 'Review could not be submitted')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 size={32} className="animate-spin text-dawraz-gold" />
    </div>
  )

  if (!order) return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <p className="text-gray-500 text-lg">Order not found</p>
      <Link href="/my-orders" className="mt-4 inline-block text-dawraz-gold font-semibold">← Back to My Orders</Link>
    </div>
  )

  const o           = order as any
  const stepIdx     = STATUS_STEPS.indexOf(o.status)
  const isCancelled = o.status === 'cancelled'
  const isDelivered = o.status === 'delivered'

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">

      <Link href="/my-orders" className="flex items-center gap-1 text-sm text-gray-500 hover:text-dawraz-gold mb-6 transition-colors">
        <ChevronLeft size={16} /> My Orders
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dawraz-black">Order Detail</h1>
          <p className="text-gray-400 text-sm mt-0.5">#{o._id?.slice(-8).toUpperCase()}</p>
          {o.trackingNumber && (
            <p className="text-dawraz-gold font-mono font-bold text-sm mt-1">{o.trackingNumber}</p>
          )}
        </div>
        <span className={`text-xs font-bold px-3 py-1.5 rounded-full capitalize ${STATUS_COLORS[o.status]}`}>
          {o.status}
        </span>
      </div>

      {!isCancelled && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-5">
          <h2 className="text-sm font-bold text-gray-700 mb-5">Order Progress</h2>
          <div className="relative">
            <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-200 z-0" />
            <div
              className="absolute top-5 left-5 h-0.5 bg-dawraz-gold z-0 transition-all duration-700"
              style={{ width: stepIdx >= 0 ? `${(stepIdx / (STATUS_STEPS.length - 1)) * 100}%` : '0%' }}
            />
            <div className="relative flex justify-between">
              {STEP_INFO.map((step, i) => {
                const done    = i < stepIdx
                const current = i === stepIdx
                return (
                  <div key={i} className="flex flex-col items-center gap-2 flex-1">
                    <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center z-10 text-lg transition-all
                      ${done    ? 'bg-dawraz-gold border-dawraz-gold text-white shadow-md' :
                        current ? 'bg-white border-dawraz-gold shadow-md animate-pulse' :
                        'bg-white border-gray-200'}`}>
                      {done ? '✓' : step.icon}
                    </div>
                    <div className="text-center">
                      <p className={`text-xs font-bold ${i <= stepIdx ? 'text-dawraz-gold' : 'text-gray-300'}`}>
                        {step.label}
                      </p>
                      {current && (
                        <p className="text-[10px] text-gray-400 mt-0.5 max-w-[70px] text-center leading-tight">
                          {step.desc}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {isCancelled && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-5 text-center">
          <p className="text-red-700 font-bold">❌ This order has been cancelled</p>
        </div>
      )}

      {/* Receipt Download Card */}
      <div className="bg-gradient-to-r from-[#0d1b2a] to-[#1a2f45] rounded-xl p-5 mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-dawraz-gold/20 rounded-lg flex items-center justify-center">
            <FileText size={20} className="text-dawraz-gold" />
          </div>
          <div>
            <p className="text-white font-bold text-sm">Order Receipt</p>
            <p className="text-gray-400 text-xs mt-0.5">View or download your receipt</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={viewReceipt}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors border border-white/20"
          >
            <FileText size={13} />
            View
          </button>
          <button
            onClick={downloadReceipt}
            disabled={downloading}
            className="flex items-center gap-1.5 bg-dawraz-gold hover:bg-yellow-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors disabled:opacity-60"
          >
            {downloading
              ? <Loader2 size={13} className="animate-spin" />
              : <Download size={13} />
            }
            Download
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 mb-4">
        <h2 className="font-bold text-gray-700 text-sm mb-3 flex items-center gap-2">
          <MapPin size={15} className="text-dawraz-gold" /> Delivery Address
          {o.areaName && (
            <span className="text-[10px] font-bold px-2 py-0.5 bg-dawraz-gold/10 text-dawraz-gold rounded-full">
              {o.areaName}
            </span>
          )}
        </h2>
        <p className="text-sm font-semibold text-dawraz-charcoal">{o.shippingAddress?.fullName}</p>
        <p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><Phone size={12} />{o.shippingAddress?.phone}</p>
        <p className="text-sm text-gray-500 mt-1">{o.shippingAddress?.address}, {o.shippingAddress?.city}, Sindh</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 mb-4">
        <h2 className="font-bold text-gray-700 text-sm mb-3 flex items-center gap-2">
          <Package size={15} className="text-dawraz-gold" /> Order Items
        </h2>
        <div className="space-y-3">
          {o.items.map((item: any, i: number) => {
            const img     = item.image || item.product?.images?.[0]?.url || ''
            const colour  = item.colour || item.color || ''
            const variant = [item.size, colour].filter(Boolean).join(' / ')
            return (
              <div key={i} className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  {img
                    ? <Image src={img} alt={item.name || item.productName} fill className="object-cover" sizes="48px" />
                    : <div className="w-full h-full bg-gray-100" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-700 line-clamp-1">{item.name || item.productName}</p>
                  <p className="text-xs text-gray-400">
                    x{item.quantity} × ₨{item.price.toLocaleString()}
                    {variant && <span className="ml-1 text-gray-400">• {variant}</span>}
                  </p>
                </div>
                <p className="text-sm font-bold text-dawraz-gold">₨{(item.price * item.quantity).toLocaleString()}</p>
              </div>
            )
          })}
        </div>

        {/* ── Subtotal → Delivery Area → Delivery Charge (amount seedha) → Grand Total ── */}
      {(() => {
  const itemsSubtotal  = o.items.reduce((s: number, i: any) => s + i.price * i.quantity, 0)
  const discount       = o.discount || 0
  const deliveryCharge = o.deliveryCharge ?? 0
  return (
    <div className="border-t border-gray-100 mt-4 pt-3 space-y-2">
      <div className="flex justify-between text-sm text-gray-500">
        <span>Items Subtotal</span>
        <span className="font-semibold">₨{itemsSubtotal.toLocaleString()}</span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-sm text-green-600">
          <span>🏷️ Coupon{o.couponCode ? ` (${o.couponCode})` : ''}</span>
          <span className="font-semibold">-₨{discount.toLocaleString()}</span>
        </div>
      )}
      <div className="flex justify-between text-sm text-gray-500">
        <span>📍 Delivery Area</span>
        <span className="font-semibold text-gray-700">{o.areaName || o.shippingAddress?.city || 'Karachi'}</span>
      </div>
      <div className="flex justify-between text-sm text-gray-500">
        <span>🚚 Delivery Charges</span>
        <span className="font-semibold text-gray-700">₨{deliveryCharge.toLocaleString()}</span>
      </div>
      <div className="flex justify-between font-bold text-dawraz-charcoal pt-1 border-t border-gray-100">
        <span>Grand Total</span>
        <span className="text-dawraz-gold text-lg">₨{o.totalAmount?.toLocaleString()}</span>
      </div>
    </div>
  )
})()}
      </div>

      {isDelivered && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="font-bold text-gray-700 text-sm mb-4 flex items-center gap-2">
            <Star size={15} className="text-dawraz-gold" /> Share Your Experience
          </h2>

          {reviewDone || o.review?.rating ? (
            <div className="text-center py-4">
              <CheckCircle size={32} className="mx-auto mb-2 text-green-500" />
              <p className="font-bold text-green-700">Thank you! Your review has been saved ✓</p>
              <div className="flex justify-center gap-1 mt-2">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} size={18}
                    className={s <= (o.review?.rating || rating) ? 'fill-dawraz-gold text-dawraz-gold' : 'text-gray-200'} />
                ))}
              </div>
              {(o.review?.comment || comment) && (
                <p className="text-sm text-gray-500 mt-2 italic">"{o.review?.comment || comment}"</p>
              )}
            </div>
          ) : (
            <div>
              <p className="text-sm text-gray-600 mb-3">How was your experience with this order?</p>
              <div className="flex gap-2 mb-3">
                {[1,2,3,4,5].map(s => (
                  <button key={s}
                    onMouseEnter={() => setHover(s)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(s)}
                    className="transition-transform hover:scale-125">
                    <Star size={28}
                      className={s <= (hoverRating || rating) ? 'fill-dawraz-gold text-dawraz-gold' : 'text-gray-200'} />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-xs text-dawraz-gold font-semibold mb-3">
                  {['', 'Very Bad 😞', 'Bad 😕', 'Okay 😐', 'Good 😊', 'Excellent! 🌟'][rating]}
                </p>
              )}
              <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3}
                placeholder="Share your experience (optional)..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-dawraz-gold resize-none mb-3" />
              {reviewError && <p className="text-red-500 text-xs mb-2">{reviewError}</p>}
              <button onClick={handleReview} disabled={submitting || !rating}
                className="w-full bg-dawraz-gold hover:bg-yellow-600 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
                {submitting ? <><Loader2 size={16} className="animate-spin" /> Submitting...</> : '⭐ Submit Review'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}