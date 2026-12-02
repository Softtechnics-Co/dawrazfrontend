'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { adminGetCategories, adminCreateProduct, adminUpdateProduct, ProductWithMeta } from '@/lib/api'
import { compressImage } from '@/lib/compressImage'
import { ImageIcon, Loader2, Check, X, Plus, Tag, Trash2, RotateCcw, GripVertical } from 'lucide-react'
import dynamic from 'next/dynamic'
import 'react-quill-new/dist/quill.snow.css'

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false })

interface ProductFormProps {
  product?: ProductWithMeta
  productId?: string
}

interface RawCat { _id: string; name: string; parentCategory?: any }

interface SizeEntry {
  size:          string
  price:         number
  originalPrice: number
  stock:         number
  sku:           string
}

interface ColourEntry {
  name:  string
  image: string
  stock: number
}

interface UnifiedImage {
  id:        string
  url:       string
  publicId:  string
  file?:     File
  isNew:     boolean
}

interface FormState {
  name:          string
  slug:          string
  description:   string
  price:         number | ''
  originalPrice: number | ''
  stock:         number | ''
  categoryId:    string
  sku:           string
  isActive:      boolean
  isOnSale:      boolean
  isPopular:     boolean
}

function generateSKU(name: string): string {
  const prefix = name.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 3) || 'PRD'
  const rand   = Math.random().toString(36).toUpperCase().slice(2, 7)
  return `${prefix}-${rand}`
}

function decodeHtml(html: string): string {
  if (typeof window === 'undefined') return html
  const txt = document.createElement('textarea')
  txt.innerHTML = html
  return txt.value
}

function buildUnifiedImages(product?: ProductWithMeta): UnifiedImage[] {
  if (!product) return []
  const raw: any[] = (product as any)._rawImages?.length
    ? (product as any)._rawImages
    : product.images?.length
      ? product.images
      : product.image ? [product.image] : []

  return raw.map((img: any, i: number) => {
    const url      = typeof img === 'string' ? img : img.url || ''
    const publicId = typeof img === 'string' ? '' : img.publicId || ''
    return { id: `existing-${i}-${publicId || url.slice(-8)}`, url, publicId, isNew: false }
  })
}

function normalizeIncomingColours(raw: any): ColourEntry[] {
  if (!Array.isArray(raw)) return []
  return raw.map((c: any) =>
    typeof c === 'string'
      ? { name: c, image: '', stock: 0 }
      : { name: c.name || '', image: c.image || '', stock: c.stock || 0 }
  )
}

const DRAFT_KEY = 'dawraz_product_draft'

const SIZE_PRESETS   = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'Free Size']
const COLOUR_PRESETS = ['black','white','red','blue','green','yellow','pink','purple','orange','gray','navy','beige','brown','gold','silver']
const COLOUR_MAP: Record<string, string> = {
  red: '#ef4444', blue: '#3b82f6', green: '#22c55e', black: '#111827',
  white: '#e5e7eb', yellow: '#eab308', pink: '#ec4899', purple: '#a855f7',
  orange: '#f97316', gray: '#6b7280', brown: '#92400e', navy: '#1e3a5f',
  beige: '#d4b483', gold: '#d4a017', silver: '#9ca3af',
}

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ align: [] }],
    ['blockquote'],
    ['clean'],
  ],
}
const QUILL_FORMATS = ['header','bold','italic','underline','strike','list','bullet','align','blockquote']

function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-sm font-semibold text-dawraz-charcoal mb-1">{children}</label>
}

/* ── Sortable Image Thumbnail ── */
function SortableImage({
  img, index, onRemove,
}: {
  img: UnifiedImage
  index: number
  onRemove: () => void
}) {
  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging: isSelfDragging,
  } = useSortable({ id: img.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSelfDragging ? 0.35 : 1,
    zIndex: isSelfDragging ? 50 : 'auto' as any,
    touchAction: 'none' as any, // ✅ FIX: mobile browser ka scroll gesture drag ko hijack na kare
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-gray-200 group select-none flex-shrink-0"
    >
      <img src={img.url} alt="" className="w-full h-full object-cover pointer-events-none" />
      <div
        {...attributes}
        {...listeners}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        title="Drag to reorder"
      />
      <div className="absolute top-1 left-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <div className="bg-black/50 rounded p-0.5">
          <GripVertical size={11} className="text-white" />
        </div>
      </div>
      <button
        type="button"
        onClick={e => { e.stopPropagation(); onRemove() }}
        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity z-10"
      >
        <X size={11} />
      </button>
      {index === 0 && (
        <span className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs text-center py-0.5 pointer-events-none">
          Main
        </span>
      )}
    </div>
  )
}

function DragPreview({ img }: { img: UnifiedImage }) {
  return (
    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border-2 border-[#0D2440] shadow-2xl rotate-3 scale-105">
      <img src={img.url} alt="" className="w-full h-full object-cover" />
    </div>
  )
}

export default function ProductForm({ product, productId }: ProductFormProps) {
  const router  = useRouter()
  const searchParams = useSearchParams()
  // ✅ NEW: '?fresh=true' wale link se aane par draft ko IGNORE karo — hamesha
  // blank form. Bina is param ke (plain /admin/products/new) aane par draft
  // (agar mojood hai) khud restore ho jayegi — isi ko "Draft" link/button ke
  // liye use karein (bina ?fresh=true ke).
  const forceFresh = searchParams.get('fresh') === 'true'
  const fileRef = useRef<HTMLInputElement>(null)
  const isEdit  = !!(product?.id || productId)

  const [categories,    setCategories]    = useState<RawCat[]>([])
  const [draftRestored, setDraftRestored] = useState(false)
  const [saving,        setSaving]        = useState(false)
  const [compressing,   setCompressing]   = useState(false)
  const [error,         setError]         = useState('')

  const [images,        setImages]        = useState<UnifiedImage[]>(() => buildUnifiedImages(product))
  const [deletedPubIds, setDeletedPubIds] = useState<string[]>([])
  const [activeImg,     setActiveImg]     = useState<UnifiedImage | null>(null)

  const [form, setForm] = useState<FormState>({
    name:          product?.name          || '',
    slug:          product?.slug          || '',
    description:   product?.description   ? decodeHtml(product.description) : '',
    price:         product?.price         !== undefined ? product.price : '',
    originalPrice: product?.originalPrice !== undefined ? product.originalPrice : '',
    stock:         isEdit && product?.stock !== undefined ? product.stock : '',
    categoryId:    product?.categoryId    || '',
    sku:           product?.sku           || '',
    isActive:      product?.isActive      !== undefined ? product.isActive : true,
    isOnSale:      product?.isOnSale      === true,
    isPopular:     product?.isPopular     === true,
  })

  const [sizes, setSizes] = useState<SizeEntry[]>(
    product?.sizes
      ? (product.sizes as any[]).map((s: any) =>
          typeof s === 'string'
            ? { size: s, price: product.price || 0, originalPrice: product.originalPrice || 0, stock: 0, sku: '' }
            : { size: s.size, price: s.price || 0, originalPrice: s.originalPrice || 0, stock: s.stock ?? 0, sku: s.sku || '' }
        )
      : []
  )
  const [customSize,  setCustomSize]  = useState<SizeEntry>({ size: '', price: 0, originalPrice: 0, stock: 0, sku: '' })
  const [colours,     setColours]     = useState<ColourEntry[]>(normalizeIncomingColours(product?.colours))
  const [colourInput, setColourInput] = useState('')

  // ✅ FIX: TouchSensor hata diya — PointerSensor akela mouse + touch dono
  // handle kar leta hai modern browsers mein. Dono sensors ek sath use karne
  // se touch pe conflict hota tha (dono ek hi touch event capture karne ki
  // koshish karte thay), isi wajah se mobile pe drag start hi nahi hota tha.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { delay: 150, tolerance: 8 } })
  )

  useEffect(() => {
    adminGetCategories().then((cats: any[]) => setCategories(cats)).catch(() => {})

    if (!isEdit) {
      // ✅ NEW: agar 'Add New' button ?fresh=true ke sath link kiya gaya hai,
      // to draft ko bilkul ignore karo — hamesha khali form dikhao.
      if (forceFresh) {
        setForm(p => ({ ...p, sku: generateSKU('') }))
        return
      }
      const saved = localStorage.getItem(DRAFT_KEY)
      if (saved) {
        try {
          const draft = JSON.parse(saved)
          if (!draft.form.sku) draft.form.sku = generateSKU(draft.form.name || '')
          if (draft.form.description) draft.form.description = decodeHtml(draft.form.description)
          setForm(draft.form)
          setSizes(draft.sizes || [])
          setColours(draft.colours || [])
          setImages(draft.images || []) // ✅ NEW: images bhi draft se restore
          setDraftRestored(true)
        } catch {
          setForm(p => ({ ...p, sku: generateSKU('') }))
        }
      } else {
        setForm(p => ({ ...p, sku: generateSKU('') }))
      }
    }
  }, [])

  useEffect(() => {
    if (isEdit) return
    try {
      // ✅ NEW: images bhi draft mein save ho rahi hain — already compressed
      // base64 hain (chhoti size) isliye localStorage mein aasani se fit ho
      // jati hain. 'file' field skip kiya kyunki File object JSON mein
      // serialize nahi ho sakta — submit ke waqt file ki zaroorat bhi nahi
      // (compressed url hi seedha use hoti hai).
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        form, sizes, colours,
        images: images.map(({ id, url, publicId, isNew }) => ({ id, url, publicId, isNew })),
      }))
    } catch {
      // localStorage full ho sakta hai bohot zyada/badi images ki wajah se — silently ignore
    }
  }, [form, sizes, colours, images, isEdit])

  function clearDraft() {
    localStorage.removeItem(DRAFT_KEY)
    setForm({ name: '', slug: '', description: '', price: '', originalPrice: '', stock: '', categoryId: '', sku: generateSKU(''), isActive: true, isOnSale: false, isPopular: false })
    setSizes([])
    setColours([])
    setImages([])
    setDeletedPubIds([])
    setCustomSize({ size: '', price: 0, originalPrice: 0, stock: 0, sku: '' })
    setDraftRestored(false)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target
    const numFields = ['price', 'stock', 'originalPrice']
    if (numFields.includes(name)) {
      setForm(p => ({ ...p, [name]: value === '' ? '' : Number(value) }))
    } else {
      setForm(p => ({ ...p, [name]: value }))
    }
    if (name === 'name') {
      const slug = value.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
      setForm(p => ({ ...p, slug, sku: generateSKU(value) }))
    }
  }

  // ── UPDATED: images ab yahin compress ho jati hain (add karte waqt hi),
  // taake img.url pehle se hi chhoti base64 ho — submit ke waqt dobara
  // process karne ki zaroorat nahi, aur Vercel 4.5MB payload limit se
  // bach jate hain. ──
  async function handleImageAdd(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setCompressing(true)
    setError('')
    try {
      const newImgs: UnifiedImage[] = await Promise.all(
        files.map(async (file, i) => ({
          id:       `new-${Date.now()}-${i}`,
          url:      await compressImage(file), // ✅ compressed base64, not raw
          publicId: '',
          file,
          isNew:    true,
        }))
      )
      setImages(p => [...p, ...newImgs])
    } catch (err: any) {
      setError(err.message || 'Failed to process one or more images')
    } finally {
      setCompressing(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function removeImage(id: string) {
    setImages(p => {
      const img = p.find(x => x.id === id)
      if (img && !img.isNew && img.publicId) {
        setDeletedPubIds(prev => [...prev, img.publicId])
      }
      return p.filter(x => x.id !== id)
    })
  }

  function handleDragStart(event: DragStartEvent) {
    const img = images.find(x => x.id === event.active.id)
    setActiveImg(img || null)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveImg(null)
    const { active, over } = event
    if (!over || active.id === over.id) return
    setImages(p => {
      const oldIdx = p.findIndex(x => x.id === active.id)
      const newIdx = p.findIndex(x => x.id === over.id)
      return arrayMove(p, oldIdx, newIdx)
    })
  }

  function toggleSizePreset(sizeLabel: string) {
    const exists = sizes.some(x => x.size === sizeLabel)
    if (exists) {
      setSizes(p => p.filter(x => x.size !== sizeLabel))
    } else {
      setSizes(p => [...p, { size: sizeLabel, price: 0, originalPrice: 0, stock: 0, sku: '' }])
    }
  }

  function addCustomSize() {
    const s = customSize.size.trim().toUpperCase()
    if (!s) { setError('Size name is required'); return }
    if (sizes.some(x => x.size === s)) { setError(`Size "${s}" already added`); return }
    setSizes(p => [...p, { ...customSize, size: s }])
    setCustomSize({ size: '', price: 0, originalPrice: 0, stock: 0, sku: '' })
    setError('')
  }

  function updateSize(idx: number, field: keyof SizeEntry, value: string | number) {
    setSizes(p => p.map((s, i) => {
      if (i !== idx) return s
      if (field === 'size' || field === 'sku') return { ...s, [field]: String(value) }
      return { ...s, [field]: Number(value) || 0 }
    }))
  }

  function toggleColourPreset(c: string) {
    const exists = colours.some(x => x.name === c)
    if (exists) {
      setColours(p => p.filter(x => x.name !== c))
    } else {
      setColours(p => [...p, { name: c, image: '', stock: 0 }])
    }
  }

  function addColour() {
    const c = colourInput.trim().toLowerCase()
    if (c && !colours.some(x => x.name === c)) {
      setColours(p => [...p, { name: c, image: '', stock: 0 }])
    }
    setColourInput('')
  }

  function removeColour(idx: number) {
    setColours(p => p.filter((_, i) => i !== idx))
  }

  function setColourImage(idx: number, url: string) {
    setColours(p => p.map((c, i) => i === idx ? { ...c, image: url } : c))
  }

  function setColourStock(idx: number, value: string) {
    setColours(p => p.map((c, i) => i === idx ? { ...c, stock: Number(value) || 0 } : c))
  }

  async function handleSubmit() {
    setError('')
    if (!form.name.trim())        { setError('Product name is required'); return }
    if (!form.categoryId)         { setError('Please select a category'); return }
    if (!form.description.trim()) { setError('Description is required'); return }
    if (form.price === '' && sizes.length === 0) { setError('Enter a price or add at least one size'); return }
    if (sizes.some(s => s.price <= 0))           { setError('All sizes must have a price greater than 0'); return }
    if (images.length === 0)                     { setError('At least one image is required'); return }

    try {
      setSaving(true)

      const orderedExisting = images.filter(i => !i.isNew)
      const orderedNew      = images.filter(i =>  i.isNew)
      // ✅ UPDATED: images already compressed ho chuki hain handleImageAdd mein,
      // isliye yahan dobara toBase64 call nahi karna — seedha img.url use karo.
      const newBase64        = orderedNew.map(i => i.url)

      // ✅ FIX: colours wale case mein colours ka total stock use karo
      const coloursTotalStock = colours.reduce((sum, c) => sum + (c.stock || 0), 0)
      const stockValue = colours.length > 0
        ? coloursTotalStock
        : form.stock !== ''
          ? Number(form.stock)
          : (isEdit ? (product?.stock ?? 0) : 0)

      const payload: any = {
        name:        form.name,
        description: form.description,
        isActive:    form.isActive,
        isOnSale:    form.isOnSale,
        isPopular:   form.isPopular,
        sku:         form.sku,
        sizes,
        colours,
        category:    form.categoryId,
        ...(sizes.length === 0 && {
          price:         Number(form.price) || 0,
          originalPrice: form.originalPrice !== '' ? Number(form.originalPrice) : undefined,
          stock:         stockValue,
        }),
        ...(sizes.length > 0 && {
          price: Math.min(...sizes.map(s => s.price)),
          // ✅ FIX: sizes wale case mein bhi stock bhejo
          stock: sizes.reduce((sum, s) => sum + (s.stock || 0), 0),
        }),
      }

      if (isEdit) {
        await adminUpdateProduct(product?.id || productId!, {
          ...payload,
          imageOrder:   orderedExisting.map(i => i.url),
          ...(newBase64.length > 0     ? { newImages:    newBase64      } : {}),
          ...(deletedPubIds.length > 0 ? { deleteImages: deletedPubIds } : {}),
        })
      } else {
        await adminCreateProduct({ ...payload, images: newBase64 })
        localStorage.removeItem(DRAFT_KEY)
      }

      router.push('/admin/products')
      router.refresh()
    } catch (e: any) {
      setError(e.message || 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  const parentCats = categories.filter(c => !c.parentCategory)
  const subCats    = categories.filter(c =>  c.parentCategory)
  const totalStock = sizes.reduce((sum, s) => sum + (s.stock || 0), 0)
  // ✅ colours ka total stock — display ke liye
  const coloursTotalStock = colours.reduce((sum, c) => sum + (c.stock || 0), 0)
  const minPrice   = sizes.length > 0 ? Math.min(...sizes.map(s => s.price)) : null
  const existingImages = images.filter(i => !i.isNew)

  const inp = 'w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#0D2440]'

  return (
    <div className="space-y-5 pb-10">

      <style>{`
        .ql-toolbar.ql-snow { border:1px solid #d1d5db; border-bottom:none; border-radius:8px 8px 0 0; background:#f9fafb; }
        .ql-container.ql-snow { border:1px solid #d1d5db; border-radius:0 0 8px 8px; font-size:14px; min-height:140px; }
        .ql-container.ql-snow:focus-within { border-color:#0D2440; }
        .ql-editor { min-height:140px; color:#374151; }
        .ql-editor.ql-blank::before { color:#9ca3af; font-style:normal; }
        @media (max-width:640px) { .ql-toolbar.ql-snow .ql-formats { margin-bottom:4px; } }
      `}</style>

      {draftRestored && !isEdit && (
        <div className="flex items-center justify-between gap-3 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-center gap-2 text-amber-800 text-xs font-semibold">
            <RotateCcw size={13} className="text-amber-600 shrink-0" />
            Draft restored — continue from where you left off
          </div>
          <button type="button" onClick={clearDraft}
            className="text-xs text-red-500 hover:text-red-700 font-bold underline shrink-0">
            Clear
          </button>
        </div>
      )}

      {/* ── IMAGES ── */}
      <div>
        <Label>Product Images {!isEdit && <span className="text-red-500">*</span>}</Label>
        {images.length > 1 && (
          <p className="text-[10px] text-gray-400 mb-2 flex items-center gap-1">
            <GripVertical size={11} />
            Drag images to reorder · first image = main
          </p>
        )}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={images.map(i => i.id)} strategy={horizontalListSortingStrategy}>
            <div className="flex flex-wrap gap-2 mb-3">
              {images.map((img, idx) => (
                <SortableImage key={img.id} img={img} index={idx} onRemove={() => removeImage(img.id)} />
              ))}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={compressing}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border-2 border-dashed border-[#0D2440]/40 hover:border-[#0D2440] flex flex-col items-center justify-center gap-1 text-[#0D2440]/50 hover:text-[#0D2440] transition-colors flex-shrink-0 disabled:opacity-50"
              >
                {compressing
                  ? <Loader2 size={20} className="animate-spin" />
                  : <Plus size={20} />}
                <span className="text-xs font-medium">{compressing ? 'Processing...' : 'Add'}</span>
              </button>
            </div>
          </SortableContext>
          <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.18,0.67,0.6,1.22)' }}>
            {activeImg && <DragPreview img={activeImg} />}
          </DragOverlay>
        </DndContext>

        <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImageAdd} className="hidden" disabled={compressing} />
        <button type="button" onClick={() => fileRef.current?.click()} disabled={compressing}
          className="flex items-center gap-2 py-2 px-4 border border-[#0D2440] text-[#0D2440] text-sm font-semibold rounded-lg hover:bg-[#0D2440] hover:text-white transition-colors disabled:opacity-50">
          <ImageIcon size={15} /> Choose Images
        </button>
      </div>

      {/* Name + Slug */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label>Product Name <span className="text-red-500">*</span></Label>
          <input type="text" name="name" value={form.name} onChange={handleChange} required
            className={inp} placeholder="e.g., Premium Silk Shirt" />
        </div>
        <div>
          <Label>URL Slug</Label>
          <input type="text" name="slug" value={form.slug} onChange={handleChange}
            className={`${inp} bg-gray-50 text-gray-600`} placeholder="premium-silk-shirt" />
        </div>
      </div>

      {/* SKU */}
      <div>
        <Label><span className="flex items-center gap-1"><Tag size={13} /> SKU</span></Label>
        <div className="flex gap-2">
          <input type="text" name="sku" value={form.sku} onChange={handleChange}
            className="flex-1 min-w-0 px-3 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-gray-600 font-mono text-sm focus:outline-none focus:border-[#0D2440]"
            placeholder="PRD-XXXXX" />
          <button type="button" onClick={() => setForm(p => ({ ...p, sku: generateSKU(form.name) }))}
            className="shrink-0 px-3 py-2 text-xs border border-[#0D2440] text-[#0D2440] rounded-lg hover:bg-[#0D2440] hover:text-white transition-colors font-semibold">
            Regen
          </button>
        </div>
      </div>

      {/* Description */}
      <div>
        <Label>Description <span className="text-red-500">*</span></Label>
        <ReactQuill
          theme="snow"
          value={form.description}
          onChange={value => setForm(p => ({ ...p, description: value }))}
          modules={QUILL_MODULES}
          formats={QUILL_FORMATS}
          placeholder="Material, features, care instructions..."
        />
      </div>

      {/* ── Category + Stock ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label>Category <span className="text-red-500">*</span></Label>
          <select name="categoryId" value={form.categoryId} onChange={handleChange} required
            className={`${inp} bg-white`}>
            <option value="">Select category</option>
            {parentCats.map(cat => (
              <optgroup key={cat._id} label={cat.name}>
                <option value={cat._id}>{cat.name}</option>
                {subCats
                  .filter(s => (s.parentCategory?._id || s.parentCategory) === cat._id)
                  .map(sub => <option key={sub._id} value={sub._id}>↳ {sub.name}</option>)}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Stock field — sizes, colours, ya manual */}
        {sizes.length === 0 && (
          <div>
            <Label>Stock Quantity</Label>
            {colours.length > 0 ? (
              // ✅ Colours se auto-calculated
              <div className={`${inp} bg-gray-50 flex items-center gap-2`}>
                <span className="font-bold text-[#0D2440]">{coloursTotalStock}</span>
                <span className="text-gray-400 text-xs">units (auto from colours)</span>
              </div>
            ) : (
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                min={0}
                className={inp}
                placeholder="Enter stock"
              />
            )}
          </div>
        )}

        {sizes.length > 0 && (
          <div>
            <Label>Total Stock</Label>
            <div className={`${inp} bg-gray-50 flex items-center gap-2`}>
              <span className="font-bold text-[#0D2440]">{totalStock}</span>
              <span className="text-gray-400 text-xs">units (auto from sizes)</span>
            </div>
          </div>
        )}
      </div>

      {/* Base Price */}
      {sizes.length === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>Sale Price (₨) <span className="text-red-500">*</span></Label>
            <input type="number" name="price" value={form.price} onChange={handleChange} min={0}
              className={inp} placeholder="Current selling price" />
          </div>
          <div>
            <Label>Original Price (₨)</Label>
            <input type="number" name="originalPrice" value={form.originalPrice} onChange={handleChange} min={0}
              className={inp} placeholder="e.g. 2000 if on sale" />
          </div>
        </div>
      )}

      {/* Sizes & Pricing */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <p className="text-sm font-semibold text-dawraz-charcoal">Sizes & Pricing</p>
            <p className="text-xs text-gray-400">Click to add/remove · edit inline</p>
          </div>
          {sizes.length > 0 && minPrice !== null && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full shrink-0">
              From ₨{minPrice} · {totalStock} units
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {SIZE_PRESETS.map(s => {
            const isAdded = sizes.some(x => x.size === s)
            return (
              <button key={s} type="button" onClick={() => toggleSizePreset(s)}
                className={`text-xs px-3 py-1.5 rounded-lg border font-semibold transition-all ${
                  isAdded
                    ? 'bg-[#0D2440] text-white border-[#0D2440]'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-[#0D2440] hover:text-[#0D2440]'
                }`}>
                {isAdded ? <span className="flex items-center gap-1"><Check size={10} />{s}</span> : s}
              </button>
            )
          })}
        </div>

        {sizes.length > 0 && (
          <>
            {/* MOBILE cards */}
            <div className="flex flex-col gap-3 mb-4 sm:hidden">
              {sizes.map((s, idx) => {
                const disc = s.originalPrice > 0 && s.price > 0
                  ? Math.round(((s.originalPrice - s.price) / s.originalPrice) * 100) : 0
                const priceError = s.price <= 0
                return (
                  <div key={s.size} className={`border rounded-xl p-3 ${priceError ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white bg-[#0D2440] px-3 py-1 rounded-lg text-sm">{s.size}</span>
                        {disc > 0 && <span className="text-xs bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full">-{disc}%</span>}
                      </div>
                      <button type="button" onClick={() => setSizes(p => p.filter((_, i) => i !== idx))}
                        className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mb-2">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Sale ₨</p>
                        <input type="number" value={s.price || ''} onChange={e => updateSize(idx, 'price', e.target.value)}
                          placeholder="0" min={0}
                          className={`w-full px-2 py-2 border rounded-lg text-sm focus:outline-none focus:border-[#0D2440] ${priceError ? 'border-red-300' : 'border-gray-200'}`} />
                        {priceError && <p className="text-red-500 text-xs mt-0.5">Required</p>}
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Orig ₨</p>
                        <input type="number" value={s.originalPrice || ''} onChange={e => updateSize(idx, 'originalPrice', e.target.value)}
                          placeholder="0" min={0} className="w-full px-2 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440]" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Stock</p>
                        <input type="number" value={s.stock || ''} onChange={e => updateSize(idx, 'stock', e.target.value)}
                          placeholder="0" min={0} className="w-full px-2 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440]" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">SKU</p>
                        <input value={s.sku} onChange={e => updateSize(idx, 'sku', e.target.value)}
                          placeholder="e.g. SHT-M" className="w-full px-2 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440]" />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* DESKTOP table */}
            <div className="hidden sm:block border border-gray-200 rounded-xl overflow-hidden mb-4">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 w-20">Size</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Sale ₨</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Orig ₨</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Stock</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">SKU</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Disc</th>
                    <th className="px-3 py-2 w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sizes.map((s, idx) => {
                    const disc = s.originalPrice > 0 && s.price > 0
                      ? Math.round(((s.originalPrice - s.price) / s.originalPrice) * 100) : 0
                    const priceError = s.price <= 0
                    return (
                      <tr key={s.size} className={`hover:bg-gray-50 transition-colors ${priceError ? 'bg-red-50' : ''}`}>
                        <td className="px-3 py-2">
                          <span className="font-bold text-white bg-[#0D2440] px-2.5 py-1 rounded-lg text-xs">{s.size}</span>
                        </td>
                        <td className="px-3 py-2">
                          <input type="number" value={s.price || ''} onChange={e => updateSize(idx, 'price', e.target.value)}
                            placeholder="0" min={0}
                            className={`w-24 px-2 py-1.5 border rounded-lg text-sm focus:outline-none focus:border-[#0D2440] ${priceError ? 'border-red-300 bg-red-50' : 'border-gray-200'}`} />
                          {priceError && <p className="text-red-500 text-xs mt-0.5">Required</p>}
                        </td>
                        <td className="px-3 py-2">
                          <input type="number" value={s.originalPrice || ''} onChange={e => updateSize(idx, 'originalPrice', e.target.value)}
                            placeholder="0" min={0} className="w-24 px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440]" />
                        </td>
                        <td className="px-3 py-2">
                          <input type="number" value={s.stock || ''} onChange={e => updateSize(idx, 'stock', e.target.value)}
                            placeholder="0" min={0} className="w-20 px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440]" />
                        </td>
                        <td className="px-3 py-2">
                          <input value={s.sku} onChange={e => updateSize(idx, 'sku', e.target.value)}
                            placeholder="SKU" className="w-24 px-2 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440]" />
                        </td>
                        <td className="px-3 py-2">
                          {disc > 0 && <span className="text-xs bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full">-{disc}%</span>}
                        </td>
                        <td className="px-3 py-2">
                          <button type="button" onClick={() => setSizes(p => p.filter((_, i) => i !== idx))}
                            className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Custom size input */}
        <div className="border border-dashed border-gray-300 rounded-xl p-3 bg-gray-50">
          <p className="text-xs text-gray-500 font-semibold mb-2">Add Custom Size</p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <input value={customSize.size}
              onChange={e => setCustomSize(p => ({ ...p, size: e.target.value.toUpperCase() }))}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomSize())}
              placeholder="Size (e.g. 44)"
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440] bg-white" />
            <input type="number" value={customSize.price || ''} onChange={e => setCustomSize(p => ({ ...p, price: Number(e.target.value) }))}
              placeholder="Sale ₨" min={0} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440] bg-white" />
            <input type="number" value={customSize.originalPrice || ''} onChange={e => setCustomSize(p => ({ ...p, originalPrice: Number(e.target.value) }))}
              placeholder="Orig ₨" min={0} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440] bg-white" />
            <input type="number" value={customSize.stock || ''} onChange={e => setCustomSize(p => ({ ...p, stock: Number(e.target.value) }))}
              placeholder="Stock" min={0} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440] bg-white" />
            <input value={customSize.sku} onChange={e => setCustomSize(p => ({ ...p, sku: e.target.value }))}
              placeholder="SKU" className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440] bg-white" />
          </div>
          <button type="button" onClick={addCustomSize}
            className="mt-2 px-4 py-1.5 bg-[#0D2440] text-white text-xs font-bold rounded-lg hover:bg-[#1a3a5c] transition-colors">
            + Add Custom Size
          </button>
        </div>
      </div>

      {/* Colours */}
      <div>
        <Label>Colours</Label>
        <div className="flex flex-wrap gap-2 mb-2">
          {COLOUR_PRESETS.map(c => {
            const isAdded = colours.some(x => x.name === c)
            return (
              <button key={c} type="button" onClick={() => toggleColourPreset(c)} title={c}
                className={`w-8 h-8 rounded-full border-2 transition-all ${isAdded ? 'border-[#0D2440] scale-110 shadow-md' : 'border-gray-200 hover:border-gray-400'}`}
                style={{ backgroundColor: COLOUR_MAP[c] || c }} />
            )
          })}
        </div>
        <div className="flex gap-2 mb-3">
          <input value={colourInput} onChange={e => setColourInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addColour())}
            placeholder="Custom colour name"
            className="flex-1 min-w-0 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440]" />
          <button type="button" onClick={addColour}
            className="shrink-0 px-4 py-2 bg-[#0D2440] hover:bg-[#1a3a5c] text-white text-xs font-bold rounded-lg transition-colors">Add</button>
        </div>

        {colours.length > 0 && (
          <div className="space-y-2">
            {/* ✅ Colours total stock summary */}
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
              <span className="text-xs text-gray-500 font-semibold">Total colour stock:</span>
              <span className="text-sm font-bold text-[#0D2440]">{coloursTotalStock}</span>
              <span className="text-xs text-gray-400">units</span>
            </div>

            {colours.map((c, idx) => (
              <div key={c.name} className="border border-gray-200 rounded-xl p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="flex items-center gap-2 text-sm font-semibold text-dawraz-charcoal">
                    <span className="w-4 h-4 rounded-full border border-gray-200 inline-block shrink-0" style={{ backgroundColor: COLOUR_MAP[c.name] || c.name }} />
                    {c.name}
                  </span>
                  <button type="button" onClick={() => removeColour(idx)} className="text-gray-400 hover:text-red-500">
                    <X size={14} />
                  </button>
                </div>

                {existingImages.length > 0 ? (
                  <div className="flex gap-2 overflow-x-auto pb-1 mb-2">
                    {existingImages.map(img => (
                      <button key={img.id} type="button" onClick={() => setColourImage(idx, img.url)}
                        className={`w-12 h-12 rounded-lg overflow-hidden border-2 flex-shrink-0 ${c.image === img.url ? 'border-[#0D2440]' : 'border-gray-200'}`}>
                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-gray-400 mb-2">
                    Save product images first — then edit this product to assign a photo for this colour.
                  </p>
                )}

                <input type="number" value={c.stock || ''} onChange={e => setColourStock(idx, e.target.value)}
                  placeholder="Stock for this colour" min={0}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0D2440]" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Toggle */}
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setForm(p => ({ ...p, isActive: !p.isActive }))}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.isActive ? 'bg-[#0D2440]' : 'bg-gray-300'}`}>
          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
        <span className="text-sm font-semibold text-dawraz-charcoal">
          {form.isActive ? 'Active (visible on store)' : 'Inactive (hidden from store)'}
        </span>
      </div>

      {/* On Sale aur Popular Products ab sirf /admin/sale-products aur
          /admin/popular-products se manage hote hain — yahan se hata diya,
          lekin form.isOnSale / form.isPopular state mein maujood values
          save call ke saath jaati rehti hain taake edit karte waqt status change na ho */}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          <X size={16} className="shrink-0 mt-0.5" /> <span>{error}</span>
        </div>
      )}

      {/* Submit */}
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={handleSubmit} disabled={saving || compressing}
          className="flex-1 flex items-center justify-center gap-2 bg-[#0D2440] hover:bg-[#1a3a5c] disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors text-sm">
          {saving
            ? <><Loader2 size={17} className="animate-spin" /> Saving...</>
            : <><Check size={17} />{isEdit ? 'Update Product' : 'Create Product'}</>}
        </button>
        <button type="button" onClick={() => router.push('/admin/products')}
          className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 font-bold py-3 rounded-xl transition-colors text-sm">
          Cancel
        </button>
      </div>
    </div>
  )
}