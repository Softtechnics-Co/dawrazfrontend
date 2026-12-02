
// Site Constants
export const SITE_NAME = "Dawra'z Collection"
export const SITE_DESCRIPTION = "Luxury Fashion & Lifestyle"

export const NAV_LINKS = [
  { name: 'Home', href: '/' },
  { name: 'Categories', href: '/categories' },
  { name: 'Sale', href: '/sale' },
  { name: 'Track Order', href: '/track-order' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
  { name: 'FAQ', href: '/faq' },
]

// Admin Navigation Links
export const ADMIN_NAV_LINKS = [
  { name: 'Dashboard', href: '/admin', icon: 'LayoutDashboard' },
  { name: 'Categories', href: '/admin/categories', icon: 'Layers' },
  { name: 'Products', href: '/admin/products', icon: 'Package' },
  { name: 'Orders', href: '/admin/orders', icon: 'ShoppingCart' },
  { name: 'Settings', href: '/admin/settings', icon: 'Settings' },
]

export const COLORS = {
  primary: '#D2A123',
  primaryLight: '#FFE082',
  primaryDark: '#A18817',
  background: '#FFFFFF',
  surface: '#FFFDF0',
  text: '#333333',
  textLight: '#666666',
  border: '#E0E0E0',
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FF9800',
  info: '#2196F3',
}

export const ORDER_STATUS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const ADMIN_ROLES = {
  admin: 'Admin',
  editor: 'Editor',
}