'use client'

import { useEffect, useMemo, useState } from 'react'
import { adminGetProducts, adminUpdateProduct, adminGetCategories } from '@/lib/api'
import { Loader2, Save, CheckCircle, Search, ExternalLink, PackageOpen, Tag } from 'lucide-react'

interface RawProduct {
  _id: string
  name: string
  price: number
  stock: number
  isActive: boolean
  images?: { url: string }[]
  category?: { _id: string; name: string } | string
  isOnSale?: boolean
  isPopular?: boolean
}

interface RawCategory {
  _id: string
  name: string
  parentCategory?: { _id: string; name: string } | null
}

interface ProductFlagSelectorProps {
  /** Which boolean field on the product this selector manages */
  flagKey: 'isOnSale' | 'isPopular'
  /** Tailwind bg class used for the checked checkbox / accent bits */
  accentClass?: string
  /** Label + href for the "Go to ..." button shown top-right */
  goToLabel: string
  goToHref: string
}

function getCategoryName(category?: { _id: string; name: string } | string) {
  if (!category) return '—'
  if (typeof category === 'string') return category
  return category.name || '—'
}

export default function ProductFlagSelector({
  flagKey,
  accentClass = 'bg-[#0D2440]',
  goToLabel,
  goToHref,
}: ProductFlagSelectorProps) {
  const [products, setProducts] = useState<RawProduct[]>([])
  const [initialSelected, setInitialSelected] = useState<Set<string>>(new Set())
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)
  const [error, setError]       = useState('')
  const [search, setSearch]     = useState('')
  const [categories, setCategories] = useState<RawCategory[]>([])
  const [categoryFilter, setCategoryFilter] = useState('')

  useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        const data = await adminGetProducts({ limit: 1000 })
        const list: RawProduct[] = (data.products || []) as any
        setProducts(list)
        const flagged = new Set(list.filter(p => !!p[flagKey]).map(p => p._id))
        setInitialSelected(flagged)
        setSelected(new Set(flagged))
      } catch (err: any) {
        setError(err?.message || 'Products load nahi ho sake')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [flagKey])

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await adminGetCategories()
        setCategories((data || []) as any)
      } catch {}
    }
    loadCategories()
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter(p => {
      const catId = typeof p.category === 'object' ? p.category?._id : p.category
      const matchesCategory = !categoryFilter || catId === categoryFilter
      const matchesSearch = !q ||
        p.name.toLowerCase().includes(q) || getCategoryName(p.category).toLowerCase().includes(q)
      return matchesCategory && matchesSearch
    })
  }, [products, search, categoryFilter])

  const hasChanges = useMemo(() => {
    if (selected.size !== initialSelected.size) return true
    for (const id of selected) if (!initialSelected.has(id)) return true
    return false
  }, [selected, initialSelected])

  function toggle(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setSaved(false)
  }

  async function handleSave() {
    setSaving(true)
    setSaved(false)
    setError('')
    try {
      const toEnable  = [...selected].filter(id => !initialSelected.has(id))
      const toDisable = [...initialSelected].filter(id => !selected.has(id))

      await Promise.all([
        ...toEnable.map(id  => adminUpdateProduct(id, { [flagKey]: true }  as any)),
        ...toDisable.map(id => adminUpdateProduct(id, { [flagKey]: false } as any)),
      ])

      setInitialSelected(new Set(selected))
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err: any) {
      setError(err?.message || 'Save nahi ho saka, dobara try karein')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Product search karein..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#0D2440]"
          />
        </div>
        <a
          href={goToHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors whitespace-nowrap"
        >
          {goToLabel} <ExternalLink size={13} />
        </a>
      </div>

      {categories.length > 0 && (
        <div className="relative mb-5">
          <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="w-full sm:w-64 pl-8 pr-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 focus:outline-none focus:border-[#0D2440] bg-white appearance-none"
          >
            <option value="">Sab categories</option>
            {categories.filter(c => !c.parentCategory).map(parent => (
              <optgroup key={parent._id} label={parent.name}>
                <option value={parent._id}>{parent.name}</option>
                {categories
                  .filter(c => c.parentCategory?._id === parent._id)
                  .map(sub => (
                    <option key={sub._id} value={sub._id}>&nbsp;&nbsp;{sub.name}</option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-gray-400 py-10 justify-center">
          <Loader2 size={18} className="animate-spin" /> Products load ho rahe hain...
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400 text-center">
          <PackageOpen size={28} className="mb-2" />
          <p className="text-sm">Koi product nahi mila.</p>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          {/* Header row */}
          <div className="hidden sm:grid grid-cols-[40px_56px_1fr_120px_100px_90px] gap-3 items-center px-4 py-2.5 bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-500 uppercase tracking-wide">
            <span></span>
            <span>Image</span>
            <span>Name</span>
            <span>Category</span>
            <span>Price</span>
            <span>Stock</span>
          </div>

          <div className="max-h-[480px] overflow-y-auto divide-y divide-gray-100">
            {filtered.map(p => {
              const checked = selected.has(p._id)
              const img = p.images?.[0]?.url
              return (
                <label
                  key={p._id}
                  className={`grid grid-cols-[40px_56px_1fr] sm:grid-cols-[40px_56px_1fr_120px_100px_90px] gap-3 items-center px-4 py-3 cursor-pointer transition-colors ${
                    checked ? 'bg-[#0D2440]/[0.04]' : 'hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(p._id)}
                    className="w-4 h-4 accent-[#0D2440] cursor-pointer"
                  />
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0">
                    {img
                      ? <img src={img} alt={p.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-gray-300 text-[9px]">No img</div>}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
                    {!p.isActive && (
                      <span className="text-[10px] font-bold text-red-500">Inactive</span>
                    )}
                    <p className="text-[11px] text-gray-400 sm:hidden mt-0.5">
                      {getCategoryName(p.category)} · ₨{p.price.toLocaleString()} · Stock {p.stock}
                    </p>
                  </div>
                  <span className="hidden sm:block text-xs text-gray-500 truncate">{getCategoryName(p.category)}</span>
                  <span className="hidden sm:block text-xs font-semibold text-gray-700">₨{p.price.toLocaleString()}</span>
                  <span className="hidden sm:block text-xs text-gray-500">{p.stock}</span>
                </label>
              )
            })}
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-500 font-semibold mt-3">{error}</p>
      )}

      <div className="flex items-center justify-between gap-3 mt-5">
        <p className="text-xs text-gray-400">
          {selected.size} product{selected.size === 1 ? '' : 's'} select kiye hain
        </p>
        <button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className={`${accentClass} disabled:opacity-50 text-white font-bold py-2.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm`}
        >
          {saving ? <><Loader2 size={15} className="animate-spin" /> Saving...</>
            : saved ? <><CheckCircle size={15} /> Saved! ✓</>
            : <><Save size={15} /> Save Changes</>}
        </button>
      </div>
    </div>
  )
}