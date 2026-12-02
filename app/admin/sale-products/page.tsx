'use client'

import { useEffect, useState } from 'react'
import { getSalePage, updateSalePage } from '@/lib/api'
import ProductFlagSelector from '@/components/admin/ProductFlagSelector'
import { Loader2, Save, CheckCircle, Tag } from 'lucide-react'

export default function SaleProductsPage() {
  const [heading,    setHeading]    = useState('')
  const [subheading, setSubheading] = useState('')
  const [active,     setActive]     = useState(true)
  const [loading,    setLoading]    = useState(true)
  const [saving,     setSaving]     = useState(false)
  const [saved,      setSaved]      = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const page = await getSalePage()
        setHeading(page.heading)
        setSubheading(page.subheading)
        setActive(page.isActive)
      } catch {}
      finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  async function handleSave() {
    setSaving(true)
    setSaved(false)
    try {
      await updateSalePage({ heading, subheading, isActive: active })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dawraz-black">Sale Products</h1>
        <p className="text-sm text-gray-400 mt-1">Sale page ki heading aur uspar dikhne wale products, sab ek hi jagah manage karein.</p>
      </div>

      {/* Sale Page settings */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-5">
          <Tag size={18} className="text-dawraz-gold" />
          <h2 className="text-xl font-bold text-dawraz-black">Sale Page</h2>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-gray-400 py-4">
            <Loader2 size={16} className="animate-spin" /> Loading...
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setActive(!active)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${active ? 'bg-dawraz-gold' : 'bg-gray-300'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow ${active ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
              <span className="text-sm font-semibold text-gray-700">
                {active ? '✅ Sale page active' : '❌ Sale page hidden'}
              </span>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Heading</label>
              <input value={heading} onChange={e => setHeading(e.target.value)}
                placeholder="Mega Sale"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold text-sm" />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Subheading (optional)</label>
              <input value={subheading} onChange={e => setSubheading(e.target.value)}
                placeholder="Up to 50% off — limited time"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold text-sm" />
            </div>

            <button onClick={handleSave} disabled={saving}
              className="w-full bg-dawraz-gold hover:bg-yellow-600 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
              {saving ? <><Loader2 size={15} className="animate-spin" /> Saving...</>
                : saved ? <><CheckCircle size={15} /> Saved! ✓</>
                : <><Save size={15} /> Save Sale Page</>}
            </button>
          </div>
        )}
      </div>

      {/* Product selector */}
      <div>
        <h2 className="text-lg font-bold text-dawraz-black mb-3">Sale Products</h2>
        <ProductFlagSelector
          flagKey="isOnSale"
          accentClass="bg-red-500 hover:bg-red-600"
          goToLabel="Go to Sale Page"
          goToHref="/sale"
        />
      </div>
    </div>
  )
}