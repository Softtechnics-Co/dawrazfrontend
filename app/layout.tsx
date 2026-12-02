import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import ConditionalLayout from '@/components/ConditionalLayout'
import ScrollRestoration from '@/components/ScrollRestoration'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Dawra\'z Collection - Luxury Fashion',
  description: 'Discover our exclusive collection of premium fashion and lifestyle products with luxury craftsmanship.',
  generator: 'create by Soft-Technix',
  verification: {
    google: 'YAHAN_GOOGLE_KA_CODE', // Search Console ke HTML tag ka content value yahan paste karein
  },
  icons: {
    icon: '/Dawraz-logo.svg',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="bg-dawraz-white">
      <body className="font-sans antialiased bg-dawraz-white text-dawraz-charcoal flex flex-col min-h-screen">
        <Suspense fallback={null}>
          <ScrollRestoration />
        </Suspense>
        <ConditionalLayout>{children}</ConditionalLayout>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}