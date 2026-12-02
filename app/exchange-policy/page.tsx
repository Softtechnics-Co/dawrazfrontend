'use client'

import { motion } from 'framer-motion'

export default function ExchangePolicyPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="text-2xl font-black text-[#002440] mb-2 uppercase tracking-widest">Exchange Policy</h1>
        <div className="h-1 w-16 bg-dawraz-gold rounded-full mb-8" />
      </motion.div>
      <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.0 }}
          className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <p className="font-bold text-amber-800 text-base mb-1">⚠️ Important Notice</p>
          <p className="text-amber-700">We offer <strong>exchange only</strong> — <strong>no returns or refunds</strong> under any circumstances.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">✅ Exchange is Accepted When:</h2>
          <ul className="space-y-2">
            <li className="flex items-start gap-2"><span className="text-green-500 font-bold">✓</span><span>The wrong size was delivered</span></li>
            <li className="flex items-start gap-2"><span className="text-green-500 font-bold">✓</span><span>An incorrect product was delivered</span></li>
          </ul>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.2 }}
          className="bg-white border border-red-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-red-600 text-base mb-3">❌ Exchange is NOT Accepted If:</h2>
          <ul className="space-y-2">
            <li className="flex items-start gap-2"><span className="text-red-400 font-bold">✗</span><span>The product has been <strong>used or worn</strong></span></li>
            <li className="flex items-start gap-2"><span className="text-red-400 font-bold">✗</span><span>The <strong>tag or label</strong> has been removed</span></li>
            <li className="flex items-start gap-2"><span className="text-red-400 font-bold">✗</span><span>The product is <strong>damaged</strong> due to customer mishandling</span></li>
            <li className="flex items-start gap-2"><span className="text-red-400 font-bold">✗</span><span>The product has been <strong>washed</strong></span></li>
            <li className="flex items-start gap-2"><span className="text-red-400 font-bold">✗</span><span>The request is made <strong>after 5–6 days</strong> of delivery</span></li>
          </ul>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.3 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">📋 How to Request an Exchange</h2>
          <ol className="space-y-2 list-none">
            {['Contact us on WhatsApp within <strong>5–6 days</strong> of delivery','Return the product in its <strong>original packaging</strong>','Share your <strong>Order ID / Tracking Number</strong>','Our team will confirm and process your exchange'].map((step, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="bg-[#002440] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">{i+1}</span>
                <span dangerouslySetInnerHTML={{ __html: step }} />
              </li>
            ))}
          </ol>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.4 }}
          className="bg-[#002440]/5 border border-[#002440]/10 rounded-2xl p-5">
          <p className="font-semibold text-[#002440] mb-1">📞 WhatsApp us for exchange requests:</p>
          <p className="text-[#002440] font-bold">0322 3971174 | 03002307178</p>
        </motion.div>
      </div>
    </div>
  )
}