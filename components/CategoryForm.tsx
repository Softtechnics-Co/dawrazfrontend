'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Category } from '@/lib/types'
import { adminCreateCategory, adminUpdateCategory, adminGetCategories } from '@/lib/api'
import { ImageIcon, Loader2, Check, X } from 'lucide-react'

interface CategoryFormProps {
  category?: Category & { _id?: string }
  categoryId?: string
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function CategoryForm({ category, categoryId }: CategoryFormProps) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [allCategories, setAllCategories] = useState<Category[]>([])
  const [formData, setFormData] = useState({
    name:           category?.name || '',
    slug:           category?.slug || '',
    parentCategory: category?.parentCategory?.id || '',
  })
  const [imageFile,    setImageFile]    = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>(category?.image || '')
  const [saving,       setSaving]       = useState(false)
  const [error,        setError]        = useState('')

  useEffect(() => {
    adminGetCategories().then((cats: any[]) => {
      const mapped: Category[] = cats
        .filter((c: any) => {
          const id = c._id || c.id
          return id !== (category?.id || categoryId) && !c.parentCategory
        })
        .map((c: any) => ({
          id:          c._id || c.id,
          name:        c.name,
          slug:        c.slug,
          image:       c.image?.url || '',
          description: '',
          order:       0,
          parentCategory: null,
        }))
      setAllCategories(mapped)
    }).catch(() => {})
  }, [category?.id, categoryId])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (name === 'name') {
      const slug = value.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
      setFormData(prev => ({ ...prev, slug }))
    }
  }

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    const b64 = await fileToBase64(file)
    setImagePreview(b64)
  }

  async function handleSubmit() {
    if (!formData.name.trim()) { setError('Name zaroori hai'); return }
    try {
      setSaving(true)
      setError('')
      const body: any = {
        name:           formData.name.trim(),
        isActive:       true,
        parentCategory: formData.parentCategory || null,
      }
      if (imageFile) {
        body.image = await fileToBase64(imageFile)
      }
      if (category?.id || categoryId) {
        await adminUpdateCategory(category?.id || categoryId!, body)
      } else {
        await adminCreateCategory(body)
      }

      // Revalidate frontend pages so changes reflect immediately
      try {
        const BASE = (process.env.NEXT_PUBLIC_BASE_URL || window.location.origin)
        await fetch(BASE + '/api/revalidate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
      } catch {}

      router.push('/admin/categories')
      router.refresh()
    } catch (e: any) {
      setError(e.message || 'Kuch galat hua')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* Image Upload */}
      <div>
        <label className="block text-sm font-semibold text-dawraz-charcoal mb-2">
          Category Image
        </label>
        <div
          onClick={() => fileRef.current?.click()}
          className="relative w-full max-w-xs aspect-square rounded-xl overflow-hidden
                     border-2 border-dashed border-dawraz-gold/50 cursor-pointer
                     hover:border-dawraz-gold transition-colors bg-gray-50
                     flex items-center justify-center"
        >
          {imagePreview ? (
            <>
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-lg">
                Change karo
              </div>
            </>
          ) : (
            <div className="text-center text-gray-400 p-4">
              <ImageIcon size={36} className="mx-auto mb-2 text-dawraz-gold/40" />
              <p className="text-sm font-medium">Image select karo</p>
              <p className="text-xs mt-1">JPG, PNG, WEBP</p>
            </div>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="mt-2 flex items-center gap-2 py-2 px-4 border border-dawraz-gold
                     text-dawraz-gold text-sm font-semibold rounded-lg
                     hover:bg-dawraz-gold hover:text-white transition-colors"
        >
          <ImageIcon size={16} />
          {imagePreview ? 'Image Change Karo' : 'Image Choose Karo'}
        </button>
      </div>

      {/* Name */}
      <div>
        <label className="block text-sm font-semibold text-dawraz-charcoal mb-2">
          Category Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text" name="name" value={formData.name} onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold"
          placeholder="e.g., Formal Wear"
        />
      </div>

      {/* Slug */}
      <div>
        <label className="block text-sm font-semibold text-dawraz-charcoal mb-2">
          URL Slug <span className="text-gray-400 font-normal">(auto-generated)</span>
        </label>
        <input
          type="text" name="slug" value={formData.slug} onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-600 focus:outline-none focus:border-dawraz-gold"
          placeholder="e.g., formal-wear"
        />
      </div>

      {/* Parent Category */}
      <div>
        <label className="block text-sm font-semibold text-dawraz-charcoal mb-2">
          Parent Category <span className="text-gray-400 font-normal">(sub-category banane ke liye)</span>
        </label>
        <select
          name="parentCategory" value={formData.parentCategory} onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold bg-white"
        >
          <option value="">— Top-level category (koi parent nahi) —</option>
          {allCategories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <p className="text-xs text-gray-500 mt-1">
          Koi parent select karo to yeh us category ki sub-category ban jayegi.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          <X size={16} />{error}
        </div>
      )}

      <div className="flex gap-4 pt-2">
        <button
          type="button" onClick={handleSubmit} disabled={saving}
          className="flex-1 flex items-center justify-center gap-2
                     bg-dawraz-gold hover:bg-dawraz-gold-dark disabled:opacity-60
                     text-white font-bold py-2.5 rounded-xl transition-colors"
        >
          {saving ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : <><Check size={18} />{category ? 'Update Karo' : 'Category Banao'}</>}
        </button>
        <button
          type="button" onClick={() => router.push('/admin/categories')}
          className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 font-bold py-2.5 rounded-xl transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}