'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Loader2, User, Mail, LogOut, MapPin, Plus, Pencil, Trash2,
  Star, Package, X, Check, KeyRound, ShieldCheck, Eye, EyeOff,
} from 'lucide-react'
import { getMe, getAddresses, addAddress, updateAddress, deleteAddress, changePassword, changeEmail } from '@/lib/api'

interface Address {
  _id: string
  label: string
  fullName: string
  phone: string
  alternatePhone?: string
  address: string
  city: string
  postalCode?: string
  isDefault: boolean
}

const emptyForm = {
  label: 'Home', fullName: '', phone: '', alternatePhone: '',
  address: '', city: 'Karachi', postalCode: '', isDefault: false,
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ProfileContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialTab = searchParams.get('tab') === 'security' ? 'security' : 'account'

  const [user, setUser]           = useState<any>(null)
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')

  const [activeTab, setActiveTab] = useState<'account' | 'security'>(initialTab)

  const [showForm, setShowForm]   = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm]           = useState(emptyForm)
  const [saving, setSaving]       = useState(false)

  // ── NEW: Change email state ──
  const [newEmail, setNewEmail]           = useState('')
  const [emailPassword, setEmailPassword] = useState('')
  const [emailSaving, setEmailSaving]     = useState(false)
  const [emailMsg, setEmailMsg]           = useState('')
  const [emailErr, setEmailErr]           = useState('')
  const [showEmailForm, setShowEmailForm] = useState(false)

  // ── NEW: Change password state ──
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword]         = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPass, setShowPass]               = useState(false)
  const [passSaving, setPassSaving]           = useState(false)
  const [passMsg, setPassMsg]                 = useState('')
  const [passErr, setPassErr]                 = useState('')
  const [showPassForm, setShowPassForm]       = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) { router.push('/login?redirect=/profile'); return }

    Promise.all([getMe(), getAddresses()])
      .then(([meRes, addr]) => {
        setUser(meRes.user)
        setAddresses(addr)
      })
      .catch(() => router.push('/login?redirect=/profile'))
      .finally(() => setLoading(false))
  }, [router])

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.dispatchEvent(new CustomEvent('auth-changed'))
    router.push('/')
  }

  function openAddForm() {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(true)
  }

  function openEditForm(addr: Address) {
    setForm({
      label: addr.label, fullName: addr.fullName, phone: addr.phone,
      alternatePhone: addr.alternatePhone || '', address: addr.address,
      city: addr.city, postalCode: addr.postalCode || '', isDefault: addr.isDefault,
    })
    setEditingId(addr._id)
    setShowForm(true)
  }

  async function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault()
    if (!form.fullName.trim() || !form.phone.trim() || !form.address.trim()) {
      setError('Full name, phone and address are required'); return
    }
    try {
      setSaving(true); setError('')
      const res = editingId
        ? await updateAddress(editingId, form)
        : await addAddress(form)
      setAddresses(res.addresses)
      setShowForm(false)
    } catch (err: any) {
      setError(err.message || 'Could not save address')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove this address?')) return
    try {
      const res = await deleteAddress(id)
      setAddresses(res.addresses)
    } catch (err: any) {
      setError(err.message || 'Could not remove address')
    }
  }

  async function handleSetDefault(addr: Address) {
    try {
      const res = await updateAddress(addr._id, { isDefault: true })
      setAddresses(res.addresses)
    } catch (err: any) {
      setError(err.message || 'Could not update address')
    }
  }

  // ── NEW: change email submit ──
  async function handleChangeEmail(e: React.FormEvent) {
    e.preventDefault()
    setEmailMsg(''); setEmailErr('')

    if (!newEmail.trim() || !EMAIL_REGEX.test(newEmail.trim())) {
      setEmailErr('Please enter a valid email address'); return
    }
    if (!emailPassword) {
      setEmailErr('Please enter your current password to confirm'); return
    }

    try {
      setEmailSaving(true)
      const res = await changeEmail(newEmail.trim(), emailPassword)
      localStorage.setItem('token', res.token)
      const rawUser = localStorage.getItem('user')
      if (rawUser) {
        const parsed = JSON.parse(rawUser)
        localStorage.setItem('user', JSON.stringify({ ...parsed, email: res.user.email }))
      }
      window.dispatchEvent(new CustomEvent('auth-changed'))
      setUser((p: any) => ({ ...p, email: res.user.email }))
      setEmailMsg('Email updated successfully!')
      setNewEmail(''); setEmailPassword('')
      setTimeout(() => { setShowEmailForm(false); setEmailMsg('') }, 1800)
    } catch (err: any) {
      setEmailErr(err.message || 'Could not update email')
    } finally {
      setEmailSaving(false)
    }
  }

  // ── NEW: change password submit ──
  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    setPassMsg(''); setPassErr('')

    if (!currentPassword) { setPassErr('Please enter your current password'); return }
    if (newPassword.length < 6) { setPassErr('New password must be at least 6 characters'); return }
    if (newPassword !== confirmPassword) { setPassErr('New passwords do not match'); return }

    try {
      setPassSaving(true)
      await changePassword(currentPassword, newPassword)
      setPassMsg('Password changed successfully!')
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('')
      setTimeout(() => { setShowPassForm(false); setPassMsg('') }, 1800)
    } catch (err: any) {
      setPassErr(err.message || 'Could not change password')
    } finally {
      setPassSaving(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 size={32} className="animate-spin text-[#002440]" />
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Profile header */}
      <div className="flex items-center justify-between bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#002440] text-white flex items-center justify-center font-bold text-xl flex-shrink-0">
            {user?.name?.[0]?.toUpperCase() || <User size={22} />}
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#002440]">{user?.name}</h1>
            <p className="text-sm text-gray-500 flex items-center gap-1.5">
              <Mail size={13} /> {user?.email}
            </p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="flex items-center gap-1.5 text-sm font-semibold text-red-500 hover:text-red-600 border border-red-200 hover:bg-red-50 px-3 py-2 rounded-xl transition-colors">
          <LogOut size={15} /> Logout
        </button>
      </div>

      {/* Order history link */}
      <Link href="/my-orders"
        className="flex items-center justify-between bg-white border border-gray-200 rounded-2xl p-5 mb-6 shadow-sm hover:shadow-md transition-shadow group">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#002440]/5 flex items-center justify-center">
            <Package size={18} className="text-[#002440]" />
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm">My Orders</p>
            <p className="text-xs text-gray-500">View your order history and track orders</p>
          </div>
        </div>
        <span className="text-gray-400 group-hover:text-[#002440] transition-colors">→</span>
      </Link>

      {/* ── NEW: Tabs ── */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => setActiveTab('account')}
          className={`flex-1 flex items-center justify-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-xl border transition-colors ${
            activeTab === 'account' ? 'bg-[#002440] text-white border-[#002440]' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
          }`}>
          <MapPin size={14} /> Addresses
        </button>
        <button onClick={() => setActiveTab('security')}
          className={`flex-1 flex items-center justify-center gap-1.5 text-sm font-semibold px-4 py-2.5 rounded-xl border transition-colors ${
            activeTab === 'security' ? 'bg-[#002440] text-white border-[#002440]' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
          }`}>
          <ShieldCheck size={14} /> Account & Security
        </button>
      </div>

      {error && (
        <p className="text-red-600 text-xs bg-red-50 border border-red-200 px-3 py-2 rounded-lg mb-4">{error}</p>
      )}

      {/* ── NEW: Account & Security tab ── */}
      {activeTab === 'security' && (
        <div className="space-y-4">

          {/* Change Email */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <Mail size={18} className="text-[#002440]" /> Email Address
              </h2>
              {!showEmailForm && (
                <button onClick={() => setShowEmailForm(true)}
                  className="text-sm font-semibold text-[#002440] hover:bg-[#002440]/5 px-3 py-1.5 rounded-lg transition-colors">
                  Change
                </button>
              )}
            </div>
            <p className="text-sm text-gray-500 mb-2">{user?.email}</p>

            {showEmailForm && (
              <form onSubmit={handleChangeEmail} className="border-t border-gray-100 pt-4 mt-3 space-y-3">
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">New Email</label>
                  <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)}
                    placeholder="new@example.com"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#002440]" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">Confirm with current password</label>
                  <input type="password" value={emailPassword} onChange={e => setEmailPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#002440]" />
                </div>
                {emailErr && <p className="text-red-600 text-xs bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{emailErr}</p>}
                {emailMsg && <p className="text-green-700 text-xs bg-green-50 border border-green-200 px-3 py-2 rounded-lg flex items-center gap-1.5"><Check size={13} /> {emailMsg}</p>}
                <div className="flex gap-2">
                  <button type="submit" disabled={emailSaving}
                    className="flex items-center justify-center gap-2 bg-[#002440] text-white font-bold py-2 px-4 rounded-xl disabled:opacity-60 text-sm">
                    {emailSaving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Update Email
                  </button>
                  <button type="button" onClick={() => { setShowEmailForm(false); setEmailErr(''); setNewEmail(''); setEmailPassword('') }}
                    className="text-sm text-gray-500 px-3 py-2">Cancel</button>
                </div>
              </form>
            )}
          </div>

          {/* Change Password */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <KeyRound size={18} className="text-[#002440]" /> Password
              </h2>
              {!showPassForm && (
                <button onClick={() => setShowPassForm(true)}
                  className="text-sm font-semibold text-[#002440] hover:bg-[#002440]/5 px-3 py-1.5 rounded-lg transition-colors">
                  Change
                </button>
              )}
            </div>
            <p className="text-sm text-gray-500">••••••••</p>

            {showPassForm && (
              <form onSubmit={handleChangePassword} className="border-t border-gray-100 pt-4 mt-3 space-y-3">
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">Current Password</label>
                  <div className="relative">
                    <input type={showPass ? 'text' : 'password'} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 pr-9 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#002440]" />
                    <button type="button" onClick={() => setShowPass(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">New Password</label>
                  <input type={showPass ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#002440]" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">Confirm New Password</label>
                  <input type={showPass ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#002440]" />
                </div>
                {passErr && <p className="text-red-600 text-xs bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{passErr}</p>}
                {passMsg && <p className="text-green-700 text-xs bg-green-50 border border-green-200 px-3 py-2 rounded-lg flex items-center gap-1.5"><Check size={13} /> {passMsg}</p>}
                <div className="flex gap-2">
                  <button type="submit" disabled={passSaving}
                    className="flex items-center justify-center gap-2 bg-[#002440] text-white font-bold py-2 px-4 rounded-xl disabled:opacity-60 text-sm">
                    {passSaving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Update Password
                  </button>
                  <button type="button" onClick={() => { setShowPassForm(false); setPassErr(''); setCurrentPassword(''); setNewPassword(''); setConfirmPassword('') }}
                    className="text-sm text-gray-500 px-3 py-2">Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Address book tab */}
      {activeTab === 'account' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <MapPin size={18} className="text-[#002440]" /> Saved Addresses
            </h2>
            {!showForm && (
              <button onClick={openAddForm}
                className="flex items-center gap-1.5 text-sm font-semibold text-[#002440] hover:bg-[#002440]/5 px-3 py-1.5 rounded-lg transition-colors">
                <Plus size={15} /> Add New
              </button>
            )}
          </div>

          {showForm && (
            <form onSubmit={handleSaveAddress} className="border border-gray-200 rounded-xl p-4 mb-4 space-y-3 bg-gray-50">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-gray-900">{editingId ? 'Edit Address' : 'New Address'}</p>
                <button type="button" onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={18} />
                </button>
              </div>
              <input placeholder="Label (e.g. Home, Office)" value={form.label}
                onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm" />
              <input placeholder="Full Name" value={form.fullName}
                onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Phone" value={form.phone}
                  onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm" />
                <input placeholder="Alternate Phone (optional)" value={form.alternatePhone}
                  onChange={e => setForm(f => ({ ...f, alternatePhone: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm" />
              </div>
              <textarea placeholder="Full Address" value={form.address} rows={2}
                onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="City" value={form.city}
                  onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm" />
                <input placeholder="Postal Code (optional)" value={form.postalCode}
                  onChange={e => setForm(f => ({ ...f, postalCode: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm" />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input type="checkbox" checked={form.isDefault}
                  onChange={e => setForm(f => ({ ...f, isDefault: e.target.checked }))} />
                Set as default address
              </label>
              <button type="submit" disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-[#002440] text-white font-bold py-2.5 rounded-xl disabled:opacity-60">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                {editingId ? 'Save Changes' : 'Save Address'}
              </button>
            </form>
          )}

          {addresses.length === 0 && !showForm ? (
            <p className="text-sm text-gray-400 text-center py-8">No saved addresses yet.</p>
          ) : (
            <div className="space-y-3">
              {addresses.map(addr => (
                <div key={addr._id} className="border border-gray-200 rounded-xl p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold bg-[#002440]/5 text-[#002440] px-2 py-0.5 rounded-full">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Star size={10} fill="currentColor" /> Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-gray-900">{addr.fullName} · {addr.phone}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{addr.address}, {addr.city}</p>
                  </div>
                  <div className="flex flex-col gap-1.5 flex-shrink-0">
                    {!addr.isDefault && (
                      <button onClick={() => handleSetDefault(addr)} title="Set as default"
                        className="text-gray-400 hover:text-green-600 p-1.5 rounded-lg hover:bg-green-50 transition-colors">
                        <Star size={15} />
                      </button>
                    )}
                    <button onClick={() => openEditForm(addr)} title="Edit"
                      className="text-gray-400 hover:text-[#002440] p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => handleDelete(addr._id)} title="Delete"
                      className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function ProfilePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 size={32} className="animate-spin text-[#002440]" />
      </div>
    }>
      <ProfileContent />
    </Suspense>
  )
}