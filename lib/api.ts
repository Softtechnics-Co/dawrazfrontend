import { Category, Product, Order, Cart } from './types'

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'https://dawrazbackend.vercel.app').replace(/\/$/, '')

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> || {}),
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  })

  const data = await res.json()

  if (res.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
      localStorage.removeItem('adminUser')
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/admin/login?expired=true'
      }
    }
    throw new Error(data.message || 'Session expired. Please login again.')
  }

  if (!res.ok) throw new Error(data.message || 'API Error')
  return data
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

function getGuestId(): string {
  if (typeof window === 'undefined') return ''
  let guestId = localStorage.getItem('guestId')
  if (!guestId) {
    guestId = `guest_${Date.now()}`
    localStorage.setItem('guestId', guestId)
  }
  return guestId
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function loginUser(email: string, password: string) {
  return apiFetch<{ token: string; user: any }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function registerUser(name: string, email: string, password: string) {
  return apiFetch<{ token: string; user: any }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
}

export async function getMe() {
  return apiFetch<{ user: any }>('/api/auth/me', {}, getToken() ?? undefined)
}

export async function getAddresses() {
  const token = getToken()
  if (!token) return []
  const data = await apiFetch<{ addresses: any[] }>('/api/addresses', {}, token)
  return data.addresses
}

export async function addAddress(address: {
  label?: string; fullName: string; phone: string; alternatePhone?: string
  address: string; city?: string; postalCode?: string; isDefault?: boolean
}) {
  return apiFetch<{ message: string; addresses: any[] }>('/api/addresses', {
    method: 'POST',
    body: JSON.stringify(address),
  }, getToken() ?? undefined)
}

export async function updateAddress(id: string, address: Partial<{
  label: string; fullName: string; phone: string; alternatePhone: string
  address: string; city: string; postalCode: string; isDefault: boolean
}>) {
  return apiFetch<{ message: string; addresses: any[] }>(`/api/addresses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(address),
  }, getToken() ?? undefined)
}

export async function deleteAddress(id: string) {
  return apiFetch<{ message: string; addresses: any[] }>(`/api/addresses/${id}`, {
    method: 'DELETE',
  }, getToken() ?? undefined)
}

export async function changePassword(currentPassword: string, newPassword: string) {
  return apiFetch<{ message: string }>('/api/auth/change-password', {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword }),
  }, getToken() ?? undefined)
}
export async function changeEmail(newEmail: string, password: string) {
  return apiFetch<{ message: string; token: string; user: any }>('/api/auth/change-email', {
    method: 'PUT',
    body: JSON.stringify({ newEmail, password }),
  }, getToken() ?? undefined)
}
 

// ─── Categories ───────────────────────────────────────────────────────────────

export async function getCategories(): Promise<Category[]> {
  const data = await apiFetch<{ categories: any[] }>('/api/categories')
  return data.categories.map(mapCategory)
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    const data = await apiFetch<{ category: any }>(`/api/categories/${slug}`)
    return mapCategory(data.category)
  } catch {
    return null
  }
}

// ─── Products ─────────────────────────────────────────────────────────────────

export interface ProductFilters {
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  onSale?: boolean
  popular?: boolean
  sortBy?: 'price' | 'createdAt' | 'name' | 'stock'
  sortOrder?: 'asc' | 'desc'
  page?: number
  limit?: number
}

function buildProductParams(filters: ProductFilters): string {
  const params = new URLSearchParams()
  if (filters.search)    params.set('search', filters.search)
  if (filters.category)  params.set('category', filters.category)
  if (filters.minPrice)  params.set('minPrice', String(filters.minPrice))
  if (filters.maxPrice)  params.set('maxPrice', String(filters.maxPrice))
  if (filters.inStock)   params.set('inStock', 'true')
  if (filters.onSale)    params.set('onSale', 'true')
  if (filters.popular)   params.set('popular', 'true')
  if (filters.sortBy)    params.set('sortBy', filters.sortBy)
  if (filters.sortOrder) params.set('sortOrder', filters.sortOrder)
  if (filters.page)      params.set('page', String(filters.page))
  if (filters.limit)     params.set('limit', String(filters.limit))
  return params.toString()
}

export async function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const query = buildProductParams(filters)
  const data = await apiFetch<{ products: any[] }>(`/api/products${query ? `?${query}` : ''}`)
  return data.products.map(mapProduct)
}

export interface PagedProducts {
  products: Product[]
  total:    number
  page:     number
  pages:    number
}

export async function getProductsPaged(filters: ProductFilters = {}): Promise<PagedProducts> {
  const query = buildProductParams(filters)
  const data = await apiFetch<{ products: any[]; total: number; page: number; pages: number }>(
    `/api/products${query ? `?${query}` : ''}`
  )
  return {
    products: data.products.map(mapProduct),
    total:    data.total,
    page:     data.page,
    pages:    data.pages,
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const data = await apiFetch<{ product: any }>(`/api/products/${id}`)
    return mapProduct(data.product)
  } catch {
    return null
  }
}

export async function adminGetProductById(id: string): Promise<ProductWithMeta | null> {
  try {
    const data = await apiFetch<{ product: any }>(`/api/admin/products/${id}`, {}, getToken() ?? undefined)
    return mapProductFull(data.product)
  } catch {
    return null
  }
}

export async function getProductsByCategory(categoryId: string): Promise<Product[]> {
  return getProducts({ category: categoryId })
}

export async function searchProducts(query: string): Promise<Product[]> {
  return getProducts({ search: query })
}

export async function getOnSaleProducts(): Promise<Product[]> {
  return getProducts({ onSale: true, limit: 100 })
}

export async function getPopularProducts(): Promise<Product[]> {
  return getProducts({ popular: true, limit: 30 })
}

// ─── Sale Page ────────────────────────────────────────────────────────────────

export interface SalePageContent {
  heading:    string
  subheading: string
  isActive:   boolean
}

export async function getSalePage(): Promise<SalePageContent> {
  const data = await apiFetch<{ salePage: any }>('/api/sale-page')
  return {
    heading:    data.salePage?.heading    || 'Sale',
    subheading: data.salePage?.subheading || '',
    isActive:   data.salePage?.isActive   ?? true,
  }
}

export async function getSaleStatus(): Promise<boolean> {
  try {
    const page = await getSalePage()
    return page.isActive
  } catch {
    return true
  }
}

export async function updateSalePage(content: Partial<SalePageContent>): Promise<SalePageContent> {
  const data = await apiFetch<{ salePage: any }>('/api/sale-page', {
    method: 'PUT',
    body: JSON.stringify(content),
  }, getToken() ?? undefined)
  return {
    heading:    data.salePage?.heading    || 'Sale',
    subheading: data.salePage?.subheading || '',
    isActive:   data.salePage?.isActive   ?? true,
  }
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

export async function getCart(): Promise<Cart | null> {
  const token   = getToken()
  const guestId = getGuestId()
  try {
    // guestId hamesha bhejo (chahe token ho ya na ho) — agar token expired/invalid
    // nikla to backend isi guestId par consistently fallback kar sake, warna
    // "add to cart" aur "cart fetch" alag-alag identity par chale jaate the
    // aur drawer khaali dikhta tha jabke item asal mein add ho chuka hota tha
    const suffix = `?guestId=GUEST_${guestId}`
    if (token) {
      const data = await apiFetch<{ cart: any }>(`/api/cart${suffix}`, {}, token)
      return data.cart
    } else {
      const data = await apiFetch<{ cart: any }>(`/api/cart${suffix}`)
      return data.cart
    }
  } catch {
    return null
  }
}

export async function addToCart(productId: string, quantity = 1, size?: string, colour?: string) {
  const token   = getToken()
  const guestId = getGuestId()
  return apiFetch<{ cart: any }>('/api/cart', {
    method: 'POST',
    body: JSON.stringify({
      productId, quantity, size, colour,
      guestId, // hamesha bhejo — token invalid nikle to backend isi par fallback kare
    }),
  }, token ?? undefined)
}

export async function updateCartItem(productId: string, quantity: number, size?: string, colour?: string) {
  const token   = getToken()
  const guestId = getGuestId()
  return apiFetch<{ cart: any }>(`/api/cart/${productId}`, {
    method: 'PUT',
    body: JSON.stringify({
      quantity, size, colour,
      guestId, // hamesha bhejo — same reason as addToCart
    }),
  }, token ?? undefined)
}

export async function removeFromCart(productId: string) {
  const token   = getToken()
  const guestId = getGuestId()
  // guestId hamesha query mein bhejo, token ho ya na ho
  return apiFetch<{ cart: any }>(`/api/cart/${productId}?guestId=GUEST_${guestId}`, {
    method: 'DELETE',
  }, token ?? undefined)
}

export async function clearCart() {
  const token   = getToken()
  const guestId = getGuestId()
  return apiFetch<{ message: string }>(
    token ? '/api/cart' : `/api/cart?guestId=GUEST_${guestId}`,
    { method: 'DELETE' },
    token ?? undefined
  )
}



export async function mergeGuestCart(guestId: string) {
  return apiFetch<{ cart: any }>('/api/cart/merge', {
    method: 'POST',
    body: JSON.stringify({ guestId: `GUEST_${guestId}` }),
  }, getToken() ?? undefined)
}
// ─── Orders ───────────────────────────────────────────────────────────────────

export interface ShippingAddress {
  fullName: string
  phone: string
  alternatePhone?: string
  address: string
  city: string
  postalCode: string
}

export async function placeOrder(
  shippingAddress: ShippingAddress,
  paymentMethod = 'cash_on_delivery',
  guestId?: string,
  couponCode?: string,
  areaId?: string   // ── NEW: backend Area lookup isi field se hoti hai ──
) {
  return apiFetch<{ order: any; message: string }>('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      shippingAddress, paymentMethod,
      ...(guestId ? { guestId } : {}),
      ...(couponCode ? { couponCode } : {}),
      ...(areaId ? { areaId } : {}),   // ── NEW ──
    }),
  }, getToken() ?? undefined)
}

export async function getOrders(): Promise<Order[]> {
  const token = getToken()
  if (!token) return []
  const data = await apiFetch<{ orders: any[] }>('/api/orders', {}, token)
  return data.orders.map(mapOrder)
}

export async function getOrderById(id: string): Promise<Order | null> {
  try {
    const data = await apiFetch<{ order: any }>(`/api/orders/${id}`, {}, getToken() ?? undefined)
    return mapOrder(data.order)
  } catch {
    return null
  }
}

export async function cancelOrder(orderId: string) {
  return apiFetch<{ message: string }>(`/api/orders/${orderId}`, {
    method: 'PUT',
  }, getToken() ?? undefined)
}

export async function adminDeleteOrder(orderId: string) {
  return apiFetch<{ message: string }>(`/api/admin/orders/${orderId}`, {
    method: 'DELETE',
  }, getToken() ?? undefined)
}

// ─── Slider ───────────────────────────────────────────────────────────────────

export async function getSliders() {
  const data = await apiFetch<{ sliders: any[] }>('/api/slider')
  return data.sliders
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export async function adminGetDashboard() {
  return apiFetch<any>('/api/admin/dashboard', {}, getToken() ?? undefined)
}

export async function adminGetProducts(filters: ProductFilters = {}) {
  const params = new URLSearchParams()
  if (filters.search)   params.set('search', filters.search)
  if (filters.category) params.set('category', filters.category)
  if (filters.page)     params.set('page', String(filters.page))
  if (filters.limit)    params.set('limit', String(filters.limit))
  const query = params.toString()
  return apiFetch<{ products: any[]; total: number; pages: number }>(
    `/api/admin/products${query ? `?${query}` : ''}`,
    {},
    getToken() ?? undefined
  )
}

export async function adminCreateProduct(body: {
  name: string
  description: string
  price: number
  category: string
  stock?: number
  originalPrice?: number
  images?: string[]
  sizes?: { size: string; price: number; originalPrice?: number; stock: number }[]
  colours?: string[]
  sku?: string
  isActive?: boolean
}) {
  return apiFetch<{ product: any; message: string }>('/api/admin/products', {
    method: 'POST',
    body: JSON.stringify(body),
  }, getToken() ?? undefined)
}

export async function adminUpdateProduct(id: string, body: Partial<{
  name: string
  description: string
  price: number
  originalPrice: number
  stock: number
  isActive: boolean
  isOnSale: boolean
  isPopular: boolean
  sku: string
  colours: string[]
  sizes: { size: string; price: number; originalPrice?: number; stock: number }[]
  newImages: string[]
  deleteImages: string[]
  category: string
}>) {
  return apiFetch<{ product: any; message: string }>(`/api/admin/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  }, getToken() ?? undefined)
}

export async function adminDeleteProduct(id: string) {
  return apiFetch<{ message: string }>(`/api/admin/products/${id}`, {
    method: 'DELETE',
  }, getToken() ?? undefined)
}

export async function adminGetCategories() {
  const data = await apiFetch<{ categories: any[] }>('/api/admin/categories', {}, getToken() ?? undefined)
  return data.categories
}

export async function adminCreateCategory(body: { name: string; image?: string; isActive?: boolean; parentCategory?: string | null }) {
  return apiFetch<{ category: any; message: string }>('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(body),
  }, getToken() ?? undefined)
}

export async function adminUpdateCategory(id: string, body: Partial<{ name: string; image: string; isActive: boolean; parentCategory: string | null }>) {
  return apiFetch<{ category: any; message: string }>(`/api/admin/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  }, getToken() ?? undefined)
}

export async function adminDeleteCategory(id: string) {
  return apiFetch<{ message: string }>(`/api/admin/categories/${id}`, {
    method: 'DELETE',
  }, getToken() ?? undefined)
}

export async function adminReorderCategories(ids: string[], type: 'parent' | 'sub', parentId?: string) {
  const categories = ids.map((_id, index) => ({ _id, order: index }))
  return apiFetch<{ message: string }>('/api/admin/categories/reorder', {
    method: 'PUT',
    body: JSON.stringify({ categories }),
  }, getToken() ?? undefined)
}

export async function adminGetOrders(filters: { status?: string; page?: number; limit?: number; search?: string } = {}) {
  const params = new URLSearchParams()
  if (filters.status) params.set('status', filters.status)
  if (filters.page)   params.set('page', String(filters.page))
  if (filters.limit)  params.set('limit', String(filters.limit))
  if (filters.search) params.set('search', filters.search)
  const query = params.toString()
  return apiFetch<{ orders: any[]; total: number; pages: number }>(
    `/api/admin/orders${query ? `?${query}` : ''}`,
    {},
    getToken() ?? undefined
  )
}

export async function adminUpdateOrderStatus(orderId: string, status: string) {
  return apiFetch<{ order: any; message: string }>(`/api/admin/orders/${orderId}`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  }, getToken() ?? undefined)
}

export async function adminGetUsers(page = 1, limit = 20) {
  return apiFetch<{ users: any[]; total: number; pages: number }>(
    `/api/admin/users?page=${page}&limit=${limit}`,
    {},
    getToken() ?? undefined
  )
}

export async function adminDeleteUser(userId: string) {
  return apiFetch<{ message: string }>(`/api/admin/users/${userId}`, {
    method: 'DELETE',
  }, getToken() ?? undefined)
}

export async function uploadImageToServer(base64: string, type: 'product' | 'slider' | 'category' = 'product') {
  return apiFetch<{ images: { url: string; publicId: string }[]; urls: string[] }>('/api/upload', {
    method: 'POST',
    body: JSON.stringify({ image: base64, type }),
  }, getToken() ?? undefined)
}

// ─── Mappers ──────────────────────────────────────────────────────────────────

function mapCategory(c: any): Category {
  return {
    id:          c._id || c.id,
    name:        c.name,
    slug:        c.slug,
    image:       c.image?.url || c.image || '',
    description: c.description || '',
    order:       c.order || 0,
    parentCategory: c.parentCategory
      ? { id: c.parentCategory._id || c.parentCategory.id, name: c.parentCategory.name, slug: c.parentCategory.slug }
      : null,
  }
}

function getImageUrl(img: any): string {
  if (!img) return ''
  if (typeof img === 'string') return img
  return img.url || ''
}

function mapProduct(p: any): Product {
  const imageUrls: string[] = (p.images || []).map(getImageUrl).filter(Boolean)

  return {
    id:             p._id || p.id,
    name:           p.name,
    slug:           p.slug || p._id || p.id,
    price:          p.price,
    originalPrice:  p.originalPrice || undefined,
    image:          imageUrls[0] || '',
    images:         imageUrls,
    description:    p.description,
    category:       p.category?.name || p.category || '',
    categoryId:     p.category?._id || p.category?.id || p.categoryId || '',
    parentCategory: p.category?.parentCategory?.name || undefined,
    sizes:          p.sizes || [],
    colours:        p.colours || [],
    rating:         p.rating,
    reviews:        p.reviews,
    inStock:        p.stock > 0 || (p.sizes || []).some((s: any) => s.stock > 0),
    stock:          p.stock ?? 0,
    isPopular:      !!p.isPopular,
    isOnSale:       !!p.isOnSale,
  } as Product & { stock?: number }
}

export type ProductWithMeta = Product & {
  sku?:        string
  isActive?:   boolean
  stock?:      number
  _rawImages?: { url: string; publicId: string }[]
}

export function mapProductFull(p: any): ProductWithMeta {
  const rawImages: { url: string; publicId: string }[] = (p.images || []).map((i: any) =>
    typeof i === 'string'
      ? { url: i, publicId: '' }
      : { url: i.url || '', publicId: i.publicId || '' }
  )

  return {
    id:             p._id || p.id,
    name:           p.name,
    slug:           p.slug || p._id || p.id,
    price:          p.price,
    originalPrice:  p.originalPrice || undefined,
    image:          rawImages[0]?.url || '',
    images:         rawImages.map(i => i.url),
    description:    p.description,
    category:       p.category?.name || p.category || '',
    categoryId:     p.category?._id || p.category?.id || p.categoryId || '',
    parentCategory: p.category?.parentCategory?.name || undefined,
    sizes:          p.sizes || [],
    colours:        p.colours || [],
    rating:         p.rating,
    reviews:        p.reviews,
    inStock:        p.stock > 0 || (p.sizes || []).some((s: any) => s.stock > 0),
    sku:            p.sku      || '',
    isActive:       p.isActive !== undefined ? p.isActive : true,
    isPopular:      !!p.isPopular,
    isOnSale:       !!p.isOnSale,
    stock:          p.stock    ?? 0,
    _rawImages:     rawImages,
  }
}

function mapOrder(o: any): Order {
  return {
    id:              o._id || o.id,
    orderNumber:     o.orderNumber || (o._id?.slice(-8) || '').toUpperCase(),
    customerName:    o.user?.name || '',
    email:           o.user?.email || '',
    totalAmount:     o.totalAmount,
    discount:        o.discount || '',
    couponCode:      o.couponCode || '',
    // ── NEW: yeh 2 fields hi pehle missing thin, isi wajah se area / amount show nahi ho rahe thay ──
    areaName:        o.areaName || '',
    deliveryCharge:  o.deliveryCharge,
    status:          o.status,
    shippingAddress: o.shippingAddress || null,
    items: (o.items || []).map((item: any) => ({
      productId:   item.product?._id || item.product || item.productId,
      productName: item.name || item.productName,
      quantity:    item.quantity,
      price:       item.price,
      size:        item.size   || undefined,
      colour:      item.colour || item.color || undefined,
      image:       item.image  || item.product?.images?.[0]?.url || undefined,
      sku:         item.sku    || item.product?.sku || undefined,
    })),
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  }
}

export async function trackOrder(trackingNumber: string) {
  return apiFetch<{ order: any }>(`/api/orders/track?number=${encodeURIComponent(trackingNumber)}`)
}

export async function getUserOrders(status = '') {
  const params = status ? `?status=${status}` : ''
  const data = await apiFetch<{ orders: any[] }>(`/api/orders${params}`, {}, getToken() ?? undefined)
  return data.orders
}

export async function submitReview(orderId: string, rating: number, comment: string) {
  return apiFetch<{ order: any; message: string }>('/api/orders/review', {
    method: 'POST',
    body: JSON.stringify({ orderId, rating, comment }),
  }, getToken() ?? undefined)
}

// ─── Coupons ──────────────────────────────────────────────────────────────────

export async function applyCoupon(code: string, cartTotal: number) {
  const guestId = getGuestId()
  const token   = getToken()
  return apiFetch<{ coupon: any; discount: number; discountedTotal: number }>('/api/coupons/apply', {
    method: 'POST',
    body: JSON.stringify({
      code, cartTotal,
      ...(!token ? { guestId: `GUEST_${guestId}` } : {}),
    }),
  }, token ?? undefined)
}

export async function getUserCoupons() {
  const token   = getToken()
  const guestId = getGuestId()
  const userId  = token ? 'me' : `GUEST_${guestId}`
  return apiFetch<{
    coupons: {
      code:        string
      discount:    number
      type:        'percentage' | 'fixed'
      alreadyUsed: boolean
      expiresAt:   string
    }[]
  }>(`/api/coupons?userId=${encodeURIComponent(userId)}`)
}

export async function adminGetCoupons() {
  return apiFetch<{ coupons: any[] }>('/api/admin/coupons', {}, getToken() ?? undefined)
}

export async function adminCreateCoupon(body: {
  code: string; discount: number; type: 'percentage' | 'fixed'; maxUses: number; expiresAt: string;
}) {
  return apiFetch<{ coupon: any; message: string }>('/api/admin/coupons', {
    method: 'POST',
    body: JSON.stringify(body),
  }, getToken() ?? undefined)
}

export async function adminUpdateCoupon(id: string, body: any) {
  return apiFetch<{ coupon: any; message: string }>(`/api/admin/coupons/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  }, getToken() ?? undefined)
}

export async function adminDeleteCoupon(id: string) {
  return apiFetch<{ message: string }>(`/api/admin/coupons/${id}`, {
    method: 'DELETE',
  }, getToken() ?? undefined)
}

// ─── Testimonials (public — guest bhi submit kar sakte hain) ─────────────────

export async function submitTestimonial(body: {
  name: string
  phone: string
  rating: number
  comment?: string
  orderId?: string
}) {
  return apiFetch<{ testimonial: any; message: string }>('/api/testimonials', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function getTestimonials(limit = 6) {
  const data = await apiFetch<{ testimonials: any[] }>(`/api/testimonials?limit=${limit}`)
  return data.testimonials
}

export async function adminGetTestimonials() {
  const data = await apiFetch<{ testimonials: any[] }>('/api/admin/testimonials', {}, getToken() ?? undefined)
  return data.testimonials
}

export async function adminDeleteTestimonial(id: string) {
  return apiFetch<{ message: string }>(`/api/admin/testimonials/${id}`, {
    method: 'DELETE',
  }, getToken() ?? undefined)
}
export async function adminToggleTestimonialVisibility(id: string) {
  return apiFetch<{ testimonial: any; message: string }>(`/api/admin/testimonials/${id}`, {
    method: 'PATCH',
  }, getToken() ?? undefined)
}

// ─── Areas (public) ────────────────────────────────────────────────────────────

export interface DeliveryArea {
  _id: string
  name: string
  city: string
  deliveryCharge: number
  isActive?: boolean
  order?: number
}

export async function getAreas(): Promise<DeliveryArea[]> {
  const data = await apiFetch<{ areas: DeliveryArea[] }>('/api/areas')
  return data.areas
}

// ─── Areas (admin) ──────────────────────────────────────────────────────────────

export async function adminGetAreas() {
  const data = await apiFetch<{ areas: any[] }>('/api/admin/areas', {}, getToken() ?? undefined)
  return data.areas
}

export async function adminCreateArea(body: {
  name: string
  city?: string
  deliveryCharge: number
  isActive?: boolean
  order?: number
}) {
  return apiFetch<{ area: any; message: string }>('/api/admin/areas', {
    method: 'POST',
    body: JSON.stringify(body),
  }, getToken() ?? undefined)
}

export async function adminUpdateArea(id: string, body: Partial<{
  name: string
  city: string
  deliveryCharge: number
  isActive: boolean
  order: number
}>) {
  return apiFetch<{ area: any; message: string }>(`/api/admin/areas/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  }, getToken() ?? undefined)
}

export async function adminDeleteArea(id: string) {
  return apiFetch<{ message: string }>(`/api/admin/areas/${id}`, {
    method: 'DELETE',
  }, getToken() ?? undefined)
}