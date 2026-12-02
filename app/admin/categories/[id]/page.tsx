'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { adminGetCategories } from '@/lib/api'
import CategoryForm from '@/components/CategoryForm'
import { Loader2 } from 'lucide-react'

export default function EditCategoryPage() {
  const params = useParams()
  const id     = params?.id as string

  const [category, setCategory] = useState<any>(null)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    if (!id) return
    adminGetCategories()
      .then((cats: any[]) => {
        const found = cats.find((c: any) => c._id === id || c.id === id)
        setCategory(found || null)
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="p-4 md:p-8 flex items-center justify-center py-20">
      <Loader2 size={28} className="animate-spin text-dawraz-gold" />
    </div>
  )

  if (!category) return (
    <div className="p-4 md:p-8 text-center py-20 text-gray-500">
      Category not found — ID: {id}
    </div>
  )

  const mapped = {
    id:          category._id || category.id,
    name:        category.name,
    slug:        category.slug,
    image:       category.image?.url || '',
    description: '',
    order:       0,
    parentCategory: category.parentCategory
      ? {
          id:   category.parentCategory._id || category.parentCategory,
          name: category.parentCategory.name || '',
          slug: '',
        }
      : null,
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dawraz-black">Edit Category</h1>
        <p className="text-gray-600 mt-2">Update category information</p>
      </div>
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 max-w-2xl">
        <CategoryForm category={mapped} categoryId={id} />
      </div>
    </div>
  )
}