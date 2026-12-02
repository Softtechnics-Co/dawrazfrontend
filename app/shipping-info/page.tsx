'use client'

import { motion } from 'framer-motion'

export default function ShippingInfoPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="text-2xl font-black text-[#002440] mb-2 uppercase tracking-widest">Shipping Info</h1>
        <div className="h-1 w-16 bg-dawraz-gold rounded-full mb-8" />
      </motion.div>
      <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
        {[
          { title: '🚚 Delivery Areas', content: <p>We currently deliver within <strong>Sindh only</strong>, including Karachi and all major cities across the province.</p> },
          { title: '⏱️ Estimated Delivery Time', content: <ul className="space-y-2"><li className="flex items-start gap-2"><span className="text-dawraz-gold font-bold">•</span><span><strong>Karachi:</strong> 1–2 business days</span></li><li className="flex items-start gap-2"><span className="text-dawraz-gold font-bold">•</span><span><strong>Other cities in Sindh:</strong> 3–5 business days</span></li></ul> },
          { title: '💵 Payment Method', content: <p>We only accept <strong>Cash on Delivery (COD)</strong>. Payment is collected at the time of delivery.</p> },
          { title: '📦 Delivery Charges', content: <p>A flat delivery fee of <strong>Rs. 300</strong> is applied to all orders.</p> },
        ].map((card, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: i * 0.1 }}
            className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
            <h2 className="font-bold text-[#002440] text-base mb-3">{card.title}</h2>
            {card.content}
          </motion.div>
        ))}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.4 }}
          className="bg-[#002440]/5 border border-[#002440]/10 rounded-2xl p-5">
          <p className="text-xs text-gray-500">For any queries, reach us on WhatsApp: <strong className="text-[#002440]">0322 3971174 | 03002307178</strong></p>
        </motion.div>
      </div>
    </div>
  )
}