'use client'

import Link from 'next/link'
import { useState, useEffect, useCallback, useRef } from 'react'
import { adminGetCategories, adminDeleteCategory, adminReorderCategories } from '@/lib/api'
import { Plus, Edit2, Trash2, Loader2, FolderOpen, ChevronRight, GripVertical, RefreshCw } from 'lucide-react'

interface RawCategory {
  _id: string
  name: string
  slug: string
  image?: { url: string }
  isActive: boolean
  parentCategory?: { _id: string; name: string } | null
  order?: number
}

const CACHE_KEY = 'dawraz_cats_v4'

function readCache(): RawCategory[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return []
    const d = JSON.parse(raw)
    return Array.isArray(d) ? d : []
  } catch { return [] }
}

function writeCache(data: RawCategory[]) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)) } catch {}
}

function buildMaps(data: RawCategory[]) {
  const parents = data.filter(c => !c.parentCategory)
  const subs = data.filter(c => c.parentCategory)
  const map: Record<string, RawCategory[]> = {}
  subs.forEach(s => {
    const pid = (s.parentCategory as any)?._id
    if (pid) { if (!map[pid]) map[pid] = []; map[pid].push(s) }
  })
  return { parents, map }
}

/* ── Simple drag-drop hook ── */
function useDragSort<T extends { _id: string }>(
  items: T[],
  onReorder: (newItems: T[]) => void
) {
  const dragIdx = useRef<number | null>(null)
  const dragOverIdx = useRef<number | null>(null)

  function onDragStart(e: React.DragEvent, idx: number) {
    dragIdx.current = idx
    e.dataTransfer.effectAllowed = 'move'
    // Add a small delay so the ghost image renders
    setTimeout(() => {
      const el = e.target as HTMLElement
      el.style.opacity = '0.4'
    }, 0)
  }

  function onDragEnd(e: React.DragEvent) {
    const el = e.target as HTMLElement
    el.style.opacity = '1'
    if (dragIdx.current !== null && dragOverIdx.current !== null && dragIdx.current !== dragOverIdx.current) {
      const newItems = [...items]
      const [moved] = newItems.splice(dragIdx.current, 1)
      newItems.splice(dragOverIdx.current, 0, moved)
      onReorder(newItems)
    }
    dragIdx.current = null
    dragOverIdx.current = null
  }

  function onDragOver(e: React.DragEvent, idx: number) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    dragOverIdx.current = idx
  }

  return { onDragStart, onDragEnd, onDragOver }
}

/* ── Category Row ── */
function CategoryRow({
  category, subs, onDelete, deletingId,
  dragProps, isDraggingOver,
  onSubReorder,
}: {
  category: RawCategory
  subs: RawCategory[]
  onDelete: (id: string, name: string) => void
  deletingId: string | null
  dragProps: {
    draggable: boolean
    onDragStart: (e: React.DragEvent) => void
    onDragEnd: (e: React.DragEvent) => void
    onDragOver: (e: React.DragEvent) => void
  }
  isDraggingOver: boolean
  onSubReorder: (newSubs: RawCategory[]) => void
}) {
  const [localSubs, setLocalSubs] = useState(subs)
  useEffect(() => setLocalSubs(subs), [subs])

  const subDrag = useDragSort(localSubs, (newSubs) => {
    setLocalSubs(newSubs)
    onSubReorder(newSubs)
    adminReorderCategories(newSubs.map(s => s._id), 'sub', category._id).catch(console.error)
  })

  return (
    <div
      className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-all ${isDraggingOver ? 'border-[#002440] shadow-md' : 'border-gray-200'}`}
    >
      {/* Parent row */}
      <div
        {...dragProps}
        className="flex items-center px-3 py-3 gap-3 cursor-default"
      >
        <div className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 flex-shrink-0 p-1">
          <GripVertical size={18} />
        </div>
        <div className="w-11 h-11 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
          {category.image?.url
            ? <img src={category.image.url} alt={category.name} className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center"><FolderOpen size={20} className="text-gray-300" /></div>}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-gray-800 truncate">{category.name}</p>
          <p className="text-xs text-gray-400">/{category.slug}</p>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${category.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
          {category.isActive ? 'Active' : 'Inactive'}
        </span>
        {localSubs.length > 0 && (
          <span className="px-2 py-0.5 rounded-full text-xs bg-blue-50 text-blue-600 font-semibold flex-shrink-0">
            {localSubs.length} sub
          </span>
        )}
        <div className="flex items-center gap-1 flex-shrink-0">
          <Link href={`/admin/categories/${category._id}`}
            className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-500 transition-colors">
            <Edit2 size={15} />
          </Link>
          <button onClick={() => onDelete(category._id, category.name)}
            disabled={deletingId === category._id}
            className="p-1.5 hover:bg-red-50 rounded-lg text-red-500 transition-colors disabled:opacity-50">
            {deletingId === category._id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
          </button>
        </div>
      </div>

      {/* Sub-categories */}
      {localSubs.map((sub, si) => (
        <div
          key={sub._id}
          draggable
          onDragStart={e => subDrag.onDragStart(e, si)}
          onDragEnd={subDrag.onDragEnd}
          onDragOver={e => subDrag.onDragOver(e, si)}
          className="flex items-center px-3 py-2.5 gap-3 bg-gray-50 border-t border-gray-100 cursor-default"
        >
          <div className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-400 flex-shrink-0 p-1">
            <GripVertical size={15} />
          </div>
          <ChevronRight size={13} className="text-gray-300 flex-shrink-0" />
          <div className="w-9 h-9 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
            {sub.image?.url
              ? <img src={sub.image.url} alt={sub.name} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center"><FolderOpen size={15} className="text-gray-300" /></div>}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-700 text-sm truncate">{sub.name}</p>
            <p className="text-xs text-gray-400">/{sub.slug}</p>
          </div>
          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${sub.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
            {sub.isActive ? 'Active' : 'Inactive'}
          </span>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Link href={`/admin/categories/${sub._id}`}
              className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-500 transition-colors">
              <Edit2 size={14} />
            </Link>
            <button onClick={() => onDelete(sub._id, sub.name)}
              disabled={deletingId === sub._id}
              className="p-1.5 hover:bg-red-50 rounded-lg text-red-500 transition-colors disabled:opacity-50">
              {deletingId === sub._id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── Main Page ── */
export default function CategoriesPage() {
  const cached = readCache()
  const init = buildMaps(cached)

  const [parents,    setParents]    = useState<RawCategory[]>(init.parents)
  const [subsMap,    setSubsMap]    = useState<Record<string, RawCategory[]>>(init.map)
  const [allData,    setAllData]    = useState<RawCategory[]>(cached)
  const [loading,    setLoading]    = useState(cached.length === 0)
  const [refreshing, setRefreshing] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [search,     setSearch]     = useState('')
  const [error,      setError]      = useState('')
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [dragOver,   setDragOver]   = useState<number | null>(null)

  const applyData = useCallback((data: RawCategory[]) => {
    const { parents: p, map } = buildMaps(data)
    setParents(p)
    setSubsMap(map)
    setAllData(data)
    writeCache(data)
  }, [])

  const fetchFresh = useCallback(async (silent = false) => {
    if (!silent) setLoading(true); else setRefreshing(true)
    try {
      const data = await adminGetCategories()
      applyData(data)
    } catch (e: any) {
      if (!silent) setError(e.message || 'Load error')
    } finally {
      setLoading(false); setRefreshing(false)
    }
  }, [applyData])

  useEffect(() => {
    fetchFresh(cached.length > 0)
  }, [])

  async function handleDelete(id: string, name: string) {
    if (!confirm(`"${name}" delete karna chahte ho?`)) return
    try {
      setDeletingId(id)
      await adminDeleteCategory(id)
      applyData(allData.filter(c => c._id !== id))
    } catch (e: any) { setError(e.message) }
    finally { setDeletingId(null) }
  }

  /* ── Parent drag sort ── */
  const dragIdx     = useRef<number | null>(null)
  const dragOverIdx = useRef<number | null>(null)

  function onParentDragStart(e: React.DragEvent, idx: number) {
    dragIdx.current = idx
    e.dataTransfer.effectAllowed = 'move'
    setTimeout(() => { (e.target as HTMLElement).style.opacity = '0.4' }, 0)
  }

  function onParentDragEnd(e: React.DragEvent) {
    ;(e.target as HTMLElement).style.opacity = '1'
    setDragOver(null)
    if (dragIdx.current !== null && dragOverIdx.current !== null && dragIdx.current !== dragOverIdx.current) {
      const reordered = [...parents]
      const [moved] = reordered.splice(dragIdx.current, 1)
      reordered.splice(dragOverIdx.current, 0, moved)
      setParents(reordered)
      const newAll = [...reordered, ...allData.filter(c => c.parentCategory)]
      writeCache(newAll); setAllData(newAll)
      setSaveStatus('saving')
      adminReorderCategories(reordered.map(c => c._id), 'parent')
        .then(() => { setSaveStatus('saved'); setTimeout(() => setSaveStatus('idle'), 2000) })
        .catch(() => setSaveStatus('idle'))
    }
    dragIdx.current = null; dragOverIdx.current = null
  }

  function onParentDragOver(e: React.DragEvent, idx: number) {
    e.preventDefault()
    dragOverIdx.current = idx
    setDragOver(idx)
  }

  const filtered = parents.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-gray-500 text-sm mt-0.5">⠿ icon pakad ke drag karo reorder karne ke liye</p>
        </div>
        <div className="flex items-center gap-2">
          {saveStatus === 'saving' && <span className="text-xs text-gray-400 flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> Saving...</span>}
          {saveStatus === 'saved'  && <span className="text-xs text-green-600 font-semibold">✓ Saved</span>}
          <button onClick={() => fetchFresh(false)} disabled={loading || refreshing}
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors" title="Refresh">
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          </button>
          <Link href="/admin/categories/new"
            className="flex items-center gap-1.5 bg-[#002440] hover:bg-[#001828] text-white font-bold py-2 px-4 rounded-xl text-sm transition-colors">
            <Plus size={16} /> Add Category
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error} <button onClick={() => setError('')} className="ml-2 underline">Dismiss</button>
        </div>
      )}

      <div className="mb-5">
        <input type="text" placeholder="Search categories..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-[#002440] bg-white shadow-sm text-sm" />
      </div>

      {refreshing && (
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
          <Loader2 size={11} className="animate-spin" /> Refreshing...
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <Loader2 size={28} className="animate-spin mr-3" /> Loading...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 text-center text-gray-400">
          <FolderOpen size={40} className="mx-auto mb-3 opacity-30" />
          {search ? `"${search}" nahi mila` : 'Koi category nahi. Add karo!'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((parent, idx) => (
            <CategoryRow
              key={parent._id}
              category={parent}
              subs={subsMap[parent._id] || []}
              onDelete={handleDelete}
              deletingId={deletingId}
              dragProps={{
                draggable: true,
                onDragStart: e => onParentDragStart(e, idx),
                onDragEnd: onParentDragEnd,
                onDragOver: e => onParentDragOver(e, idx),
              }}
              isDraggingOver={dragOver === idx}
              onSubReorder={newSubs => {
                setSubsMap(prev => ({ ...prev, [parent._id]: newSubs }))
                const newAll = [...parents, ...Object.entries({ ...subsMap, [parent._id]: newSubs }).flatMap(([, s]) => s)]
                writeCache(newAll); setAllData(newAll)
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}