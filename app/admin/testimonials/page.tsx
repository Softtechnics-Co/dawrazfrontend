'use client'

import { useEffect, useState } from 'react'
import { adminGetTestimonials, adminDeleteTestimonial, adminToggleTestimonialVisibility } from '@/lib/api'
import { Trash2, Loader2, MessageSquare, Star, Eye, EyeOff, RefreshCw } from 'lucide-react'

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState<any[]>([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState('')
  const [deletingId, setDeletingId]     = useState<string | null>(null)
  const [togglingId, setTogglingId]     = useState<string | null>(null)

  async function load() {
    try {
      setLoading(true)
      setError('')
      const data = await adminGetTestimonials()
      setTestimonials(data)
      setError('')
    } catch (e: any) {
      setError(e.message || 'Failed to fetch')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])

  async function handleDelete(id: string) {
    if (!confirm('Ye feedback delete karna chahte ho?')) return
    try {
      setDeletingId(id)
      await adminDeleteTestimonial(id)
      setTestimonials(prev => prev.filter(t => t._id !== id))
    } catch (e: any) {
      alert(e.message || 'Delete fail ho gaya') // ← ab error chup nahi hoga
      setError(e.message)
    } finally {
      setDeletingId(null)
    }
  }

  async function handleToggle(id: string) {
    try {
      setTogglingId(id)
      const res = await adminToggleTestimonialVisibility(id)
      // ── FIX: local flip ki bajaye server ka actual returned value use karo ──
      setTestimonials(prev => prev.map(t => t._id === id ? { ...t, hidden: res.testimonial.hidden } : t))
    } catch (e: any) {
      alert(e.message || 'Toggle fail ho gaya') // ← ab error chup nahi hoga
      setError(e.message)
    } finally {
      setTogglingId(null)
    }
  }

  const avgRating = testimonials.length
    ? (testimonials.reduce((s, t) => s + t.rating, 0) / testimonials.length).toFixed(1)
    : '0.0'

  const hiddenCount = testimonials.filter(t => t.hidden).length
  const showErrorBanner = error && testimonials.length === 0

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <MessageSquare size={24} className="text-dawraz-gold" /> Testimonials
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">Customer feedback manage karo</p>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {showErrorBanner && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={load} className="font-semibold underline flex-shrink-0 ml-3">Retry</button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 mb-6 max-w-lg">
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <p className="text-2xl font-bold text-[#002440]">{testimonials.length}</p>
          <p className="text-xs text-gray-500 font-semibold mt-0.5">Total Feedback</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <p className="text-2xl font-bold text-dawraz-gold">{avgRating} ★</p>
          <p className="text-xs text-gray-500 font-semibold mt-0.5">Average Rating</p>
        </div>
        <div className={`rounded-xl border p-4 text-center transition-colors ${
          hiddenCount > 0
            ? 'bg-amber-50 border-amber-300'
            : 'bg-white border-gray-200'
        }`}>
          <p className={`text-2xl font-bold transition-colors ${
            hiddenCount > 0 ? 'text-amber-500' : 'text-gray-400'
          }`}>
            {hiddenCount}
          </p>
          <p className="text-xs text-gray-500 font-semibold mt-0.5">Hidden</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center text-gray-400">
            <Loader2 size={26} className="animate-spin mr-3" /> Loading...
          </div>
        ) : testimonials.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <MessageSquare size={40} className="mx-auto mb-3 opacity-20" />
            Abhi tak koi feedback nahi mila
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Name', 'Phone', 'Rating', 'Comment', 'Date', 'Status', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {testimonials.map(t => (
                  <tr key={t._id} className={`hover:bg-gray-50 transition-colors ${t.hidden ? 'bg-gray-50/60' : ''}`}>
                    <td className="px-4 py-3 font-semibold text-sm text-gray-800 whitespace-nowrap">{t.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">{t.phone}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-0.5">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} size={13} className={s <= t.rating ? 'fill-dawraz-gold text-dawraz-gold' : 'text-gray-200'} />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-xs">
                      <p className="line-clamp-2">{t.comment || <span className="text-gray-300">—</span>}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                      {new Date(t.createdAt).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })}
                      <br />
                      {new Date(t.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                    </td>
                    <td className="px-4 py-3">
                      {t.hidden ? (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-amber-100 text-amber-600">Hidden</span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-green-100 text-green-700">Visible</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => handleToggle(t._id)} disabled={togglingId === t._id}
                          title={t.hidden ? 'Show feedback' : 'Hide feedback'}
                          className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-500 transition-colors">
                          {togglingId === t._id
                            ? <Loader2 size={15} className="animate-spin" />
                            : t.hidden ? <Eye size={15} /> : <EyeOff size={15} />
                          }
                        </button>
                        <button onClick={() => handleDelete(t._id)} disabled={deletingId === t._id}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 transition-colors">
                          {deletingId === t._id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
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
    </div>
  )
}