'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { adminGetProductById, ProductWithMeta } from '@/lib/api'
import ProductForm from '@/components/ProductForm'
import { Loader2 } from 'lucide-react'

export default function EditProductPage() {
  const params  = useParams()
  const id      = params?.id as string

  const [product, setProduct] = useState<ProductWithMeta | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    adminGetProductById(id)
      .then(p => setProduct(p))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="p-4 md:p-8 flex items-center justify-center py-20">
      <Loader2 size={28} className="animate-spin text-dawraz-gold" />
    </div>
  )
  if (!product) return (
    <div className="p-4 md:p-8 text-center py-20 text-gray-500">Product not found</div>
  )

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dawraz-black">Edit Product</h1>
        <p className="text-gray-600 mt-2">Update product information</p>
      </div>
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 max-w-2xl">
        <ProductForm product={product} />
      </div>
    </div>
  )
}