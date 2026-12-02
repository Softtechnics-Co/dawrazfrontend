'use client'

import ProductFlagSelector from '@/components/admin/ProductFlagSelector'

export default function PopularProductsPage() {
  return (
    <div className="p-4 md:p-8 max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dawraz-black">Popular Products</h1>
        <p className="text-sm text-gray-400 mt-1">
          Yahan select kiye products homepage ke "Popular Products" row mein show hongay.
        </p>
      </div>

      <ProductFlagSelector
        flagKey="isPopular"
        accentClass="bg-dawraz-gold hover:bg-yellow-600"
        goToLabel="Go to Homepage"
        goToHref="/"
      />
    </div>
  )
}