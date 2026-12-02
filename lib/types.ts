export interface Category {
  id: string
  name: string
  slug: string
  image: string
  description: string
  order: number
  parentCategory?: { id: string; name: string; slug: string } | null
}

export interface ProductColour {
  name:  string
  image?: string
  stock?: number
}

export interface Product {
  id: string
  name: string
  slug: string
  price: number
  originalPrice?: number
  image: string
  images: string[]
  description: string
  category: string
  categoryId: string
  parentCategory?: string
  sizes: any[]
  colours: ProductColour[]
  rating?: number
  reviews?: any[]
  inStock: boolean
  sku?: string
  isActive?: boolean
  stock?: number
  isPopular?: boolean
  isOnSale?: boolean
}

export interface OrderItem {
  productId: string
  productName: string
  quantity: number
  price: number
  size?: string
  colour?: string
  image?: string
  sku?: string
}

export interface Order {
  id: string
  orderNumber: string
  customerName: string
  email: string
  totalAmount: number
  discount?: number
  couponCode?: string
  areaName?: string
  deliveryCharge?: number
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  items: OrderItem[]
  shippingAddress?: {
    fullName: string
    phone: string
    alternatePhone?: string
    address: string
    city: string
    postalCode: string
  }
  createdAt: string
  updatedAt: string
}

export interface CartItem {
  product: {
    _id: string
    name: string
    price: number
    images: { url: string }[]
    stock: number
    isActive: boolean
  }
  quantity: number
  price: number
  size?: string | { size: string; price: number }
  colour?: string
}

export interface Cart {
  _id?: string
  user: string
  items: CartItem[]
  totalAmount: number
}

export interface AdminUser {
  id: string
  email: string
  name: string
  role: 'admin' | 'editor'
  createdAt: string
}