'use client'

import { useEffect, useState } from 'react'
import { adminGetCoupons, adminCreateCoupon, adminUpdateCoupon, adminDeleteCoupon } from '@/lib/api'
import { Plus, Trash2, Loader2, X, Check, Download, FileText, ToggleLeft, ToggleRight, Tag } from 'lucide-react'

export default function AdminCouponsPage() {
  const [coupons, setCoupons]       = useState<any[]>([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [showForm, setShowForm]     = useState(false)
  const [saving, setSaving]         = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [form, setForm] = useState({
    code: '', discount: 0, type: 'percentage' as 'percentage' | 'fixed',
    maxUses: 1, expiresAt: '', maxDiscount: 0, minSpend: 0,
  })

  async function load() {
    try {
      setLoading(true)
      const res = await adminGetCoupons()
      setCoupons(res.coupons)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  async function handleCreate() {
    if (!form.code.trim())   { setError('Code is required'); return }
    if (!form.discount)      { setError('Discount is required'); return }
    if (!form.expiresAt)     { setError('Expiry date is required'); return }
    try {
      setSaving(true); setError('')
      await adminCreateCoupon(form)
      setShowForm(false)
      setForm({ code: '', discount: 0, type: 'percentage', maxUses: 1, expiresAt: '', maxDiscount: 0, minSpend: 0 })
      load()
    } catch (e: any) { setError(e.message) }
    finally { setSaving(false) }
  }

  async function handleToggle(id: string, isActive: boolean) {
    try {
      await adminUpdateCoupon(id, { isActive: !isActive })
      setCoupons(p => p.map(c => c._id === id ? { ...c, isActive: !isActive } : c))
    } catch (e: any) { setError(e.message) }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this coupon?')) return
    try {
      setDeletingId(id)
      await adminDeleteCoupon(id)
      setCoupons(p => p.filter(c => c._id !== id))
    } catch (e: any) { setError(e.message) }
    finally { setDeletingId(null) }
  }

  function exportCSV() {
    const headers = ['Code','Type','Discount','Max Discount','Min Spend','Max Uses','Used','Expires','Status']
    const rows = coupons.map(c => [
      c.code,
      c.type,
      c.type === 'percentage' ? `${c.discount}%` : `Rs${c.discount}`,
      c.maxDiscount ? `Rs${c.maxDiscount}` : '—',
      c.minSpend ? `Rs${c.minSpend}` : '—',
      c.maxUses,
      c.usedCount,
      new Date(c.expiresAt).toLocaleDateString(),
      c.isActive ? 'Active' : 'Inactive',
    ])
    const csv  = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = 'dawraz-coupons.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  function exportPDF() {
    const win = window.open('', '_blank')
    if (!win) return
    const rows = coupons.map(c => `
      <tr>
        <td><strong>${c.code}</strong></td>
        <td>${c.type === 'percentage' ? `${c.discount}%` : `Rs${c.discount}`}</td>
        <td style="text-transform:capitalize">${c.type}</td>
        <td>${c.maxDiscount ? `Rs${c.maxDiscount}` : '—'}</td>
        <td>${c.minSpend ? `Rs${c.minSpend}` : '—'}</td>
        <td>${c.usedCount} / ${c.maxUses}</td>
        <td>${new Date(c.expiresAt).toLocaleDateString('en-PK', { day:'2-digit', month:'short', year:'numeric' })}</td>
        <td style="color:${c.isActive ? '#16a34a' : '#dc2626'};font-weight:bold">${c.isActive ? 'Active' : 'Inactive'}</td>
      </tr>
    `).join('')
    win.document.write(`
      <html><head><title>Dawraz Coupons</title>
      <style>
        body{font-family:Arial,sans-serif;padding:30px;color:#111}
        h1{color:#D2A123;margin-bottom:4px}
        p{color:#666;font-size:13px;margin-bottom:20px}
        table{width:100%;border-collapse:collapse}
        th{background:#D2A123;color:white;padding:10px 14px;text-align:left;font-size:13px}
        td{padding:9px 14px;border-bottom:1px solid #eee;font-size:13px}
        tr:last-child td{border-bottom:none}
        tr:hover td{background:#fffbf0}
      </style></head>
      <body>
        <h1>Dawra'z Collection — Coupons Report</h1>
        <p>Generated: ${new Date().toLocaleString('en-PK')}</p>
        <table>
          <thead><tr>
            <th>Code</th><th>Discount</th><th>Type</th><th>Max Disc</th><th>Min Spend</th>
            <th>Uses</th><th>Expires</th><th>Status</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </body></html>
    `)
    win.document.close()
    setTimeout(() => win.print(), 500)
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dawraz-black flex items-center gap-2">
            <Tag size={28} className="text-dawraz-gold" /> Coupons
          </h1>
          <p className="text-gray-500 mt-1">Manage discount codes</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">
            <Download size={15} /> CSV
          </button>
          <button onClick={exportPDF}
            className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">
            <FileText size={15} /> PDF
          </button>
          <button onClick={() => { setShowForm(true); setError('') }}
            className="flex items-center gap-2 bg-dawraz-gold hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">
            <Plus size={18} /> Add Coupon
          </button>
        </div>
      </div>

      {error && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total', value: coupons.length, color: 'text-dawraz-gold' },
          { label: 'Active', value: coupons.filter(c => c.isActive).length, color: 'text-green-600' },
          { label: 'Expired', value: coupons.filter(c => new Date() > new Date(c.expiresAt)).length, color: 'text-red-500' },
          { label: 'Total Used', value: coupons.reduce((s, c) => s + c.usedCount, 0), color: 'text-blue-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-gray-500 font-semibold mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-dawraz-black">Create Coupon</h2>
              <button onClick={() => setShowForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Coupon Code <span className="text-red-500">*</span></label>
                <input value={form.code}
                  onChange={e => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))}
                  placeholder="e.g. SAVE20"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold uppercase font-mono text-lg tracking-widest" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Type</label>
                  <select value={form.type}
                    onChange={e => setForm(p => ({ ...p, type: e.target.value as any }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold bg-white">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed (₨)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Discount {form.type === 'percentage' ? '(%)' : '(₨)'} <span className="text-red-500">*</span>
                  </label>
                  <input type="number" value={form.discount || ''}
                    onChange={e => setForm(p => ({ ...p, discount: Number(e.target.value) }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold"
                    placeholder="e.g. 20" />
                </div>
              </div>

              {/* ← NEW: Max Discount + Min Spend */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Max Discount (₨)
                  </label>
                  <input type="number" value={form.maxDiscount || ''}
                    onChange={e => setForm(p => ({ ...p, maxDiscount: Number(e.target.value) }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold"
                    placeholder="0 = no cap" />
                  {form.type === 'percentage' && (
                    <p className="text-[11px] text-gray-400 mt-1">% discount is upar ye limit lag jayegi</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Min Spend (₨)
                  </label>
                  <input type="number" value={form.minSpend || ''}
                    onChange={e => setForm(p => ({ ...p, minSpend: Number(e.target.value) }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold"
                    placeholder="0 = no minimum" />
                  <p className="text-[11px] text-gray-400 mt-1">Is se kam cart pe coupon nahi chalega</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Max Uses</label>
                  <input type="number" value={form.maxUses}
                    onChange={e => setForm(p => ({ ...p, maxUses: Number(e.target.value) }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold"
                    placeholder="1" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Expires At <span className="text-red-500">*</span></label>
                  <input type="date" value={form.expiresAt}
                    onChange={e => setForm(p => ({ ...p, expiresAt: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold" />
                </div>
              </div>

              {/* Preview */}
              {form.code && form.discount > 0 && (
                <div className="bg-dawraz-gold/10 border border-dawraz-gold/30 rounded-lg p-3 text-center">
                  <p className="font-mono font-bold text-dawraz-gold text-lg tracking-widest">{form.code}</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {form.type === 'percentage' ? `${form.discount}% off` : `₨${form.discount} off`}
                    {form.maxDiscount > 0 ? ` (max ₨${form.maxDiscount})` : ''}
                    {' · '}{form.maxUses} use{form.maxUses > 1 ? 's' : ''}
                    {form.minSpend > 0 ? ` · min spend ₨${form.minSpend}` : ''}
                  </p>
                </div>
              )}

              {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={handleCreate} disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 bg-dawraz-gold hover:bg-yellow-600 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl transition-colors">
                {saving ? <><Loader2 size={16} className="animate-spin" /> Creating...</> : <><Check size={16} /> Create Coupon</>}
              </button>
              <button onClick={() => setShowForm(false)}
                className="flex-1 border border-gray-300 text-gray-700 font-bold py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center text-gray-400">
            <Loader2 size={26} className="animate-spin mr-3" /> Loading...
          </div>
        ) : coupons.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <Tag size={40} className="mx-auto mb-3 opacity-20" />
            No coupons yet. Create your first one!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Code','Discount','Limits','Usage','Expires','Status',''].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {coupons.map(coupon => {
                  const expired = new Date() > new Date(coupon.expiresAt)
                  const maxed   = coupon.usedCount >= coupon.maxUses
                  const usedPct = Math.min(100, Math.round((coupon.usedCount / coupon.maxUses) * 100))
                  return (
                    <tr key={coupon._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-mono font-bold text-dawraz-gold bg-dawraz-gold/10 px-2.5 py-1 rounded-lg text-sm tracking-wider">
                          {coupon.code}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-sm text-dawraz-charcoal">
                          {coupon.type === 'percentage' ? `${coupon.discount}%` : `₨${coupon.discount.toLocaleString()}`}
                        </p>
                        <p className="text-[11px] text-gray-400 capitalize">{coupon.type}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 space-y-0.5">
                        {coupon.maxDiscount > 0 && <p>Max: ₨{coupon.maxDiscount.toLocaleString()}</p>}
                        {coupon.minSpend > 0 && <p>Min spend: ₨{coupon.minSpend.toLocaleString()}</p>}
                        {!coupon.maxDiscount && !coupon.minSpend && <p className="text-gray-300">—</p>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1.5">
                          <span className="text-xs text-gray-600 font-semibold">{coupon.usedCount} / {coupon.maxUses}</span>
                          <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${maxed ? 'bg-red-500' : usedPct > 70 ? 'bg-yellow-500' : 'bg-dawraz-gold'}`}
                              style={{ width: `${usedPct}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className={expired ? 'text-red-500 font-bold' : 'text-gray-500'}>
                          {new Date(coupon.expiresAt).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                        {expired && <span className="block text-red-400 text-[10px]">Expired</span>}
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleToggle(coupon._id, coupon.isActive)}
                          className="flex items-center gap-1.5 text-xs font-semibold transition-colors">
                          {coupon.isActive
                            ? <><ToggleRight size={22} className="text-green-500" /><span className="text-green-600">Active</span></>
                            : <><ToggleLeft size={22} className="text-gray-400" /><span className="text-gray-500">Inactive</span></>
                          }
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleDelete(coupon._id)} disabled={deletingId === coupon._id}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 transition-colors">
                          {deletingId === coupon._id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}