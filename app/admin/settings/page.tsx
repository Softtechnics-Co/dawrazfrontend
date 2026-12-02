'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Loader2, Save, CheckCircle, Megaphone, Tag, ArrowRight } from 'lucide-react'

const BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://dawrazbackend.vercel.app').replace(/\/$/, '')

function getToken() {
  if (typeof window === 'undefined') return ''
  return localStorage.getItem('token') || ''
}

export default function SettingsPage() {
  const [annText,    setAnnText]    = useState('')
  const [annActive,  setAnnActive]  = useState(true)
  const [annSaving,  setAnnSaving]  = useState(false)
  const [annSaved,   setAnnSaved]   = useState(false)
  const [annLoading, setAnnLoading] = useState(true)

  useEffect(() => {
    fetch(`${BASE}/api/announcement`)
      .then(r => r.json())
      .then(d => {
        if (d?.announcement) {
          setAnnText(d.announcement.text || '')
          setAnnActive(d.announcement.isActive ?? true)
        }
      })
      .catch(() => {})
      .finally(() => setAnnLoading(false))
  }, [])

  async function saveAnnouncement() {
    setAnnSaving(true)
    setAnnSaved(false)
    try {
      await fetch(`${BASE}/api/announcement`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ text: annText, isActive: annActive }),
      })
      setAnnSaved(true)
      setTimeout(() => setAnnSaved(false), 3000)
    } finally {
      setAnnSaving(false)
    }
  }

  return (
    <div className="p-4 md:p-8 max-w-2xl">
      <h1 className="text-3xl font-bold text-dawraz-black mb-8">Settings</h1>

      {/* Announcement Bar */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center gap-2 mb-5">
          <Megaphone size={18} className="text-dawraz-gold" />
          <h2 className="text-xl font-bold text-dawraz-black">Announcement Bar</h2>
        </div>

        {annLoading ? (
          <div className="flex items-center gap-2 text-gray-400 py-4">
            <Loader2 size={16} className="animate-spin" /> Loading...
          </div>
        ) : (
          <div className="space-y-4">
            {/* Toggle */}
            <div className="flex items-center gap-3">
              <button onClick={() => setAnnActive(!annActive)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${annActive ? 'bg-dawraz-gold' : 'bg-gray-300'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow ${annActive ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
              <span className="text-sm font-semibold text-gray-700">
                {annActive ? '✅ Visible on site' : '❌ Hidden'}
              </span>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Announcement Text</label>
              <textarea value={annText} onChange={e => setAnnText(e.target.value)} rows={3}
                placeholder="🚚 Cash on Delivery — Karachi Only | 📦 Order before 3 PM..."
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-dawraz-gold text-sm resize-none" />
              <p className="text-xs text-gray-400 mt-1">Use | to separate items. Emojis work too.</p>
            </div>

            {annText && annActive && (
              <div className="bg-gray-900 text-white text-xs py-2 px-3 rounded-lg">
                <span className="text-gray-400 text-[10px] block mb-1">Preview:</span>
                <div className="truncate">{annText}</div>
              </div>
            )}

            <button onClick={saveAnnouncement} disabled={annSaving}
              className="w-full bg-dawraz-gold hover:bg-yellow-600 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2">
              {annSaving ? <><Loader2 size={15} className="animate-spin" /> Saving...</>
                : annSaved ? <><CheckCircle size={15} /> Saved! ✓</>
                : <><Save size={15} /> Save Announcement</>}
            </button>
          </div>
        )}
      </div>

      {/* Pointer to Sale Products page */}
      <Link href="/admin/sale-products"
        className="mt-6 flex items-center justify-between gap-3 bg-white rounded-xl border border-gray-200 shadow-sm p-6 hover:border-dawraz-gold transition-colors group">
        <div className="flex items-center gap-3">
          <Tag size={18} className="text-dawraz-gold" />
          <div>
            <h2 className="text-base font-bold text-dawraz-black">Sale Page & Products</h2>
            <p className="text-xs text-gray-400">Heading, subheading aur sale products yahan se manage karein</p>
          </div>
        </div>
        <ArrowRight size={18} className="text-gray-300 group-hover:text-dawraz-gold transition-colors" />
      </Link>
    </div>
  )
}