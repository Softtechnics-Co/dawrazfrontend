'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Layers, Package, ShoppingCart, TrendingUp, RefreshCw } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts'
import { adminGetOrders, adminGetProducts, getCategories } from '@/lib/api'

// ─── Types ────────────────────────────────────────────────────────────────────

interface CategoryBar { name: string; count: number }
interface StatusItem   { name: string; value: number; color: string; bg: string }
interface MonthlyItem  { month: string; revenue: number }
interface RecentOrder  {
  id: string
  orderNumber: string
  customerName: string
  totalAmount: number
  status: string
  createdAt: string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtPKR(n: number) {
  return '₨' + Math.round(n).toLocaleString('en-PK')
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })
}

function statusStyle(s: string): { bg: string; text: string } {
  const map: Record<string, { bg: string; text: string }> = {
    pending:   { bg: 'bg-yellow-100', text: 'text-yellow-800' },
    confirmed: { bg: 'bg-blue-100',   text: 'text-blue-800'   },
    shipped:   { bg: 'bg-purple-100', text: 'text-purple-800' },
    delivered: { bg: 'bg-green-100',  text: 'text-green-800'  },
    cancelled: { bg: 'bg-red-100',    text: 'text-red-700'    },
  }
  return map[s] ?? { bg: 'bg-gray-100', text: 'text-gray-700' }
}

function buildMonthly(orders: any[]): MonthlyItem[] {
  const map: Record<string, number> = {}
  orders.forEach(o => {
    if (!o.createdAt) return
    const d   = new Date(o.createdAt)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    map[key]  = (map[key] ?? 0) + (o.totalAmount ?? 0)
  })
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return Object.keys(map)
    .sort()
    .slice(-6)
    .map(k => {
      const [, m] = k.split('-')
      return { month: months[+m - 1], revenue: Math.round(map[k]) }
    })
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const [loading, setLoading]       = useState(true)
  const [lastUpdated, setLastUpdated] = useState('')

  const [totalCategories, setTotalCategories] = useState(0)
  const [totalProducts,   setTotalProducts]   = useState(0)
  const [totalOrders,     setTotalOrders]     = useState(0)
  const [totalRevenue,    setTotalRevenue]    = useState(0)

  const [categoryBars,    setCategoryBars]    = useState<CategoryBar[]>([])
  const [statusData,      setStatusData]      = useState<StatusItem[]>([])
  const [monthlyRevenue,  setMonthlyRevenue]  = useState<MonthlyItem[]>([])
  const [recentOrders,    setRecentOrders]    = useState<RecentOrder[]>([])

  const [error, setError] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [categories, productsData, ordersData] = await Promise.all([
        getCategories().catch(() => []),
        adminGetProducts({ limit: 1000 }).catch(() => ({ products: [], total: 0, pages: 1 })),
        adminGetOrders({ limit: 1000 }).catch(() => ({ orders: [], total: 0, pages: 1 })),
      ])

      const products = productsData.products ?? []
      const orders   = ordersData.orders   ?? []

      // ── Stats ──
      setTotalCategories(categories.length)
      setTotalProducts(productsData.total ?? products.length)
      setTotalOrders(ordersData.total ?? orders.length)
      setTotalRevenue(orders.reduce((s: number, o: any) => s + (o.totalAmount ?? 0), 0))

      // ── Category bars ──
      setCategoryBars(
        categories.slice(0, 6).map((cat: any) => ({
          name: cat.name,
          count: products.filter((p: any) => {
            const pid = p.category?._id || p.categoryId || p.category
            return pid === (cat._id || cat.id)
          }).length,
        }))
      )

      // ── Order status ──
      const statusCfg = [
        { name: 'Pending',   key: 'pending',   color: 'text-yellow-800', bg: 'bg-yellow-100' },
        { name: 'Confirmed', key: 'confirmed', color: 'text-blue-800',   bg: 'bg-blue-100'   },
        { name: 'Shipped',   key: 'shipped',   color: 'text-purple-800', bg: 'bg-purple-100' },
        { name: 'Delivered', key: 'delivered', color: 'text-green-800',  bg: 'bg-green-100'  },
        { name: 'Cancelled', key: 'cancelled', color: 'text-red-700',    bg: 'bg-red-100'    },
      ]
      setStatusData(
        statusCfg.map(s => ({
          name:  s.name,
          value: orders.filter((o: any) => o.status === s.key).length,
          color: s.color,
          bg:    s.bg,
        }))
      )

      // ── Monthly revenue ──
      setMonthlyRevenue(buildMonthly(orders))

      // ── Recent orders ──
      const sorted = [...orders].sort(
        (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      setRecentOrders(
        sorted.slice(0, 8).map((o: any) => ({
          id:           o._id || o.id,
          orderNumber:  o.orderNumber || (o._id ?? '').slice(-6).toUpperCase(),
          customerName: o.user?.name || o.shippingAddress?.fullName || 'Guest',
          totalAmount:  o.totalAmount ?? 0,
          status:       o.status,
          createdAt:    o.createdAt,
        }))
      )

      setLastUpdated(new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }))
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const maxCount = Math.max(...categoryBars.map(c => c.count), 1)

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="p-4 md:p-8">

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-dawraz-black">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            {loading ? 'Loading...' : lastUpdated ? `Updated ${lastUpdated}` : 'Welcome back!'}
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { title: 'Categories',    value: loading ? '—' : totalCategories,              icon: Layers,       color: 'bg-blue-50'   },
          { title: 'Products',      value: loading ? '—' : totalProducts,                icon: Package,      color: 'bg-green-50'  },
          { title: 'Total orders',  value: loading ? '—' : totalOrders,                  icon: ShoppingCart, color: 'bg-yellow-50' },
          { title: 'Revenue',       value: loading ? '—' : fmtPKR(totalRevenue),         icon: TrendingUp,   color: 'bg-purple-50' },
        ].map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className={`${stat.color} rounded-lg p-5 border border-gray-200`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-xs font-medium">{stat.title}</p>
                  <p className="text-2xl font-bold text-dawraz-black mt-1">{stat.value}</p>
                </div>
                <div className="bg-white p-2.5 rounded-lg">
                  <Icon size={20} className="text-dawraz-gold" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-2 gap-4 mb-4">

        {/* Products per Category */}
        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
          <h3 className="text-sm font-semibold text-dawraz-black mb-4">Products per category</h3>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="animate-pulse">
                  <div className="h-3 bg-gray-200 rounded w-3/4 mb-1" />
                  <div className="h-2 bg-gray-100 rounded w-full" />
                </div>
              ))}
            </div>
          ) : categoryBars.length === 0 ? (
            <p className="text-sm text-gray-400">No categories found.</p>
          ) : (
            <div className="space-y-3">
              {categoryBars.map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-gray-600 truncate max-w-[70%]">{item.name}</span>
                    <span className="text-xs font-semibold text-dawraz-gold">{item.count}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      className="bg-dawraz-gold h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${(item.count / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Status */}
        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
          <h3 className="text-sm font-semibold text-dawraz-black mb-4">Order status</h3>
          {loading ? (
            <div className="space-y-2">
              {[1,2,3,4].map(i => (
                <div key={i} className="flex justify-between animate-pulse">
                  <div className="h-6 bg-gray-200 rounded-full w-24" />
                  <div className="h-6 bg-gray-100 rounded w-8" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {statusData.map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${item.bg} ${item.color}`}>
                    {item.name}
                  </span>
                  <span className="text-lg font-bold text-dawraz-charcoal">{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      {!loading && monthlyRevenue.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200 mb-4">
          <h3 className="text-sm font-semibold text-dawraz-black mb-4">Monthly revenue</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyRevenue} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#6b7280' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `₨${Math.round(v / 1000)}k`}
              />
              <Tooltip
                formatter={(v: number) => [fmtPKR(v), 'Revenue']}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
              />
              <Bar dataKey="revenue" fill="#EF9F27" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Orders Table */}
      <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-dawraz-black">Recent orders</h3>
          <Link href="/admin/orders" className="text-xs text-dawraz-gold hover:underline">View all →</Link>
        </div>
        {loading ? (
          <div className="space-y-2">
            {[1,2,3].map(i => (
              <div key={i} className="h-8 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <p className="text-sm text-gray-400">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs" style={{ tableLayout: 'fixed' }}>
              <thead>
                <tr className="text-gray-400 border-b border-gray-100">
                  <th className="text-left pb-2 font-medium w-24">#Order</th>
                  <th className="text-left pb-2 font-medium">Customer</th>
                  <th className="text-left pb-2 font-medium w-24 hidden sm:table-cell">Date</th>
                  <th className="text-right pb-2 font-medium w-28">Amount</th>
                  <th className="text-right pb-2 font-medium w-24">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(o => {
                  const { bg, text } = statusStyle(o.status)
                  return (
                    <tr key={o.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-2 text-gray-500 font-mono">#{o.orderNumber}</td>
                      <td className="py-2 text-dawraz-charcoal truncate pr-2">{o.customerName}</td>
                      <td className="py-2 text-gray-400 hidden sm:table-cell">{fmtDate(o.createdAt)}</td>
                      <td className="py-2 text-right font-semibold text-dawraz-charcoal">{fmtPKR(o.totalAmount)}</td>
                      <td className="py-2 text-right">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${bg} ${text}`}>
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
        <h3 className="text-sm font-semibold text-dawraz-black mb-4">Quick actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link href="/admin/categories/new" className="p-3 border-2 border-dawraz-gold rounded-lg hover:bg-yellow-50 transition-colors text-center text-sm font-semibold text-dawraz-charcoal">
            Add category
          </Link>
          <Link href="/admin/products/new" className="p-3 border-2 border-dawraz-gold rounded-lg hover:bg-yellow-50 transition-colors text-center text-sm font-semibold text-dawraz-charcoal">
            Add product
          </Link>
          <Link href="/admin/categories" className="p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center text-sm font-semibold text-dawraz-charcoal">
            Manage categories
          </Link>
          <Link href="/admin/products" className="p-3 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center text-sm font-semibold text-dawraz-charcoal">
            Manage products
          </Link>
        </div>
      </div>

    </div>
  )
}