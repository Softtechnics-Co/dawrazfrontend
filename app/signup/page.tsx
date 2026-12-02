'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2, Mail, Lock, User, Eye, EyeOff } from 'lucide-react'
import { registerUser, mergeGuestCart } from '@/lib/api'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function SignupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect') || '/'

  const [name, setName]         = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm]   = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [emailTaken, setEmailTaken] = useState(false)
  const [emailError, setEmailError] = useState(false)

  function handleEmailChange(e: React.ChangeEvent<HTMLInputElement>) {
    setEmail(e.target.value)
    setEmailTaken(false)
    setEmailError(false)
    setError('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setEmailTaken(false)
    setEmailError(false)

    if (!name.trim())  { setError('Please enter your name'); return }
    if (!email.trim()) { setError('Please enter your email'); return }

    if (!EMAIL_REGEX.test(email.trim())) {
      setEmailError(true)
      setError('Please enter a valid email address (e.g. name@example.com)')
      return
    }

    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    if (password !== confirm) { setError('Passwords do not match'); return }

    try {
      setLoading(true)
      setError('')
      const res = await registerUser(name.trim(), email.trim(), password)
      localStorage.setItem('token', res.token)
      localStorage.setItem('user', JSON.stringify(res.user))

      // agar guest ke tor pe cart mein items daale the, to signup ke baad merge kar do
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
      const msg = err.message || 'Could not create account. Please try again.'
      // Backend "Email already registered" bhejta hai jab email pehle se hoti hai
      if (/already registered|already exists|already taken/i.test(msg)) {
        setEmailTaken(true)
        setError('This email is already registered. Please login instead.')
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[#002440]">Create Account</h1>
          <p className="text-gray-500 text-sm mt-1">Sign up to track orders & save your address</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4 shadow-sm">
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Full Name</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text" value={name} onChange={e => setName(e.target.value)}
                placeholder="Your name" autoComplete="name"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#002440]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email" value={email}
                onChange={handleEmailChange}
                placeholder="you@example.com" autoComplete="email"
                className={`w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:border-[#002440] ${(emailTaken || emailError) ? 'border-red-400' : 'border-gray-300'}`}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                placeholder="At least 6 characters" autoComplete="new-password"
                className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#002440]"
              />
              <button type="button" onClick={() => setShowPass(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Confirm Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPass ? 'text' : 'password'} value={confirm} onChange={e => setConfirm(e.target.value)}
                placeholder="Re-enter password" autoComplete="new-password"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#002440]"
              />
            </div>
          </div>

          {error && (
            <div className="text-red-600 text-xs bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
              {error}
              {emailTaken && (
                <>
                  {' '}
                  <Link href={`/login?redirect=${encodeURIComponent(redirectTo)}`} className="underline font-semibold">
                    Login here
                  </Link>
                </>
              )}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#002440] hover:bg-[#001828] text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-60">
            {loading ? <><Loader2 size={18} className="animate-spin" /> Creating account...</> : 'Sign Up'}
          </button>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link href={`/login?redirect=${encodeURIComponent(redirectTo)}`} className="text-[#002440] font-semibold hover:underline">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default function SignupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#002440]" />
      </div>
    }>
      <SignupForm />
    </Suspense>
  )
}