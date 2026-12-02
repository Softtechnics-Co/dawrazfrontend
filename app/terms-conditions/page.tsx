'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'

export default function TermsAndConditionsPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h1 className="text-2xl font-black text-[#002440] mb-2 uppercase tracking-widest">Terms & Conditions</h1>
        <div className="h-1 w-16 bg-dawraz-gold rounded-full mb-8" />
      </motion.div>
      <div className="space-y-6 text-sm text-gray-600 leading-relaxed">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.0 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">🛒 Orders</h2>
          <ul className="space-y-2">
            <li className="flex items-start gap-2"><span className="text-dawraz-gold font-bold">•</span><span>All orders are subject to availability and confirmation.</span></li>
            <li className="flex items-start gap-2"><span className="text-dawraz-gold font-bold">•</span><span>We reserve the right to cancel any order if the product is out of stock.</span></li>
            <li className="flex items-start gap-2"><span className="text-dawraz-gold font-bold">•</span><span>Prices are listed in Pakistani Rupees (PKR) and may change without prior notice.</span></li>
          </ul>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">💵 Payment</h2>
          <p>We currently accept <strong>Cash on Delivery (COD) only</strong>. Payment must be made in full at the time of delivery. No advance payment is required.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.2 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">🚚 Delivery</h2>
          <ul className="space-y-2">
            <li className="flex items-start gap-2"><span className="text-dawraz-gold font-bold">•</span><span>Deliveries are made within <strong>Sindh only</strong>.</span></li>
            <li className="flex items-start gap-2"><span className="text-dawraz-gold font-bold">•</span><span>Delivery times are estimates and may vary.</span></li>
            <li className="flex items-start gap-2"><span className="text-dawraz-gold font-bold">•</span><span>A delivery fee of <strong>Rs. 300</strong> is charged on all orders.</span></li>
          </ul>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.3 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">🔁 Exchange Policy</h2>
          <p>We offer <strong>exchange only</strong> — no returns or refunds. Exchanges must be requested within <strong>5–6 days</strong> of delivery. Please refer to our <Link href="/exchange-policy" className="text-dawraz-gold underline font-semibold">Exchange Policy</Link> page for full details.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.4 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">📸 Product Images</h2>
          <p>Product images are for illustrative purposes only. Actual colours may slightly vary due to screen display differences.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.5 }}
          className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="font-bold text-[#002440] text-base mb-3">⚖️ Limitation of Liability</h2>
          <p>Dawra'z Collection is not liable for any indirect damages arising from the use of our products or services. Our maximum liability is limited to the value of the order placed.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.6 }}
          className="bg-[#002440]/5 border border-[#002440]/10 rounded-2xl p-5">
          <p className="font-semibold text-[#002440] mb-1">📞 For any questions, WhatsApp us:</p>
          <p className="text-[#002440] font-bold">0322 3971174 | 03002307178</p>
          
        </motion.div>
      </div>
    </div>
  )
}