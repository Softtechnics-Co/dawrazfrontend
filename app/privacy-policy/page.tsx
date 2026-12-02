'use client'

import { motion } from 'framer-motion'

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="text-2xl font-black text-[#002440] mb-2 uppercase tracking-widest">Privacy Policy</h1>
        <div className="h-1 w-16 bg-dawraz-gold rounded-full mb-8" />
      </motion.div>
      <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.0 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">📋 Information We Collect</h2>
          <p>When you place an order, we collect your name, phone number, and delivery address. This information is used solely to process and deliver your order.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">🔒 How We Use Your Information</h2>
          <ul className="space-y-2">
            <li className="flex items-start gap-2"><span className="text-dawraz-gold font-bold">•</span><span>To confirm and process your orders</span></li>
            <li className="flex items-start gap-2"><span className="text-dawraz-gold font-bold">•</span><span>To deliver your products to the correct address</span></li>
            <li className="flex items-start gap-2"><span className="text-dawraz-gold font-bold">•</span><span>To contact you regarding your order status</span></li>
          </ul>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.2 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">🚫 We Do Not</h2>
          <ul className="space-y-2">
            <li className="flex items-start gap-2"><span className="text-red-400 font-bold">✗</span><span>Sell or share your personal information with third parties</span></li>
            <li className="flex items-start gap-2"><span className="text-red-400 font-bold">✗</span><span>Store any payment or banking details</span></li>
            <li className="flex items-start gap-2"><span className="text-red-400 font-bold">✗</span><span>Send unsolicited marketing messages</span></li>
          </ul>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.3 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">🍪 Cookies</h2>
          <p>Our website may use cookies to improve your browsing experience. These are small files stored on your device and do not contain any personal data.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.4 }}
          className="bg-[#002440]/5 border border-[#002440]/10 rounded-2xl p-5">
          <p className="text-xs text-gray-500">For privacy concerns, contact us on WhatsApp: <strong className="text-[#002440]">0322 3971174 | 03002307178</strong></p>
        </motion.div>
      </div>
    </div>
  )
}