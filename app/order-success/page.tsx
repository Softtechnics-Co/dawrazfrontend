'use client'

import { Suspense, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, Copy, Search, Loader2, FileText, Download } from 'lucide-react'
import { getOrderById, trackOrder } from '@/lib/api'
import { generateCustomerReceiptHTML  } from '@/lib/receipt'


function OrderSuccessContent() {
  const searchParams    = useSearchParams()
  const id              = searchParams.get('id') || ''
  const trackingFromUrl = searchParams.get('tracking') || ''

  const [trackingNumber, setTrackingNumber] = useState(trackingFromUrl)
  const [order,          setOrder]          = useState<any>(null)
  const [copied,         setCopied]         = useState(false)
  const [loadingTrack,   setLoadingTrack]   = useState(false)
  const [receiptOpened,  setReceiptOpened]  = useState(false)
  const [downloading,    setDownloading]    = useState(false)
  const [downloaded,     setDownloaded]     = useState(false)

  useEffect(() => {
    if (id) {
      setLoadingTrack(true)
      getOrderById(id)
        .then((o: any) => {
          setOrder(o)
          if (o?.trackingNumber) setTrackingNumber(o.trackingNumber)
        })
        .finally(() => setLoadingTrack(false))
      return
    }
    if (trackingFromUrl) {
      setLoadingTrack(true)
      trackOrder(trackingFromUrl)
        .then((res: any) => {
          setOrder(res.order)
          if (res.order?.trackingNumber) setTrackingNumber(res.order.trackingNumber)
        })
        .catch(() => {})
        .finally(() => setLoadingTrack(false))
    }
  }, [id, trackingFromUrl])

  function copyTracking() {
    if (!trackingNumber) return
    navigator.clipboard.writeText(trackingNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function openReceipt() {
    if (!order) return
    const html = await generateCustomerReceiptHTML(order)
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url  = URL.createObjectURL(blob)
    window.open(url, '_blank')
    setReceiptOpened(true)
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
      a.download     = `${tracking}_${name}.html`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      setDownloaded(true)
      setTimeout(() => setDownloaded(false), 2500)
    } finally {
      setDownloading(false)
    }
  }

  const trackingForUrl = trackingNumber.replace('DWZ-', '')
  const deliveryArea   = order?.areaName || order?.shippingAddress?.city || 'Karachi'
  const deliveryCharge = order?.deliveryCharge ?? 0

  return (
    <div className="max-w-lg mx-auto px-4 py-16">

      {/* Success Icon */}
      <div className="text-center mb-8">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <CheckCircle size={56} className="text-green-500" />
        </div>
        <h1 className="text-3xl font-bold text-dawraz-black mb-2">Order Placed! 🎉</h1>
        <p className="text-gray-500 text-sm">
          Thank you! Your order has been received. Delivery will be done soon.
        </p>
      </div>

      {/* Tracking Number Card */}
      <div className="bg-dawraz-gold/10 border-2 border-dawraz-gold rounded-2xl p-6 mb-5 text-center">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
          Your Tracking Number
        </p>

        {loadingTrack ? (
          <div className="flex items-center justify-center gap-2 py-3">
            <Loader2 size={18} className="animate-spin text-dawraz-gold" />
            <span className="text-sm text-gray-500">Loading tracking number...</span>
          </div>
        ) : trackingNumber ? (
          <>
            <p className="text-2xl sm:text-3xl font-bold font-mono text-dawraz-gold tracking-widest mb-1">
              {trackingNumber}
            </p>
            <p className="text-xs text-gray-400 mb-4">Use this number to track your order</p>

            <div className="flex gap-2 justify-center flex-wrap">

              {/* Copy */}
              <button onClick={copyTracking}
                className="flex items-center gap-2 bg-dawraz-gold text-white font-bold px-4 py-2 rounded-xl text-sm transition-colors">
                <Copy size={14} />
                {copied ? '✓ Copied!' : 'Copy'}
              </button>

              {/* Track Order */}
              <Link href={`/track-order?number=${trackingForUrl}`}
                className="flex items-center gap-2 bg-white border-2 border-dawraz-gold text-dawraz-gold font-bold px-4 py-2 rounded-xl hover:bg-dawraz-gold/5 text-sm transition-colors">
                <Search size={14} />
                Track Order
              </Link>

              {/* Download Receipt */}
              {order && (
                <button onClick={downloadReceipt} disabled={downloading}
                  className="flex items-center gap-2 bg-white border-2 border-gray-300 text-gray-700 font-bold px-4 py-2 rounded-xl hover:bg-gray-50 disabled:opacity-60 text-sm transition-colors">
                  {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                  {downloaded ? '✓ Saved!' : downloading ? 'Saving...' : 'Download Receipt'}
                </button>
              )}

              {/* View Receipt */}
              {order && (
                <button onClick={openReceipt}
                  className="flex items-center gap-2 bg-white border-2 border-[#002440] text-[#002440] font-bold px-4 py-2 rounded-xl hover:bg-[#002440]/5 text-sm transition-colors">
                  <FileText size={14} />
                  {receiptOpened ? 'Receipt ✓' : 'View Receipt'}
                </button>
              )}
            </div>
          </>
        ) : (
          <p className="text-sm text-gray-400 py-2">Generating tracking number...</p>
        )}
      </div>

      {/* Order Info */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 mb-5 space-y-3 text-sm">
        <div className="flex justify-between items-center pb-3 border-b border-gray-100">
          <span className="text-gray-400 flex items-center gap-2">📦 Order ID</span>
          <span className="font-mono font-bold text-gray-700">
            #{id ? id.slice(-12).toUpperCase() : (order?._id?.slice(-12).toUpperCase() || '—')}
          </span>
        </div>
        {order?.discount > 0 && (
          <div className="flex justify-between items-center pb-3 border-b border-gray-100">
            <span className="text-gray-400 flex items-center gap-2">🏷️ Coupon ({order.couponCode})</span>
            <span className="font-bold text-green-600">-Rs.{order.discount.toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between items-center pb-3 border-b border-gray-100">
          <span className="text-gray-400 flex items-center gap-2">📍 Delivery Area</span>
          <span className="font-bold text-gray-700">{deliveryArea}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-400 flex items-center gap-2">🚚 Delivery Charges</span>
          <span className="font-bold text-gray-700">Rs.{deliveryCharge.toLocaleString()}</span>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/my-orders"
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-xl transition-colors text-center text-sm">
          My Orders
        </Link>
        <Link href="/categories"
          className="flex-1 bg-dawraz-gold hover:bg-yellow-600 text-white font-bold py-3 rounded-xl transition-colors text-center text-sm">
          Continue Shopping
        </Link>
      </div>
    </div>
  )
}
export default function OrderSuccessPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 size={32} className="animate-spin text-dawraz-gold" />
      </div>
    }>
      <OrderSuccessContent />
    </Suspense>
  )
}