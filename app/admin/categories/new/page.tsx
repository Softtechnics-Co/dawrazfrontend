import CategoryForm from '@/components/CategoryForm'

export const metadata = {
  title: 'Add Category | Admin',
  description: 'Add a new product category',
}

export default function NewCategoryPage() {
  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dawraz-black">Add New Category</h1>
        <p className="text-gray-600 mt-2">Create a new product category</p>
      </div>
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 max-w-2xl">
        <CategoryForm />
      </div>
    </div>
  )
}