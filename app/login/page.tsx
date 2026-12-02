'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { loginUser, mergeGuestCart } from '@/lib/api'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect') || '/'

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [emailError, setEmailError] = useState(false)

  function handleEmailChange(e: React.ChangeEvent<HTMLInputElement>) {
    setEmail(e.target.value)
    setEmailError(false)
    setError('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!email.trim() || !password) { setError('Please enter email and password'); return }

    if (!EMAIL_REGEX.test(email.trim())) {
      setEmailError(true)
      setError('Please enter a valid email address (e.g. name@example.com)')
      return
    }

    try {
      setLoading(true)
      setError('')
      const res = await loginUser(email.trim(), password)
      localStorage.setItem('token', res.token)
      localStorage.setItem('user', JSON.stringify(res.user))

      // agar guest ke tor pe cart mein items daale the, to login ke baad merge kar do
      const guestId = localStorage.getItem('guestId')
      if (guestId) {
        try {
          await mergeGuestCart(guestId)
          // sirf tab remove karo jab merge waqai successful ho — pehle yeh
          // hamesha remove hota tha chahe merge fail ho jaye, jisse guest cart
          // hamesha ke liye orphan ho jata tha aur checkout par cart empty dikhta tha
          localStorage.removeItem('guestId')
        } catch {
          // guestId jaan-bujh kar rakha rahne do taake agli baar (ya cart page load par) retry ho sake
          console.error('Guest cart merge failed — will retry on next cart load')
        }
      }

      window.dispatchEvent(new CustomEvent('auth-changed'))
      router.push(redirectTo)
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[#002440]">Welcome Back</h1>
          <p className="text-gray-500 text-sm mt-1">Login to continue to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email" value={email} onChange={handleEmailChange}
                placeholder="you@example.com" autoComplete="email"
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm focus:outline-none ${emailError ? 'border-red-400 focus:border-red-500' : 'border-gray-300 focus:border-[#002440]'}`}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" autoComplete="current-password"
                className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#002440]"
              />
              <button type="button" onClick={() => setShowPass(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-red-600 text-xs bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{error}</p>
          )}

          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#002440] hover:bg-[#001828] text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-60">
            {loading ? <><Loader2 size={18} className="animate-spin" /> Logging in...</> : 'Login'}
          </button>

          <p className="text-center text-sm text-gray-500">
            Don't have an account?{' '}
            <Link href={`/signup?redirect=${encodeURIComponent(redirectTo)}`} className="text-[#002440] font-semibold hover:underline">
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#002440]" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  )
}