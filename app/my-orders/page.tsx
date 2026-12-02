'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { getUserOrders } from '@/lib/api'
import { Package, Loader2, ChevronRight, Search, MapPin } from 'lucide-react'

const STATUS_STEPS = ['pending', 'confirmed', 'shipped', 'delivered']
const STATUS_LABELS: Record<string, string> = {
  pending:   '⏳ Pending',
  confirmed: '✅ Confirmed',
  shipped:   '🚚 Shipped',
  delivered: '📦 Delivered',
  cancelled: '❌ Cancelled',
}
const STATUS_COLORS: Record<string, string> = {
  pending:   'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped:   'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function MyOrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { router.push('/login'); return }
    getUserOrders().then(setOrders).finally(() => setLoading(false))
  }, [router])

  const filtered = filter ? orders.filter(o => o.status === filter) : orders

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 size={32} className="animate-spin text-dawraz-gold" />
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dawraz-black">My Orders</h1>
          <p className="text-gray-500 text-sm mt-1">Track your orders anytime, anywhere</p>
        </div>
        <Link href="/track-order"
          className="flex items-center gap-2 text-sm font-semibold text-dawraz-gold hover:text-yellow-600 border border-dawraz-gold/30 px-3 py-2 rounded-lg hover:bg-dawraz-gold/5 transition-colors">
          <Search size={15} /> Track by Number
        </Link>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${filter === s ? 'bg-dawraz-gold text-white border-dawraz-gold' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}>
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <Package size={48} className="mx-auto mb-4 text-gray-200" />
          <p className="text-gray-500"> your orders  has no items</p>
          <Link href="/categories" className="mt-4 inline-block bg-dawraz-gold text-white font-bold px-6 py-2 rounded-lg">
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(order => {
            const stepIdx = STATUS_STEPS.indexOf(order.status)
            const isCancelled = order.status === 'cancelled'
            const imgUrl = order.items[0]?.product?.images?.[0]?.url || ''

            return (
              <Link key={order._id} href={`/my-orders/${order._id}`}
                className="block bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5">
                
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-bold text-dawraz-charcoal text-sm">Order #{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                    {order.trackingNumber && (
                      <p className="text-xs text-dawraz-gold font-mono mt-1 font-semibold">{order.trackingNumber}</p>
                    )}
                    {/* ── NEW: Delivery area badge — agar order mein area save hai to yahan dikhega ── */}
                    {order.areaName && (
                      <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                        <MapPin size={10} className="text-dawraz-gold" /> {order.areaName}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status]}`}>
                      {STATUS_LABELS[order.status]}
                    </span>
                    <ChevronRight size={16} className="text-gray-400" />
                  </div>
                </div>

                {/* Progress bar — only for non-cancelled */}
                {!isCancelled && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-1">
                      {STATUS_STEPS.map((step, i) => (
                        <div key={step} className="flex flex-col items-center flex-1 relative">
                          {i < STATUS_STEPS.length - 1 && (
                            <div className={`absolute top-3 left-1/2 w-full h-0.5 z-0 ${i < stepIdx ? 'bg-dawraz-gold' : 'bg-gray-200'}`} />
                          )}
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center z-10 text-[10px] font-bold
                            ${i < stepIdx ? 'bg-dawraz-gold border-dawraz-gold text-white' :
                              i === stepIdx ? 'bg-white border-dawraz-gold text-dawraz-gold' :
                              'bg-white border-gray-200 text-gray-300'}`}>
                            {i < stepIdx ? '✓' : i + 1}
                          </div>
                          <p className={`text-[9px] mt-1 font-semibold capitalize text-center
                            ${i <= stepIdx ? 'text-dawraz-gold' : 'text-gray-300'}`}>
                            {step}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Items preview */}
                <div className="flex items-center gap-3">
                  {imgUrl && (
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      <Image src={imgUrl} alt="" fill className="object-cover" sizes="40px" />
                    </div>
                  )}
                  <p className="text-xs text-gray-500 flex-1">
                    {order.items.slice(0, 2).map((i: any) => i.name).join(', ')}
                    {order.items.length > 2 && ` +${order.items.length - 2} aur`}
                  </p>
                  <p className="font-bold text-dawraz-gold text-sm">₨{order.totalAmount.toLocaleString()}</p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}