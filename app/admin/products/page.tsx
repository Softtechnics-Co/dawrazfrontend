'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { adminGetProducts, adminDeleteProduct, adminGetCategories } from '@/lib/api'
import { Plus, Edit2, Trash2, Loader2, PackageOpen, RotateCcw, FileEdit, ChevronDown, ChevronUp, X } from 'lucide-react'

interface RawProduct {
  _id: string; name: string; price: number
  images?: { url: string }[]; stock: number; isActive: boolean
  category?: { _id: string; name: string } | string
}
interface RawCat { _id: string; name: string }
interface DraftData {
  form: { name: string; slug: string; description: string; price: number; originalPrice: number; stock: number; categoryId: string; sku: string; isActive: boolean }
  sizes: { size: string; price: number; originalPrice: number }[]
  colours: string[]
}

const DRAFT_KEY = 'dawraz_product_draft'

function DraftCard({ onDiscard }: { onDiscard: () => void }) {
  const [draft,    setDraft]    = useState<DraftData | null>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY)
      if (saved) setDraft(JSON.parse(saved))
    } catch {}
  }, [])

  if (!draft || !draft.form.name) return null

  const hasSizes   = draft.sizes?.length > 0
  const hasColours = draft.colours?.length > 0
  const minPrice   = hasSizes ? Math.min(...draft.sizes.map(s => s.price)) : draft.form.price

  return (
    <div className="mb-6 rounded-xl border-2 border-amber-300 bg-amber-50 overflow-hidden shadow-sm">
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="w-9 h-9 rounded-lg bg-amber-200 flex items-center justify-center flex-shrink-0">
          <FileEdit size={18} className="text-amber-700" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-amber-900 flex items-center gap-2">
            Unsaved Draft
            <span className="text-[10px] bg-amber-200 text-amber-700 font-bold px-2 py-0.5 rounded-full">saved nahi hua</span>
          </p>
          <p className="text-xs text-amber-700 truncate font-medium mt-0.5">
            "{draft.form.name}"
            {minPrice > 0 && <span className="ml-2">· ₨{minPrice.toLocaleString()}</span>}
            {hasSizes && <span className="ml-2">· {draft.sizes.length} sizes</span>}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link href="/admin/products/new"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-lg transition-colors">
            <RotateCcw size={12} /> Resume
          </Link>
          <button onClick={onDiscard} className="p-1.5 hover:bg-amber-200 rounded-lg text-amber-600 hover:text-red-600 transition-colors">
            <X size={15} />
          </button>
          <button onClick={() => setExpanded(p => !p)} className="p-1.5 hover:bg-amber-200 rounded-lg text-amber-600 transition-colors">
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-amber-200 bg-white px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {draft.form.sku && (
              <div><p className="text-gray-400 font-semibold mb-0.5">SKU</p><p className="font-mono text-gray-700">{draft.form.sku}</p></div>
            )}
            <div><p className="text-gray-400 font-semibold mb-0.5">Stock</p><p className="text-gray-700">{draft.form.stock}</p></div>
            {!hasSizes && draft.form.price > 0 && (
              <div><p className="text-gray-400 font-semibold mb-0.5">Price</p><p className="text-[#002440] font-bold">₨{draft.form.price.toLocaleString()}</p></div>
            )}
          </div>
          {hasSizes && (
            <div>
              <p className="text-xs text-gray-400 font-semibold mb-1.5">Sizes</p>
              <div className="flex flex-wrap gap-2">
                {draft.sizes.map((s, i) => (
                  <span key={i} className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-xs px-2.5 py-1 rounded-lg">
                    <span className="font-bold text-amber-700">{s.size}</span>
                    <span className="text-gray-500">₨{s.price.toLocaleString()}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
          {hasColours && (
            <div>
              <p className="text-xs text-gray-400 font-semibold mb-1.5">Colours</p>
              <div className="flex flex-wrap gap-1.5">
                {draft.colours.map(c => (
                  <span key={c} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium capitalize">{c}</span>
                ))}
              </div>
            </div>
          )}
          <div className="flex gap-2 pt-1">
            <Link href="/admin/products/new"
              className="flex items-center gap-1.5 px-4 py-2 bg-[#002440] text-white text-xs font-bold rounded-lg transition-colors hover:bg-[#001828]">
              <RotateCcw size={13} /> Continue Editing
            </Link>
            <button onClick={onDiscard}
              className="px-4 py-2 border border-red-200 text-red-500 hover:bg-red-50 text-xs font-bold rounded-lg transition-colors">
              Discard Draft
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ProductsManagementPage() {
  const [products,       setProducts]       = useState<RawProduct[]>([])
  const [categories,     setCategories]     = useState<RawCat[]>([])
  const [loading,        setLoading]        = useState(true)
  const [searchQuery,    setSearchQuery]    = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [deletingId,     setDeletingId]     = useState<string | null>(null)
  const [error,          setError]          = useState('')
  const [hasDraft,       setHasDraft]       = useState(false)
  const [total,          setTotal]          = useState(0)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY)
      if (saved) {
        const d = JSON.parse(saved)
        if (d?.form?.name) setHasDraft(true)
      }
    } catch {}
  }, [])

  async function load() {
    try {
      setLoading(true)
      setError('')
      // ✅ limit=1000 — sare products aayenge
      const [pData, cData] = await Promise.all([
        adminGetProducts({ limit: 1000 }),
        adminGetCategories()
      ])
      setProducts(pData.products || [])
      setTotal(pData.total || pData.products?.length || 0)
      setCategories(cData)
    } catch (e: any) {
      setError(e.message || 'Load karne mein masla hua')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  function handleDiscardDraft() {
    localStorage.removeItem(DRAFT_KEY)
    setHasDraft(false)
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`"${name}" delete karna chahte ho?`)) return
    try {
      setDeletingId(id)
      await adminDeleteProduct(id)
      setProducts(p => p.filter(x => x._id !== id))
      setTotal(t => t - 1)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setDeletingId(null)
    }
  }

  const filtered = products.filter(p => {
    const catId        = typeof p.category === 'object' ? p.category?._id : p.category
    const matchSearch  = p.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchCat     = filterCategory === 'all' || catId === filterCategory
    return matchSearch && matchCat
  })

  function getCatName(p: RawProduct) {
    if (typeof p.category === 'object' && p.category?.name) return p.category.name
    const catId = typeof p.category === 'string' ? p.category : p.category?._id
    return categories.find(c => c._id === catId)?.name || '—'
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-[#002440]">Products</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {loading ? 'Loading...' : `${total} total products`}
          </p>
        </div>
        <Link href="/admin/products/new"
          className="flex items-center gap-2 bg-[#002440] hover:bg-[#001828] text-white font-bold py-2.5 px-5 rounded-xl transition-colors shadow-sm">
          <Plus size={18} /> Add Product
        </Link>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={load} className="text-xs font-bold underline ml-3">Retry</button>
        </div>
      )}

      {hasDraft && <DraftCard onDiscard={handleDiscardDraft} />}

      {/* Search + Filter */}
      <div className="grid sm:grid-cols-2 gap-3 mb-6">
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-[#002440] text-sm"
        />
        <select
          value={filterCategory}
          onChange={e => setFilterCategory(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-[#002440] bg-white text-sm"
        >
          <option value="all">All Categories ({products.length})</option>
          {categories.map(c => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Stats bar */}
      {!loading && products.length > 0 && (
        <div className="flex items-center gap-4 mb-4 text-xs text-gray-500">
          <span>Showing <strong className="text-gray-800">{filtered.length}</strong> of <strong className="text-gray-800">{products.length}</strong> products</span>
          {searchQuery && <span>· Search: "<strong>{searchQuery}</strong>"</span>}
          {filterCategory !== 'all' && <span>· Category filtered</span>}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-16 text-gray-400 gap-3">
            <Loader2 size={32} className="animate-spin text-[#002440]" />
            <p className="text-sm">Sare products load ho rahe hain...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <PackageOpen size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">
              {searchQuery || filterCategory !== 'all'
                ? 'Koi product nahi mila'
                : 'Abhi koi product nahi. Pehla product banao!'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Image</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map(p => (
                    <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="w-11 h-11 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          {p.images?.[0]?.url
                            ? <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-gray-300 text-[10px]">No img</div>
                          }
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-800 text-sm">{p.name}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-sm">{getCatName(p)}</td>
                      <td className="px-4 py-3 text-[#002440] font-bold text-sm">₨{p.price.toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`font-semibold ${p.stock === 0 ? 'text-red-500' : p.stock <= 5 ? 'text-amber-500' : 'text-gray-700'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {p.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Link href={`/admin/products/${p._id}`}
                            className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600" title="Edit">
                            <Edit2 size={15} />
                          </Link>
                          <button onClick={() => handleDelete(p._id, p.name)} disabled={deletingId === p._id}
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-500" title="Delete">
                            {deletingId === p._id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="sm:hidden divide-y divide-gray-100">
              {filtered.map(p => (
                <div key={p._id} className="flex items-center gap-3 px-4 py-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                    {p.images?.[0]?.url
                      ? <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-gray-300 text-[10px]">No img</div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm truncate">{p.name}</p>
                    <p className="text-xs text-gray-400 truncate">{getCatName(p)}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs font-bold text-[#002440]">₨{p.price.toLocaleString()}</span>
                      <span className={`text-xs ${p.stock === 0 ? 'text-red-500' : 'text-gray-400'}`}>Stock: {p.stock}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.isActive ? 'Active' : 'Off'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Link href={`/admin/products/${p._id}`}
                      className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600">
                      <Edit2 size={15} />
                    </Link>
                    <button onClick={() => handleDelete(p._id, p.name)} disabled={deletingId === p._id}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-500">
                      {deletingId === p._id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Footer count */}
      {!loading && filtered.length > 0 && (
        <p className="text-center text-xs text-gray-400 mt-4">
          {filtered.length} products shown
        </p>
      )}
    </div>
  )
}