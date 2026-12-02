import Link from 'next/link'
import { getCategories, getProductsPaged } from '@/lib/api'
import ProductCard from '@/components/ProductCard'
import Breadcrumb from '@/components/Breadcrumb'
import CategoryScroller from '@/components/CategoryScroller'
import { ChevronLeft, ChevronRight } from 'lucide-react'

// homepage (app/page.tsx) mein yeh pehle se hai — is page pe missing tha,
// isi wajah se build ke time backend fetch fail hone par poora build crash ho raha tha.
export const dynamic = 'force-dynamic'
export const revalidate = 0

const PAGE_SIZE = 20

export const metadata = {
  title: "All Products | Dawra'z Collection",
  description: 'Browse our complete collection',
}

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: { page?: string }
}) {
  const currentPage = Math.max(1, parseInt(searchParams?.page || '1') || 1)

  // backend request time par bhi fail ho sakti hai (slow network, cold start) —
  // ab page crash hone ke bajaye empty state dikhayega
  let categories: any[] = []
  let products: any[] = []
  let totalPages = 1
  let totalItems = 0
  try {
    const [cats, paged] = await Promise.all([
      getCategories(),
      getProductsPaged({ page: currentPage, limit: PAGE_SIZE, sortBy: 'createdAt', sortOrder: 'desc' }),
    ])
    categories  = cats
    products    = paged.products
    totalPages  = paged.pages || 1
    totalItems  = paged.total || 0
  } catch (err) {
    console.error('CategoriesPage: failed to load data', err)
  }
  const parentCats = categories.filter((c: any) => !c.parentCategory)

  function pageHref(p: number) {
    return p <= 1 ? '/categories' : `/categories?page=${p}`
  }

  // simple windowed page numbers: current ke aas-paas 2-2, plus first/last
  const pageNumbers = new Set<number>()
  pageNumbers.add(1)
  pageNumbers.add(totalPages)
  for (let p = currentPage - 1; p <= currentPage + 1; p++) {
    if (p >= 1 && p <= totalPages) pageNumbers.add(p)
  }
  const sortedPages = Array.from(pageNumbers).sort((a, b) => a - b)

  return (
    <>
      {/* Header */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'All Products' }]} />
          <h1 className="text-4xl md:text-5xl font-bold text--white mt-4 mb-2">All Products</h1>
          <p className="text--white/60">Find something you love from our entire collection.</p>
        </div>
      </section>

      {/* Category Circles with scroll arrows */}
      {parentCats.length > 0 && (
        <section className="py-8 border-b border-black/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-lg font-bold text--white mb-6">Browse by Category</h2>
            <CategoryScroller categories={parentCats} />
          </div>
        </section>
      )}

      {/* All Products Grid */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-1 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6 px-2 sm:px-0">
            <h2 className="text-2xl font-bold text--white">
              All Products
              <span className="ml-2 text-sm font-normal text--white/40">({totalItems} items)</span>
            </h2>
          </div>

          {products.length === 0 ? (
            <div className="text-center py-16 text--white/40">No products available.</div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-1.5 sm:gap-4">
                {products.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* ── Pagination ── */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-1.5 mt-10 flex-wrap">
                  <Link
                    href={pageHref(Math.max(1, currentPage - 1))}
                    aria-disabled={currentPage === 1}
                    className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${
                      currentPage === 1
                        ? 'pointer-events-none opacity-30 border-black/10 text-black/40'
                        : 'border-black/15 text-[#0D2440] hover:bg-[#0D2440] hover:text-white hover:border-[#0D2440]'
                    }`}
                  >
                    <ChevronLeft size={16} />
                  </Link>

                  {sortedPages.map((p, i) => {
                    const prev = sortedPages[i - 1]
                    const showGap = prev !== undefined && p - prev > 1
                    return (
                      <div key={p} className="flex items-center gap-1.5">
                        {showGap && <span className="text-black/30 text-sm px-1">…</span>}
                        <Link
                          href={pageHref(p)}
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                            p === currentPage
                              ? 'bg-[#0D2440] text-white'
                              : 'text-[#0D2440] border border-black/15 hover:bg-[#0D2440]/10'
                          }`}
                        >
                          {p}
                        </Link>
                      </div>
                    )
                  })}

                  <Link
                    href={pageHref(Math.min(totalPages, currentPage + 1))}
                    aria-disabled={currentPage === totalPages}
                    className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${
                      currentPage === totalPages
                        ? 'pointer-events-none opacity-30 border-black/10 text-black/40'
                        : 'border-black/15 text-[#0D2440] hover:bg-[#0D2440] hover:text-white hover:border-[#0D2440]'
                    }`}
                  >
                    <ChevronRight size={16} />
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}
