'use client'

import { useState, useEffect } from 'react'
import { adminGetOrders, adminUpdateOrderStatus, adminDeleteOrder } from '@/lib/api'
import { generateOrderSlipsHTML } from '@/lib/receipt'
import { Eye, Trash2, Loader2, RefreshCw, Search, MapPin, Phone, Package, X, Printer } from 'lucide-react'


type Status = 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled'

const STATUS_STEPS  = ['pending', 'confirmed', 'dispatched', 'delivered']
const STEP_LABELS   = ['Pending', 'Confirmed', 'Dispatched', 'Delivered']
const STEP_ICONS    = ['🛒', '✅', '🚚', '📦']

const STATUS_COLORS: Record<string, string> = {
  pending:    'bg-yellow-100 text-yellow-800 border-yellow-300',
  confirmed:  'bg-blue-100   text-blue-800   border-blue-300',
  dispatched: 'bg-purple-100 text-purple-800 border-purple-300',
  delivered:  'bg-green-100  text-green-800  border-green-300',
  cancelled:  'bg-red-100    text-red-800    border-red-300',
}

async function printOrders(orders: any[]) {
  if (!orders.length) return
  const html = await generateOrderSlipsHTML(orders)
  const win  = window.open('', '_blank', 'width=480,height=720')
  if (win) {
    win.document.write(html)
    win.document.close()
    win.onload = () => win.print()
  }
}
async function printOrder(order: any) { await printOrders([order]) }

export default function AdminOrdersPage() {
  const [orders,        setOrders]      = useState<any[]>([])
  const [loading,       setLoading]     = useState(true)
  const [selectedOrder, setSelected]    = useState<any>(null)
  const [statusFilter,  setFilter]      = useState('')
  const [searchQuery,   setSearch]      = useState('')
  const [updatingId,    setUpdatingId]  = useState<string | null>(null)
  const [error,         setError]       = useState('')
  const [selectedIds,   setSelectedIds] = useState<Set<string>>(new Set())

  async function load() {
    try {
      setLoading(true)
      const res = await adminGetOrders({ status: statusFilter, limit: 100 })
      setOrders(res.orders as any)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [statusFilter])

  async function handleStatus(orderId: string, newStatus: string) {
    try {
      setUpdatingId(orderId)
      await adminUpdateOrderStatus(orderId, newStatus)
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o))
      if (selectedOrder?._id === orderId) setSelected((p: any) => p ? { ...p, status: newStatus } : null)
    } catch (e: any) { setError(e.message) }
    finally { setUpdatingId(null) }
  }

  async function handleDelete(orderId: string) {
    if (!confirm('Is order ko delete karna chahte ho?')) return
    try {
      setUpdatingId(orderId)
      await adminDeleteOrder(orderId)
      setOrders(prev => prev.filter(o => o._id !== orderId))
      if (selectedOrder?._id === orderId) setSelected(null)
      setSelectedIds(prev => { const n = new Set(prev); n.delete(orderId); return n })
    } catch (e: any) { setError(e.message) }
    finally { setUpdatingId(null) }
  }

  const filtered = orders.filter(o => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      o.user?.name?.toLowerCase().includes(q) ||
      o.shippingAddress?.fullName?.toLowerCase().includes(q) ||
      o.shippingAddress?.phone?.includes(q) ||
      o.trackingNumber?.toLowerCase().includes(q) ||
      o._id.toLowerCase().includes(q)
    )
  })

  const counts: Record<string, number> = {}
  orders.forEach(o => { counts[o.status] = (counts[o.status] || 0) + 1 })

  function toggleSelect(id: string) {
    setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })
  }
  function toggleSelectAll() {
    const allSel = filtered.every(o => selectedIds.has(o._id))
    setSelectedIds(prev => {
      const n = new Set(prev)
      filtered.forEach(o => allSel ? n.delete(o._id) : n.add(o._id))
      return n
    })
  }
  function handlePrintSelected() {
    const toPrint = filtered.filter(o => selectedIds.has(o._id))
    if (toPrint.length) printOrders(toPrint)
  }

  const allSelected = filtered.length > 0 && filtered.every(o => selectedIds.has(o._id))

  return (
    <div className="p-4 md:p-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-500 text-sm mt-0.5">Customer orders manage karo</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handlePrintSelected} disabled={selectedIds.size === 0}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold transition-colors text-[#002440]">
            <Printer size={15} /> Print Selected{selectedIds.size > 0 ? ` (${selectedIds.size})` : ''}
          </button>
          <button onClick={load}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm font-semibold transition-colors">
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {error && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
        {['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(statusFilter === s ? '' : s)}
            className={`p-3 rounded-xl border text-center transition-all hover:shadow-sm ${statusFilter === s ? STATUS_COLORS[s] : 'bg-white border-gray-200'}`}>
            <p className="text-xl font-bold">{counts[s] || 0}</p>
            <p className="text-xs font-semibold capitalize mt-0.5">{s}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search size={15} className="absolute left-3.5 top-3 text-gray-400" />
        <input value={searchQuery} onChange={e => setSearch(e.target.value)}
          placeholder="Name, phone, tracking number se search karo..."
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#002440]" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center text-gray-400">
            <Loader2 size={26} className="animate-spin mr-3" /> Loading...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <Package size={40} className="mx-auto mb-3 opacity-20" /> Koi order nahi mila
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-3 py-3 text-left">
                    <input type="checkbox" checked={allSelected} onChange={toggleSelectAll}
                      className="w-4 h-4 rounded border-gray-300 accent-[#002440] cursor-pointer" />
                  </th>
                  {['Sr.No', 'Order / Tracking', 'Customer', 'City', 'Amount', 'Items', 'Status', 'Date', 'Actions'].map(h => (
                    <th key={h} className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((order, idx) => (
                  <tr key={order._id} className={`hover:bg-gray-50 transition-colors ${selectedIds.has(order._id) ? 'bg-blue-50/40' : ''}`}>
                    <td className="px-3 py-3">
                      <input type="checkbox" checked={selectedIds.has(order._id)} onChange={() => toggleSelect(order._id)}
                        className="w-4 h-4 rounded border-gray-300 accent-[#002440] cursor-pointer" />
                    </td>
                    <td className="px-3 py-3 text-sm text-gray-500 font-semibold">{idx + 1}</td>
                    <td className="px-3 py-3">
                      <p className="font-mono text-xs text-gray-400">#{order._id.slice(-6).toUpperCase()}</p>
                      {order.trackingNumber && (
                        <p className="text-xs text-[#002440] font-mono font-bold mt-0.5">{order.trackingNumber}</p>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-semibold text-sm whitespace-nowrap">{order.shippingAddress?.fullName || order.user?.name}</p>
                      <p className="text-xs text-gray-400">{order.shippingAddress?.phone}</p>
                    </td>
                    <td className="px-3 py-3 text-sm text-gray-600 whitespace-nowrap">
                      {order.areaName || order.shippingAddress?.city}
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-bold text-[#002440] text-sm">Rs.{(order.totalAmount || 0).toLocaleString()}</p>
                      {order.discount > 0 && (
                        <p className="text-[10px] text-green-600 mt-0.5">🏷️ -Rs.{order.discount.toLocaleString()}</p>
                      )}
                      {/* ── FIX: hardcoded Rs.300 hata kar real delivery charge ── */}
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        🚚 Rs.{order.deliveryCharge.toLocaleString()}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex -space-x-1.5">
                        {(order.items || []).slice(0, 3).map((item: any, i: number) => {
                          const imgUrl = item.image || item.product?.images?.[0]?.url
                          const sku    = item.sku || ''
                          return (
                            <div key={i}
                              className="w-8 h-8 rounded-md border-2 border-white bg-gray-100 overflow-hidden flex-shrink-0 shadow-sm"
                              title={[item.name || item.productName, item.size ? `Size: ${item.size}` : '', item.color || item.colour ? `Colour: ${item.color || item.colour}` : '', sku ? `SKU: ${sku}` : ''].filter(Boolean).join(' · ')}>
                              {imgUrl
                                ? <img src={imgUrl} alt={item.name || item.productName} className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center"><Package size={10} className="text-gray-300" /></div>
                              }
                            </div>
                          )
                        })}
                        {(order.items || []).length > 3 && (
                          <div className="w-8 h-8 rounded-md border-2 border-white bg-gray-200 flex items-center justify-center text-[9px] font-bold text-gray-500 shadow-sm flex-shrink-0">
                            +{order.items.length - 3}
                          </div>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-400 mt-1">
                        {(order.items || []).length} item{(order.items || []).length !== 1 ? 's' : ''}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      {updatingId === order._id
                        ? <Loader2 size={15} className="animate-spin text-[#002440]" />
                        : (
                          <select value={order.status} onChange={e => handleStatus(order._id, e.target.value)}
                            className={`text-xs font-bold px-2 py-1 rounded-lg border cursor-pointer focus:outline-none ${STATUS_COLORS[order.status]}`}>
                            {['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'].map(s => (
                              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                            ))}
                          </select>
                        )
                      }
                    </td>
                    <td className="px-3 py-3 text-xs text-gray-400 whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleDateString('en-PK', { day: '2-digit', month: 'short' })}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setSelected(order)} title="View"
                          className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-500 transition-colors">
                          <Eye size={15} />
                        </button>
                        <button onClick={() => printOrder(order)} title="Print"
                          className="p-1.5 hover:bg-green-50 rounded-lg text-green-600 transition-colors">
                          <Printer size={15} />
                        </button>
                        <button onClick={() => handleDelete(order._id)} title="Delete"
                          className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Order Detail Modal ── */}
      {selectedOrder && (() => {
        const itemsSubtotal = (selectedOrder.items || []).reduce((s: number, i: any) => s + i.price * i.quantity, 0)
        // ── FIX: hardcoded 300 hata kar order ka real delivery charge use ho raha hai ──
        const delivery = selectedOrder.deliveryCharge
        const discount = selectedOrder.discount || 0
        const stepIdx  = STATUS_STEPS.indexOf(selectedOrder.status)

        return (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-3 z-50"
            onClick={() => setSelected(null)}>
            <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl max-h-[92vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}>

              {/* Modal Header */}
              <div className="p-5 border-b border-gray-100 bg-[#002440] rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-xl overflow-hidden flex items-center justify-center">
                      <img src="/logo.png" alt="Dawra'z" className="w-full h-full object-contain" />
                    </div>
                    <div>
                      <p className="text-white font-black text-sm tracking-widest">DAWRA'Z</p>
                      <p className="text-white/60 text-[9px] tracking-wider">COLLECTION</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => printOrder(selectedOrder)}
                      className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors">
                      <Printer size={13} /> Print
                    </button>
                    <button onClick={() => handleDelete(selectedOrder._id)}
                      className="p-1.5 hover:bg-white/15 rounded-lg text-white/70 transition-colors">
                      <Trash2 size={15} />
                    </button>
                    <button onClick={() => setSelected(null)}
                      className="p-1.5 hover:bg-white/15 rounded-lg text-white/70 transition-colors">
                      <X size={16} />
                    </button>
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-white font-bold text-base">
                    Order #{selectedOrder._id.slice(-8).toUpperCase()}
                  </p>
                  {selectedOrder.trackingNumber && (
                    <p className="text-[#c9a84c] font-mono font-bold text-sm mt-0.5">
                      {selectedOrder.trackingNumber}
                    </p>
                  )}
                  <p className="text-white/50 text-xs mt-0.5">
                    {new Date(selectedOrder.createdAt).toLocaleDateString('en-PK', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>

              <div className="p-5 space-y-5">

                {/* ── Progress Stepper — FIXED: i <= stepIdx so delivered bhi tick hoga ── */}
                {selectedOrder.status !== 'cancelled' && (
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-wider">Order Progress</p>
                    <div className="relative">
                      <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-200 z-0" />
                      <div className="absolute top-5 left-5 h-0.5 bg-[#002440] z-0 transition-all duration-700"
                        style={{ width: stepIdx >= 0 ? `${(stepIdx / (STATUS_STEPS.length - 1)) * 100}%` : '0%' }} />
                      <div className="relative flex justify-between">
                        {STEP_LABELS.map((label, i) => {
                          const done = i <= stepIdx  // ✅ FIX: <= so current step bhi filled hoga
                          return (
                            <div key={i} className="flex flex-col items-center gap-1.5 flex-1">
                              <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center z-10 text-base shadow-sm
                                ${done
                                  ? 'bg-[#002440] border-[#002440] text-white'
                                  : 'bg-white border-gray-200'}`}>
                                {done ? '✓' : STEP_ICONS[i]}
                              </div>
                              <p className={`text-[9px] font-semibold text-center leading-tight
                                ${i <= stepIdx ? 'text-[#002440]' : 'text-gray-300'}`}>
                                {label}
                              </p>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {selectedOrder.status === 'cancelled' && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                    <p className="text-red-700 font-bold">❌ Yeh order cancel ho chuka hai</p>
                  </div>
                )}

                {/* Customer Info */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">Customer Details</p>
                  <p className="text-sm font-bold text-gray-800">{selectedOrder.shippingAddress?.fullName}</p>
                  <p className="text-sm text-gray-500 flex items-center gap-1.5">
                    <Phone size={12} className="text-[#002440]" />
                    {selectedOrder.shippingAddress?.phone}
                  </p>
                  {selectedOrder.shippingAddress?.alternatePhone && (
                    <p className="text-sm text-gray-500 flex items-center gap-1.5">
                      <Phone size={12} className="text-gray-400" />
                      {selectedOrder.shippingAddress.alternatePhone}
                      <span className="text-[10px] text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded font-semibold">Alt</span>
                    </p>
                  )}
                  <p className="text-sm text-gray-500 flex items-start gap-1.5">
                    <MapPin size={12} className="mt-0.5 flex-shrink-0 text-[#002440]" />
                    {selectedOrder.shippingAddress?.address}, {selectedOrder.shippingAddress?.city}, Sindh
                    {selectedOrder.areaName && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[#002440]/5 text-[#002440] rounded ml-1">
                        {selectedOrder.areaName}
                      </span>
                    )}
                  </p>
                </div>

                {/* Order Items */}
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wider">Order Items</p>
                  <div className="space-y-3">
                    {selectedOrder.items.map((item: any, i: number) => {
                      const imgUrl = item.image || item.product?.images?.[0]?.url
                      const colour = item.color || item.colour || ''
                      const sku    = item.sku || item.product?.sku || ''
                      return (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-14 h-14 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-100">
                            {imgUrl
                              ? <img src={imgUrl} alt={item.name || item.productName} className="w-full h-full object-cover" />
                              : <div className="w-full h-full flex items-center justify-center text-gray-300"><Package size={18} /></div>
                            }
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-800 leading-tight">{item.name || item.productName}</p>
                            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                              <span className="text-xs text-gray-400">x{item.quantity} × Rs.{item.price.toLocaleString()}</span>
                              {item.size && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[#002440]/5 text-[#002440] rounded">Size: {item.size}</span>
                              )}
                              {colour && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[#002440]/5 text-[#002440] rounded">Colour: {colour}</span>
                              )}
                            </div>
                            {sku && (
                              <div className="mt-1.5">
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-700 rounded font-mono">
                                  SKU: {sku}
                                </span>
                              </div>
                            )}
                          </div>
                          <p className="text-sm font-bold text-[#002440] flex-shrink-0 pt-0.5">
                            Rs.{(item.price * item.quantity).toLocaleString()}
                          </p>
                        </div>
                      )
                    })}
                  </div>

                  {/* Totals */}
                  <div className="mt-3 pt-3 border-t border-gray-100 space-y-1.5">
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>Items Subtotal</span>
                      <span>Rs.{itemsSubtotal.toLocaleString()}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>🏷️ Coupon{selectedOrder.couponCode ? ` (${selectedOrder.couponCode})` : ''}</span>
                        <span className="font-semibold">-Rs.{discount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>🚚 Delivery Charges{selectedOrder.areaName ? ` (${selectedOrder.areaName})` : ''}</span>
                      <span className="font-semibold">Rs.{delivery.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-bold text-base border-t border-gray-200 pt-1.5 mt-1.5">
                      <span>Grand Total</span>
                      <span className="text-[#002440]">Rs.{(selectedOrder.totalAmount || 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Store Info */}
                <div className="bg-[#002440]/5 rounded-xl p-4 text-center">
                  <p className="font-black text-[#002440] text-sm tracking-widest mb-1">DAWRA'Z COLLECTION</p>
                  <p className="text-xs text-gray-500">Style That's Deeply Rooted</p>
                  <p className="text-xs text-gray-500 mt-1">📞 03151133634 &nbsp;|&nbsp; 03212484162</p>
                  <p className="text-xs text-gray-400 mt-0.5">📍 Karachi, Pakistan</p>
                </div>

                <div className="text-center pt-2 border-t border-gray-100">
                  <p className="text-[10px] text-gray-300">
                    Powered by <span className="font-bold text-gray-400">Soft Technix</span>
                  </p>
                  <p className="text-[10px] text-gray-300">03151133634 &nbsp;|&nbsp; 03212484162</p>
                </div>

              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}