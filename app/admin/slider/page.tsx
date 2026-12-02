'use client'

import { useEffect, useState, useRef } from 'react'
import {
  Trash2, Plus, Edit2, X, Check,
  Loader2, ImageIcon, ToggleLeft, ToggleRight
} from 'lucide-react'

const BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://dawrazbackend.vercel.app').replace(/\/$/, '')

interface Slider {
  _id: string
  image: { url: string; publicId: string }
  heading1:   string
  heading2:   string
  heading3:   string
  buttonText: string
  buttonLink: string
  isActive:   boolean
  order:      number
  createdAt:  string
}

interface SliderForm {
  heading1: string; heading2: string; heading3: string
  buttonText: string; buttonLink: string; order: number; isActive: boolean
}

const EMPTY: SliderForm = {
  heading1: '', heading2: '', heading3: '',
  buttonText: 'Shop Now', buttonLink: '/', order: 0, isActive: true,
}

function getToken() {
  if (typeof window === 'undefined') return ''
  return localStorage.getItem('token') || ''
}

async function api(path: string, opts: RequestInit = {}) {
  const res  = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}`, ...(opts.headers || {}) },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Error')
  return data
}

function toBase64(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = rej
    r.readAsDataURL(file)
  })
}

export default function SliderAdminPage() {
  const [sliders,     setSliders]     = useState<Slider[]>([])
  const [loading,     setLoading]     = useState(true)
  const [showForm,    setShowForm]    = useState(false)
  const [editId,      setEditId]      = useState<string | null>(null)
  const [form,        setForm]        = useState<SliderForm>(EMPTY)
  const [imageFile,   setImageFile]   = useState<File | null>(null)
  const [imgPreview,  setImgPreview]  = useState('')
  const [uploading,   setUploading]   = useState(false)
  const [deletingId,  setDeletingId]  = useState<string | null>(null)
  const [togglingId,  setTogglingId]  = useState<string | null>(null)
  const [error,       setError]       = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  async function load() {
    try {
      setLoading(true)
      const d = await api('/api/admin/slider')
      setSliders(d.sliders || [])
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  function openAdd() { setEditId(null); setForm(EMPTY); setImageFile(null); setImgPreview(''); setError(''); setShowForm(true) }
  function openEdit(s: Slider) {
    setEditId(s._id)
    setForm({ heading1: s.heading1, heading2: s.heading2, heading3: s.heading3, buttonText: s.buttonText, buttonLink: s.buttonLink, order: s.order, isActive: s.isActive })
    setImageFile(null); setImgPreview(s.image.url); setError(''); setShowForm(true)
  }

  async function handleImgChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setImageFile(f)
    setImgPreview(await toBase64(f))
  }

  async function handleSubmit() {
    if (!editId && !imageFile) { setError('Image zaroori hai'); return }
    try {
      setUploading(true); setError('')
      const body: any = { ...form }
      if (imageFile) body.image = await toBase64(imageFile)
      if (editId) await api(`/api/admin/slider/${editId}`, { method: 'PUT', body: JSON.stringify(body) })
      else        await api('/api/admin/slider',            { method: 'POST', body: JSON.stringify(body) })
      setShowForm(false); load()
    } catch (e: any) { setError(e.message) }
    finally { setUploading(false) }
  }

  async function handleToggle(s: Slider) {
    try {
      setTogglingId(s._id)
      await api(`/api/admin/slider/${s._id}`, { method: 'PUT', body: JSON.stringify({ isActive: !s.isActive }) })
      setSliders(p => p.map(sl => sl._id === s._id ? { ...sl, isActive: !sl.isActive } : sl))
    } catch (e: any) { setError(e.message) }
    finally { setTogglingId(null) }
  }

  async function handleDelete(id: string) {
    if (!confirm('Is slider ko delete karna chahte ho?')) return
    try {
      setDeletingId(id)
      await api(`/api/admin/slider/${id}`, { method: 'DELETE' })
      setSliders(p => p.filter(s => s._id !== id))
    } catch (e: any) { setError(e.message) }
    finally { setDeletingId(null) }
  }

  const F = (k: keyof SliderForm, v: any) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-dawraz-black">Slider</h1>
          <p className="text-gray-600 mt-1">Home page slider manage karo — image, headings, button</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-dawraz-gold hover:bg-dawraz-gold-dark text-white font-bold py-2 px-4 rounded-lg transition-colors">
          <Plus size={20} /> New Slide
        </button>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
          <X size={16} />{error}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-dawraz-black">{editId ? 'Slide Edit Karo' : 'Naya Slide Banao'}</h2>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="p-6 grid md:grid-cols-2 gap-6">
              {/* Left: Image */}
              <div className="flex flex-col gap-3">
                <label className="text-sm font-semibold text-dawraz-charcoal">Slide Image <span className="text-red-500">*</span></label>
                <div onClick={() => fileRef.current?.click()}
                  className="relative w-full aspect-video rounded-xl overflow-hidden border-2 border-dashed border-dawraz-gold/50 cursor-pointer hover:border-dawraz-gold transition-colors bg-gray-50 flex items-center justify-center">
                  {imgPreview ? (
                    <>
                      <img src={imgPreview} alt="Preview" className="w-full h-full object-cover absolute inset-0" />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent flex flex-col items-start justify-center p-4 gap-1">
                        {form.heading3 && <p className="text--white/80 text-xs drop-shadow tracking-wide">{form.heading3}</p>}
                        {form.heading1 && <p className="text--white font-bold text-xl drop-shadow leading-tight">{form.heading1}</p>}
                        {form.heading2 && <p className="text-yellow-300 font-semibold text-sm drop-shadow">{form.heading2}</p>}
                        {form.buttonText && (
                          <span className="mt-2 px-4 py-1.5 bg-[#D2A123] text--white text-xs font-bold rounded-full inline-flex items-center gap-1">
                            {form.buttonText} ›
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-2 right-2 bg-black/60 text--white text-xs px-2 py-1 rounded-lg">Change karo</div>
                    </>
                  ) : (
                    <div className="text-center text-gray-400 p-4">
                      <ImageIcon size={36} className="mx-auto mb-2 text-dawraz-gold/40" />
                      <p className="text-sm font-medium">Image select karo</p>
                      <p className="text-xs mt-1">JPG, PNG, WEBP</p>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleImgChange} className="hidden" />
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="flex items-center justify-center gap-2 py-2 px-4 border border-dawraz-gold text-dawraz-gold font-semibold rounded-lg hover:bg-dawraz-gold hover:text--white transition-colors text-sm">
                  <ImageIcon size={16} />{imgPreview ? 'Image Change Karo' : 'Image Choose Karo'}
                </button>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div>
                    <label className="text-xs font-semibold text-gray-600 mb-1 block">Order (0 = pehle)</label>
                    <input type="number" min={0} value={form.order} onChange={e => F('order', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-dawraz-gold" />
                  </div>
                  <div className="flex flex-col justify-end">
                    <label className="text-xs font-semibold text-gray-600 mb-1 block">Active hai?</label>
                    <button type="button" onClick={() => F('isActive', !form.isActive)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-semibold transition-colors ${form.isActive ? 'bg-green-50 border-green-300 text-green-700' : 'bg-gray-50 border-gray-300 text-gray-500'}`}>
                      {form.isActive ? <><ToggleRight size={18} /> Active</> : <><ToggleLeft size={18} /> Inactive</>}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Fields */}
              <div className="flex flex-col gap-4">
                {[
                  { key: 'heading3', label: 'Chhoti Line (upar)', hint: '(e.g. free delivery)', ph: 'Free delivery on all orders' },
                  { key: 'heading1', label: 'Main Heading (bada)', hint: '(sabse bada text)', ph: 'Premium Bedding Collection' },
                  { key: 'heading2', label: 'Sub Heading (gold)', hint: '(gold color mein)', ph: 'Luxury Comfort for Every Home' },
                ].map(({ key, label, hint, ph }) => (
                  <div key={key}>
                    <label className="text-sm font-semibold text-dawraz-charcoal mb-1 block">
                      {label} <span className="text-gray-400 font-normal">{hint}</span>
                    </label>
                    <input type="text" placeholder={ph} value={(form as any)[key]}
                      onChange={e => F(key as keyof SliderForm, e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-dawraz-gold" />
                  </div>
                ))}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-semibold text-dawraz-charcoal mb-1 block">Button Text</label>
                    <input type="text" placeholder="Shop Now" value={form.buttonText} onChange={e => F('buttonText', e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-dawraz-gold" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-dawraz-charcoal mb-1 block">Button Link</label>
                    <input type="text" placeholder="/categories/sale" value={form.buttonLink} onChange={e => F('buttonLink', e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-dawraz-gold" />
                  </div>
                </div>
                {error && <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
                <button onClick={handleSubmit} disabled={uploading}
                  className="mt-auto flex items-center justify-center gap-2 bg-dawraz-gold hover:bg-dawraz-gold-dark disabled:opacity-60 text--white font-bold py-3 rounded-xl transition-colors">
                  {uploading ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : <><Check size={18} />{editId ? 'Update' : 'Slide Banao'}</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <Loader2 size={32} className="animate-spin mr-3" />Loading sliders...
        </div>
      ) : sliders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <ImageIcon size={48} className="mx-auto mb-3 text-dawraz-gold/30" />
          <p className="text-lg font-medium">Koi slide nahi hai</p>
          <p className="text-sm mt-1">Upar "New Slide" button se pehla slide banao</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sliders.map(s => (
            <div key={s._id}
              className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:shadow-md ${s.isActive ? 'border-gray-200' : 'border-gray-200 opacity-60'}`}>
              <div className="flex items-stretch">
                <div className="relative w-48 md:w-64 flex-shrink-0 min-h-[130px]">
                  <img src={s.image.url} alt={s.heading1 || 'Slide'} className="w-full h-full object-cover absolute inset-0" />
                  {!s.isActive && (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <span className="text--white text-xs font-bold bg-black/60 px-2 py-1 rounded">INACTIVE</span>
                    </div>
                  )}
                  <div className="absolute top-2 left-2 bg-black/60 text--white text-xs px-2 py-0.5 rounded-full font-medium">#{s.order}</div>
                </div>
                <div className="flex-1 p-4 md:p-5 flex flex-col justify-between">
                  <div className="space-y-1">
                    {s.heading1 && <h3 className="text-base md:text-lg font-bold text-dawraz-black leading-tight">{s.heading1}</h3>}
                    {s.heading2 && <p className="text-sm font-semibold text-dawraz-gold">{s.heading2}</p>}
                    {s.heading3 && <p className="text-xs text-gray-500">{s.heading3}</p>}
                    {s.buttonText && (
                      <div className="pt-1">
                        <span className="inline-block px-3 py-1 bg-dawraz-gold/10 text-dawraz-gold border border-dawraz-gold/30 text-xs font-semibold rounded-full">
                          🔗 {s.buttonText} → {s.buttonLink}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    <button onClick={() => handleToggle(s)} disabled={togglingId === s._id}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${s.isActive ? 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100' : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'}`}>
                      {togglingId === s._id ? <Loader2 size={14} className="animate-spin" /> : s.isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                      {s.isActive ? 'Active' : 'Inactive'}
                    </button>
                    <button onClick={() => openEdit(s)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors">
                      <Edit2 size={14} />Edit
                    </button>
                    <button onClick={() => handleDelete(s._id)} disabled={deletingId === s._id}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                      {deletingId === s._id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}Delete
                    </button>
                    <span className="ml-auto text-xs text-gray-400">{new Date(s.createdAt).toLocaleDateString('en-PK')}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}