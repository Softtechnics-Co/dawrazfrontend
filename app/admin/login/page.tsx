'use client'

import { useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Lock, Mail, Loader2 } from 'lucide-react'

const BASE_URL = process.env.BACKEND_URL || 'https://dawrazbackend.vercel.app'

function LoginForm() {
  const router      = useRouter()
  const searchParams = useSearchParams()
  const isExpired   = searchParams.get('expired') === 'true'

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res  = await fetch(`${BASE_URL}/api/auth/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.message || 'Login failed'); return }
      if (data.user?.role !== 'admin') { setError('Admin access only.'); return }
      localStorage.setItem('token', data.token)
      localStorage.setItem('adminUser', JSON.stringify(data.user))
      router.push('/admin')
    } catch {
      setError('Could not connect to server. Is backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dawraz-white to-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-dawraz-white mb-2">DAWRA'Z</h1>
          <p className="text-gray-400">Admin Dashboard</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-dawraz-charcoal mb-6">Admin Login</h2>

          {isExpired && !error && (
            <div className="mb-4 px-4 py-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg text-sm text-center font-semibold">
              ⏰ Your session has expired. Please login again.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="admin@dawraz.com" required
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-dawraz-gold focus:border-transparent outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" required
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-dawraz-gold focus:border-transparent outline-none" />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
            )}

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-dawraz-gold text-white font-bold py-2.5 px-4 rounded-lg transition duration-200 disabled:opacity-50">
              {loading ? <><Loader2 size={18} className="animate-spin" /> Logging in...</> : 'Login'}
            </button>
          </form>
        </div>

        <div className="text-center mt-6">
          <Link href="/" className="text-dawraz-gold transition duration-200">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-dawraz-black flex items-center justify-center"><Loader2 size={32} className="animate-spin text-dawraz-gold" /></div>}>
      <LoginForm />
    </Suspense>
  )
}