'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import AdminSidebar from '@/components/AdminSidebar'
import { Menu, Loader2 } from 'lucide-react'

interface AdminUser {
  name?: string
  email?: string
}

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const router   = useRouter()
  const pathname = usePathname()
  const [checked,     setChecked]     = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [adminUser,   setAdminUser]   = useState<AdminUser | null>(null)  // ✅

  useEffect(() => {
    if (pathname === '/admin/login') { setChecked(true); return }

    const token = localStorage.getItem('token')
    if (!token) { router.replace('/admin/login'); return }

    fetch('https://dawrazbackend.vercel.app/api/auth/me', {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
    })
      .then(res => res.json())
      .then(data => {
        if (!data?.user) {
          localStorage.removeItem('token')
          localStorage.removeItem('adminUser')
          router.replace('/admin/login?expired=true')
          return
        }
        if (data.user.role !== 'admin') {
          localStorage.removeItem('token')
          localStorage.removeItem('adminUser')
          router.replace('/admin/login')
          return
        }
        localStorage.setItem('adminUser', JSON.stringify(data.user))
        setAdminUser(data.user)   // ✅ real user set karo
        setChecked(true)
      })
      .catch(() => {
        // offline fallback — localStorage se lo
        const saved = localStorage.getItem('adminUser')
        if (saved) setAdminUser(JSON.parse(saved))  // ✅
        setChecked(true)
      })
  }, [pathname, router])

  if (!checked) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Loader2 size={32} className="animate-spin text-dawraz-gold" />
    </div>
  )

  if (pathname === '/admin/login') return <>{children}</>

  return (
    <div className="flex bg-gray-50 min-h-screen">

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Menu size={22} className="text-dawraz-charcoal" />
        </button>
        <span className="font-bold text-dawraz-black">ADMIN Panel</span>
      </div>

      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={adminUser}   // ✅ pass karo
      />

      <main className="flex-1 overflow-auto pt-14 md:pt-0">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  )
}