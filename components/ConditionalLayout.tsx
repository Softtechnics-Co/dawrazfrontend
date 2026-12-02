'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Header from '@/components/Header'
import AnnouncementBar from '@/components/AnnouncementBar'
import Footer from '@/components/Footer'
import SplashScreen from '@/components/SplashScreen'
import CartDrawer from '@/components/CartDrawer'

export default function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isAdmin  = pathname.startsWith('/admin')
  const [showSplash, setShowSplash] = useState(false)
  const [cartOpen,   setCartOpen]   = useState(false)

  useEffect(() => {
    const seen = sessionStorage.getItem('splash_seen')
    if (!seen && !isAdmin) setShowSplash(true)
  }, [isAdmin])

  // cart-updated event global listener — ProductCard se fire hota hai
  useEffect(() => {
    const handler = () => setCartOpen(true)
    window.addEventListener('cart-updated', handler)
    return () => window.removeEventListener('cart-updated', handler)
  }, [])

  function handleDone() {
    sessionStorage.setItem('splash_seen', '1')
    setShowSplash(false)
  }

  if (isAdmin) return <>{children}</>

  return (
    <>
      {showSplash && <SplashScreen onDone={handleDone} />}
      <AnnouncementBar />
      <Header onCartOpen={() => setCartOpen(true)} />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}