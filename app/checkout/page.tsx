'use client'

import { useEffect, useRef, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { getCart, placeOrder, applyCoupon, getAreas, DeliveryArea, getAddresses, addAddress, getMe, mergeGuestCart } from '@/lib/api'
import { Cart } from '@/lib/types'
import { MapPin, Phone, User, Mail, CheckCircle, Loader2, CreditCard, Truck, Tag, ChevronDown, ShoppingBag, Lock, Navigation, X } from 'lucide-react'

const DEFAULT_DELIVERY = 300
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const COLOUR_MAP: Record<string, string> = {
  red: '#ef4444', blue: '#3b82f6', green: '#22c55e', black: '#111827',
  white: '#e5e7eb', yellow: '#eab308', pink: '#ec4899', purple: '#a855f7',
  orange: '#f97316', gray: '#6b7280', grey: '#6b7280', brown: '#92400e',
  navy: '#1e3a5f', beige: '#d4b483', gold: '#d4a017', silver: '#9ca3af',
}

const KARACHI_AREAS = [
  'Saddar', 'M.A. Jinnah Road', 'Tariq Road', 'Zaibunissa Street (Elphinstone)',
  'Bolton Market', 'Jodia Bazar',
  'DHA Phase 1', 'DHA Phase 2', 'DHA Phase 3', 'DHA Phase 4', 'DHA Phase 5',
  'DHA Phase 6', 'DHA Phase 7', 'DHA Phase 8',
  'Clifton Block 1', 'Clifton Block 2', 'Clifton Block 3', 'Clifton Block 4',
  'Clifton Block 5', 'Clifton Block 6', 'Clifton Block 7', 'Clifton Block 8', 'Clifton Block 9',
  'Bath Island', 'Boat Basin',
  'Gulshan-e-Iqbal Block 1', 'Gulshan-e-Iqbal Block 2', 'Gulshan-e-Iqbal Block 3',
  'Gulshan-e-Iqbal Block 4', 'Gulshan-e-Iqbal Block 5', 'Gulshan-e-Iqbal Block 6',
  'Gulshan-e-Iqbal Block 7', 'Gulshan-e-Iqbal Block 10A', 'Gulshan-e-Iqbal Block 13', 'Gulshan-e-Iqbal Block 14',
  'Gulistan-e-Jauhar Block 1', 'Gulistan-e-Jauhar Block 2', 'Gulistan-e-Jauhar Block 3',
  'Gulistan-e-Jauhar Block 4', 'Gulistan-e-Jauhar Block 5', 'Gulistan-e-Jauhar Block 6',
  'Gulistan-e-Jauhar Block 7', 'Gulistan-e-Jauhar Block 8', 'Gulistan-e-Jauhar Block 10',
  'Gulistan-e-Jauhar Block 11', 'Gulistan-e-Jauhar Block 12', 'Gulistan-e-Jauhar Block 13',
  'Gulistan-e-Jauhar Block 14', 'Gulistan-e-Jauhar Block 15', 'Gulistan-e-Jauhar Block 16',
  'Gulistan-e-Jauhar Block 17', 'Gulistan-e-Jauhar Block 18', 'Gulistan-e-Jauhar Block 19',
  'PECHS Block A', 'PECHS Block B', 'PECHS Block C', 'PECHS Block D', 'PECHS Block E',
  'PECHS Block F', 'PECHS Block G', 'Bahadurabad', 'Nursery', 'KDA Officers Society',
  'North Nazimabad Block A', 'North Nazimabad Block B', 'North Nazimabad Block C',
  'North Nazimabad Block D', 'North Nazimabad Block E', 'North Nazimabad Block F',
  'North Nazimabad Block H', 'North Nazimabad Block J', 'North Nazimabad Block K',
  'North Nazimabad Block L', 'North Nazimabad Block N', 'North Nazimabad Block P',
  'North Nazimabad Block Q', 'Liaquatabad',
  'Federal B. Area Block 1', 'Federal B. Area Block 2', 'Federal B. Area Block 3',
  'Federal B. Area Block 4', 'Federal B. Area Block 5', 'Federal B. Area Block 6',
  'Federal B. Area Block 7', 'Federal B. Area Block 8', 'Federal B. Area Block 9',
  'Federal B. Area Block 10', 'Federal B. Area Block 11', 'Federal B. Area Block 12',
  'Federal B. Area Block 13', 'Federal B. Area Block 14', 'Federal B. Area Block 15',
  'Federal B. Area Block 16', 'Federal B. Area Block 17', 'Federal B. Area Block 18',
  'Federal B. Area Block 19', 'Federal B. Area Block 20',
  'Surjani Town Sector 4', 'Surjani Town Sector 5', 'Surjani Town Sector 6',
  'Surjani Town Sector 7', 'Surjani Town Sector 7-A',
  'Nazimabad Block 1', 'Nazimabad Block 2', 'Nazimabad Block 3', 'Nazimabad Block 4', 'Nazimabad Block 5',
  'Malir Colony', 'Malir City', 'Korangi Industrial Area', 'Korangi Township',
  'Landhi Industrial Area', 'Shah Faisal Colony',
  'Orangi Town Sector 5', 'Orangi Town Sector 6', 'Orangi Town Sector 7',
  'Orangi Town Sector 8', 'Orangi Town Sector 9', 'Orangi Town Sector 10',
  'Orangi Town Sector 11', 'Orangi Town Sector 12', 'Baldia Town',
  'Keamari', 'Garden', 'Lyari', 'Ranchore Line',
  'Scheme 33', 'Scheme 36', 'Karachi University Road', 'Buffer Zone', 'New Karachi',
  'Near Dolmen Mall Clifton', 'Near Dolmen Mall Tariq Road', 'Near Dolmen Mall Hyderi',
  'Near Lucky One Mall', 'Near Ocean Mall', 'Near Forum Mall', 'Near Millennium Mall', 'Near Atrium Mall',
]

function getSizeLabel(raw: unknown): string {
  if (!raw) return ''
  if (typeof raw === 'string') return raw
  if (typeof raw === 'object' && raw !== null && 'size' in raw) return (raw as any).size ?? ''
  return ''
}

function getColourLabel(raw: unknown): string {
  if (!raw) return ''
  if (typeof raw === 'string') return raw
  return ''
}

function formatPhone(value: string): string {
  const hasPlus = value.startsWith('+')
  let digits = value.replace(/\D/g, '')
  if (hasPlus) return '+' + digits
  if (digits.startsWith('0') && digits.length <= 11) {
    const part1 = digits.slice(0, 4)
    const part2 = digits.slice(4, 11)
    if (digits.length <= 4) return part1
    return `${part1} ${part2}`
  }
  return digits
}

function cleanPhoneForSubmit(value: string): string {
  return value.replace(/[\s-]/g, '')
}

function isValidPakistaniPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-().+]/g, '')
  if (/^\d{10,11}$/.test(cleaned)) return true
  if (/^92\d{10}$/.test(cleaned)) return true
  if (/^\+92\d{10}$/.test(cleaned)) return true
  return false
}

function ColourDot({ colour }: { colour: string }) {
  const bg = COLOUR_MAP[colour.toLowerCase()] ?? colour
  const isLight = ['white', 'beige', 'silver', 'yellow'].includes(colour.toLowerCase())
  return (
    <span className="w-2.5 h-2.5 rounded-full inline-block flex-shrink-0 border"
      style={{ backgroundColor: bg, borderColor: isLight ? '#d1d5db' : bg }} />
  )
}

function SInput({ icon, error, ...props }: any) {
  return (
    <div className="relative">
      {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>}
      <input
        {...props}
        className={`w-full ${icon ? 'pl-9' : 'px-3'} pr-3 py-[11px] border rounded-md text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 transition-all bg-white ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-gray-300 focus:border-[#002440] focus:ring-[#002440]/20'
        }`}
      />
    </div>
  )
}

function LandmarkInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <Navigation size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      <input
        type="text"
        list="landmark-suggestions"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Nearest famous place (optional)"
        className="w-full pl-9 pr-3 py-[11px] border border-gray-300 rounded-md text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#002440]/20 focus:border-[#002440] transition-all bg-white"
      />
      <datalist id="landmark-suggestions">
        {KARACHI_AREAS.map(area => (
          <option key={area} value={area} />
        ))}
      </datalist>
    </div>
  )
}

function AreaSelect({
  areas, areasLoading, value, onChange, error,
}: {
  areas: DeliveryArea[]
  areasLoading: boolean
  value: string
  onChange: (v: string) => void
  error?: boolean
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery]   = useState('')
  const wrapRef  = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const selected = areas.find(a => a._id === value) || null

  const filteredAreas = query.trim()
    ? areas.filter(a => a.name.toLowerCase().includes(query.trim().toLowerCase()))
    : areas

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setIsOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleFocus() {
    if (areasLoading) return
    setIsOpen(true)
    setQuery('')
  }

  function handleSelect(a: DeliveryArea) {
    onChange(a._id)
    setIsOpen(false)
    setQuery('')
    inputRef.current?.blur()
  }

  // While the dropdown is open, the field shows what the person is typing (query).
  // While closed, it shows the selected area's name (or placeholder).
  const displayValue = isOpen ? query : (selected ? selected.name : '')

  return (
    <div className="relative" ref={wrapRef}>
      <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10" />
      <input
        ref={inputRef}
        type="text"
        value={displayValue}
        onFocus={handleFocus}
        onChange={e => setQuery(e.target.value)}
        disabled={areasLoading}
        placeholder={areasLoading ? 'Loading delivery areas...' : 'Select your delivery area'}
        className={`w-full pl-9 pr-8 py-[11px] border rounded-md text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 transition-all bg-white disabled:bg-gray-50 disabled:text-gray-400 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-gray-300 focus:border-[#002440] focus:ring-[#002440]/20'
        }`}
      />
      <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none transition-transform ${isOpen ? 'rotate-180' : ''}`} />

      {isOpen && (
        <div className="absolute z-30 mt-1.5 w-full bg-white border border-gray-200 rounded-md shadow-lg overflow-hidden">
          <div className="max-h-56 overflow-y-auto overscroll-contain">
            {filteredAreas.length === 0 ? (
              <p className="px-4 py-3 text-sm text-gray-400">No matching areas found</p>
            ) : (
              filteredAreas.map(a => (
                <button
                  key={a._id}
                  type="button"
                  onClick={() => handleSelect(a)}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors flex items-center justify-between ${
                    a._id === value ? 'bg-[#002440]/5 text-[#002440] font-medium' : 'text-gray-700'
                  }`}
                >
                  <span>{a.name}</span>
                  {a._id === value && <CheckCircle size={13} className="text-[#002440] flex-shrink-0" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function CouponBox({
  couponInput, setCouponInput, appliedCoupon, couponLoading, couponError, onApply, onRemove,
}: {
  couponInput: string
  setCouponInput: (v: string) => void
  appliedCoupon: { code: string } | null
  couponLoading: boolean
  couponError: string
  onApply: () => void
  onRemove: () => void
}) {
  return (
    <div className="border border-gray-200 rounded-md p-3 bg-white">
      {appliedCoupon ? (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag size={14} className="text-green-600" />
            <span className="text-sm font-semibold text-green-700">{appliedCoupon.code} applied</span>
          </div>
          <button onClick={onRemove} className="text-xs text-red-500 hover:underline font-medium flex items-center gap-1">
            <X size={12} /> Remove
          </button>
        </div>
      ) : (
        <>
          <p className="text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1.5">
            <Tag size={13} /> Have a coupon code?
          </p>
          <div className="flex gap-2">
            <input
              value={couponInput}
              onChange={e => setCouponInput(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && onApply()}
              placeholder="Enter coupon code"
              className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-md text-sm uppercase tracking-wide focus:outline-none focus:border-[#002440] focus:ring-1 focus:ring-[#002440]/20"
            />
            <button
              onClick={onApply}
              disabled={couponLoading || !couponInput.trim()}
              className="bg-[#002440] hover:bg-[#001828] disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-md transition-colors flex items-center gap-1.5 flex-shrink-0"
            >
              {couponLoading ? <Loader2 size={14} className="animate-spin" /> : 'Apply'}
            </button>
          </div>
          {couponError && <p className="text-xs text-red-500 mt-2">{couponError}</p>}
        </>
      )}
    </div>
  )
}

function OrderSummary({
  items, subtotal, discount, appliedCoupon, grandTotal, totalItems, deliveryCharge,
  couponInput, setCouponInput, couponLoading, couponError, onApplyCoupon, onRemoveCoupon,
}: any) {
  return (
    <div className="space-y-5">
      <div className="space-y-4 max-h-72 overflow-y-auto">
        {items.map((item: any, idx: number) => {
          const sizeLabel   = getSizeLabel(item.size)
          const colourLabel = getColourLabel(item.colour)
          const imgUrl      = item.product.images?.[0]?.url
          return (
            <div key={`${item.product._id}-${idx}`} className="flex items-center gap-3">
              <div className="relative flex-shrink-0">
                <div className="relative w-[60px] h-[60px] rounded-lg overflow-hidden bg-white border border-gray-200 shadow-sm">
                  {imgUrl
                    ? <Image src={imgUrl} alt={item.product.name} fill className="object-cover" sizes="60px" />
                    : <div className="w-full h-full bg-gray-100" />
                  }
                </div>
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-gray-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                  {item.quantity}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 line-clamp-2 leading-snug">{item.product.name}</p>
                {(sizeLabel || colourLabel) && (
                  <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                    {sizeLabel && <span className="text-xs text-gray-500">{sizeLabel}</span>}
                    {sizeLabel && colourLabel && <span className="text-gray-300 text-xs">·</span>}
                    {colourLabel && (
                      <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                        <ColourDot colour={colourLabel} /> {colourLabel}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <p className="text-sm font-semibold text-gray-800 flex-shrink-0">
                Rs.{(item.price * item.quantity).toLocaleString()}
              </p>
            </div>
          )
        })}
      </div>

      <CouponBox
        couponInput={couponInput}
        setCouponInput={setCouponInput}
        appliedCoupon={appliedCoupon}
        couponLoading={couponLoading}
        couponError={couponError}
        onApply={onApplyCoupon}
        onRemove={onRemoveCoupon}
      />

      <div className="border-t border-gray-200 pt-4 space-y-2 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal · {totalItems} item{totalItems !== 1 ? 's' : ''}</span>
          <span>Rs.{subtotal.toLocaleString()}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-green-600 font-medium">
            <span className="flex items-center gap-1"><Tag size={12} />{appliedCoupon ? `Coupon (${appliedCoupon.code})` : 'Discount'}</span>
            <span>-Rs.{discount.toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between text-gray-600">
          <span>Delivery Charges</span>
          <span>Rs.{deliveryCharge.toLocaleString()}</span>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-4 flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700">Total</span>
        <div className="text-right">
          <span className="text-xs text-gray-400 mr-1">PKR</span>
          <span className="text-2xl font-bold text-gray-900">Rs.{grandTotal.toLocaleString()}</span>
        </div>
      </div>

      {discount > 0 && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-md px-3 py-2">
          <CheckCircle size={13} className="text-green-600 flex-shrink-0" />
          <span className="text-xs text-green-700 font-medium">You saved Rs.{discount.toLocaleString()} with coupon</span>
        </div>
      )}
    </div>
  )
}

function MobileOrderSummary({
  items, subtotal, discount, appliedCoupon, grandTotal, open, onToggle, deliveryCharge,
  couponInput, setCouponInput, couponLoading, couponError, onApplyCoupon, onRemoveCoupon,
}: any) {
  return (
    <div className="lg:hidden border-b border-gray-200 bg-gray-50">
      <button onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-[#002440]">
        <span className="flex items-center gap-2">
          <ShoppingBag size={15} />
          {open ? 'Hide order summary' : 'Show order summary'}
          <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
        <span className="font-bold text-gray-900">Rs.{grandTotal.toLocaleString()}</span>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-3 bg-white border-t border-gray-100">
          {items.map((item: any, idx: number) => {
            const imgUrl = item.product.images?.[0]?.url
            return (
              <div key={idx} className="flex items-center gap-3 pt-3">
                <div className="relative flex-shrink-0">
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                    {imgUrl ? <Image src={imgUrl} alt={item.product.name} fill className="object-cover" sizes="48px" /> : null}
                  </div>
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-gray-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-800 line-clamp-1">{item.product.name}</p>
                </div>
                <p className="text-xs font-bold text-gray-800">Rs.{(item.price * item.quantity).toLocaleString()}</p>
              </div>
            )
          })}

          <CouponBox
            couponInput={couponInput}
            setCouponInput={setCouponInput}
            appliedCoupon={appliedCoupon}
            couponLoading={couponLoading}
            couponError={couponError}
            onApply={onApplyCoupon}
            onRemove={onRemoveCoupon}
          />

          <div className="border-t border-gray-100 pt-3 space-y-1.5 text-xs text-gray-500">
            <div className="flex justify-between"><span>Subtotal</span><span>Rs.{subtotal.toLocaleString()}</span></div>
            {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-Rs.{discount.toLocaleString()}</span></div>}
            <div className="flex justify-between"><span>Delivery Charges</span><span>Rs.{deliveryCharge.toLocaleString()}</span></div>
            <div className="flex justify-between font-bold text-sm text-gray-900 pt-1.5 border-t border-gray-100">
              <span>Total</span><span>Rs.{grandTotal.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function CheckoutContent() {
  const router        = useRouter()
  const searchParams  = useSearchParams()
  const urlCouponCode = searchParams.get('coupon') || ''
  const urlDiscount   = Number(searchParams.get('discount')) || 0

  const [cart, setCart]               = useState<Cart | null>(null)
  const [loading, setLoading]         = useState(true)
  const [placing, setPlacing]         = useState(false)
  const [error, setError]             = useState('')
  const [step, setStep]               = useState<'address' | 'confirm'>('address')
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [phoneError, setPhoneError]   = useState(false)
  const [emailError, setEmailError]   = useState(false)

  const [couponInput, setCouponInput]       = useState(urlCouponCode)
  const [appliedCoupon, setAppliedCoupon]   = useState<{ code: string } | null>(urlCouponCode ? { code: urlCouponCode } : null)
  const [discount, setDiscount]             = useState(urlDiscount)
  const [couponLoading, setCouponLoading]   = useState(false)
  const [couponError, setCouponError]       = useState('')

  const [areas, setAreas]               = useState<DeliveryArea[]>([])
  const [areasLoading, setAreasLoading] = useState(true)
  const [selectedAreaId, setSelectedAreaId] = useState('')
  const [areaError, setAreaError]       = useState(false)

  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', alternatePhone: '', address: '', landmark: '', city: 'Karachi', postalCode: '',
  })

  const [savedAddresses, setSavedAddresses]   = useState<any[]>([])
  const [selectedAddrId, setSelectedAddrId]   = useState('')
  const [saveThisAddress, setSaveThisAddress] = useState(false)

  // MANDATORY signup — guest checkout completely removed
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/signup?redirect=/checkout')
      return
    }

    // agar pichli baar login/signup ke waqt guest cart merge fail ho gaya tha
    // (slow network waghera), to guestId ab bhi localStorage mein pada hoga —
    // yahan retry kar lo taake purana add-to-cart data cart mein wapas aa jaye
    const pendingGuestId = localStorage.getItem('guestId')
    const mergeIfPending = pendingGuestId
      ? mergeGuestCart(pendingGuestId).then(() => localStorage.removeItem('guestId')).catch(() => {})
      : Promise.resolve()

    mergeIfPending.finally(() => {
      getCart().then(c => {
        if (!c || c.items.length === 0) { router.push('/cart'); return }
        setCart(c)
      }).finally(() => setLoading(false))
    })

    // ✅ NEW: logged-in user ka email auto-fill karo
    getMe().then(res => {
      if (res?.user?.email) {
        setForm(p => ({ ...p, email: res.user.email }))
      }
    }).catch(() => {})

    getAddresses().then(addrs => {
      setSavedAddresses(addrs)
      const def = addrs.find((a: any) => a.isDefault) || addrs[0]
      if (def) applyAddress(def)
    }).catch(() => {})
  }, [router])

  function applyAddress(addr: any) {
    setSelectedAddrId(addr._id)
    setForm(p => ({
      ...p,
      fullName: addr.fullName, phone: addr.phone,
      alternatePhone: addr.alternatePhone || '',
      address: addr.address, city: addr.city || 'Karachi',
      postalCode: addr.postalCode || '',
    }))
  }

  useEffect(() => {
    getAreas()
      .then(setAreas)
      .catch(() => setAreas([]))
      .finally(() => setAreasLoading(false))
  }, [])

  const selectedArea   = areas.find(a => a._id === selectedAreaId) || null
  const deliveryCharge = selectedArea ? selectedArea.deliveryCharge : DEFAULT_DELIVERY

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    if (name === 'phone') {
      setPhoneError(false)
      const formatted = formatPhone(value)
      setForm(p => ({ ...p, phone: formatted }))
    } else if (name === 'alternatePhone') {
      const formatted = formatPhone(value)
      setForm(p => ({ ...p, alternatePhone: formatted }))
    } else if (name === 'email') {
      setEmailError(false)
      setForm(p => ({ ...p, email: value }))
    } else {
      setForm(p => ({ ...p, [name]: value }))
    }
    setError('')
  }

  async function handleApplyCoupon() {
    if (!couponInput.trim()) return
    const currentSubtotal = (cart?.items || []).reduce((s, i) => s + i.price * i.quantity, 0)
    try {
      setCouponLoading(true)
      setCouponError('')
      const res = await applyCoupon(couponInput.trim().toUpperCase(), currentSubtotal)
      setDiscount(res.discount)
      setAppliedCoupon({ code: res.coupon.code })
    } catch (e: any) {
      setCouponError(e.message || 'Coupon apply nahi ho saka')
      setDiscount(0)
      setAppliedCoupon(null)
    } finally {
      setCouponLoading(false)
    }
  }

  function handleRemoveCoupon() {
    setAppliedCoupon(null)
    setDiscount(0)
    setCouponInput('')
    setCouponError('')
  }

  function handleAddressSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!form.fullName.trim()) { setError('Please enter your full name'); return }

    if (!form.email.trim()) { setError('Please enter your email'); return }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setEmailError(true)
      setError('Please enter a valid email address')
      return
    }

    if (!form.phone.trim()) { setError('Please enter your phone number'); return }
    if (!isValidPakistaniPhone(form.phone)) {
      setPhoneError(true)
      setError('Please enter a valid Pakistani number (e.g. 03001234567)')
      return
    }
    if (form.alternatePhone.trim() && !isValidPakistaniPhone(form.alternatePhone)) {
      setError('Alternate phone number is invalid, please check or remove it')
      return
    }
    if (!form.address.trim()) { setError('Please enter your address'); return }

    if (!areasLoading && areas.length > 0 && !selectedAreaId) {
      setAreaError(true)
      setError('Please select your delivery area')
      return
    }

    setError('')
    setPhoneError(false)
    setEmailError(false)
    setAreaError(false)
    setStep('confirm')
  }

  async function handlePlaceOrder() {
    try {
      setPlacing(true); setError('')

      const fullAddress = form.landmark
        ? `${form.address} — Near ${form.landmark}`
        : form.address

      const cleanedPhone    = cleanPhoneForSubmit(form.phone)
      const cleanedAltPhone = form.alternatePhone.trim() ? cleanPhoneForSubmit(form.alternatePhone) : undefined

      // guestId completely removed — user always logged-in here
      const res = await placeOrder(
        {
          fullName:   form.fullName,
          email:      form.email.trim(),
          phone:      cleanedPhone,
          alternatePhone: cleanedAltPhone,
          address:    fullAddress,
          city:       form.city,
          postalCode: form.postalCode,
        } as any,
        'cash_on_delivery',
        undefined,
        appliedCoupon?.code,
        selectedArea?._id
      )

      if (saveThisAddress && !selectedAddrId) {
        addAddress({
          fullName: form.fullName, phone: cleanedPhone, alternatePhone: cleanedAltPhone,
          address: fullAddress, city: form.city, postalCode: form.postalCode,
        }).catch(() => {})
      }

      router.push(`/order-success?id=${res.order._id}&tracking=${res.order.trackingNumber || ''}`)
    } catch (e: any) {
      setError(e.message || 'Order could not be placed, please try again')
      setStep('address')
    } finally {
      setPlacing(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <Loader2 size={28} className="animate-spin text-gray-400" />
    </div>
  )

  const items      = cart?.items || []
  const subtotal   = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const totalItems = items.reduce((s, i) => s + i.quantity, 0)
  const grandTotal = subtotal - discount + deliveryCharge

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">

      <div className="flex-1 lg:max-w-[55%] flex flex-col">

        <MobileOrderSummary
          items={items} subtotal={subtotal} discount={discount} appliedCoupon={appliedCoupon}
          grandTotal={grandTotal} deliveryCharge={deliveryCharge} open={summaryOpen} onToggle={() => setSummaryOpen(p => !p)}
          couponInput={couponInput} setCouponInput={setCouponInput}
          couponLoading={couponLoading} couponError={couponError}
          onApplyCoupon={handleApplyCoupon} onRemoveCoupon={handleRemoveCoupon}
        />

        <div className="px-5 sm:px-10 lg:px-16 xl:px-24 py-8 lg:py-12 flex-1">

          <div className="mb-8 hidden lg:block">
            <h1 className="text-xl font-black text-[#002440] tracking-tight">Dawraz Collection</h1>
          </div>

          <nav className="flex items-center gap-2 text-xs text-gray-400 mb-7">
            <button onClick={() => router.push('/cart')} className="hover:text-gray-700 transition-colors">Cart</button>
            <span className="text-gray-300">›</span>
            <span className={step === 'address' ? 'text-gray-800 font-semibold' : 'text-gray-400'}>Information</span>
            <span className="text-gray-300">›</span>
            <span className={step === 'confirm' ? 'text-gray-800 font-semibold' : 'text-gray-400'}>Confirmation</span>
          </nav>

          {error && (
            <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
              {error}
            </div>
          )}

          {step === 'address' ? (
            <form onSubmit={handleAddressSubmit} className="space-y-7">

              {savedAddresses.length > 0 && (
                <section>
                  <h2 className="text-sm font-semibold text-gray-800 mb-3">Choose an address</h2>
                  <div className="space-y-2">
                    {savedAddresses.map((addr: any) => (
                      <button key={addr._id} type="button" onClick={() => applyAddress(addr)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors ${
                          selectedAddrId === addr._id ? 'border-[#002440] bg-[#002440]/5' : 'border-gray-300 hover:border-gray-400'
                        }`}>
                        <span className="font-semibold text-gray-900">{addr.label}</span>
                        <span className="text-gray-500"> — {addr.fullName}, {addr.address}, {addr.city}</span>
                      </button>
                    ))}
                    <button type="button" onClick={() => { setSelectedAddrId(''); setForm(p => ({ ...p, fullName: '', phone: '', alternatePhone: '', address: '', postalCode: '' })) }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm font-semibold transition-colors ${
                        selectedAddrId === '' ? 'border-[#002440] bg-[#002440]/5 text-[#002440]' : 'border-dashed border-gray-300 text-gray-500 hover:border-gray-400'
                      }`}>
                      + Use a new address
                    </button>
                  </div>
                </section>
              )}

              <section>
                <h2 className="text-sm font-semibold text-gray-800 mb-3">Contact / whatsapp</h2>
                <div className="space-y-2.5">
                  <div className="space-y-1">
                    <SInput
                      name="email" value={form.email} onChange={handleChange}
                      placeholder="Email address" type="email"
                      icon={<Mail size={14} />}
                      error={emailError}
                    />
                    {emailError && (
                      <p className="text-xs text-red-500 px-1">Please enter a valid email address</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <SInput
                      name="phone" value={form.phone} onChange={handleChange}
                      placeholder="Phone number / WhatsApp (0300 1234567)" type="tel"
                      icon={<Phone size={14} />}
                      error={phoneError}
                      maxLength={16}
                    />
                    {phoneError && (
                      <p className="text-xs text-red-500 px-1">
                        Valid format: 0300 1234567 ya 0312-3456789
                      </p>
                    )}
                  </div>
                  <SInput
                    name="alternatePhone" value={form.alternatePhone} onChange={handleChange}
                    placeholder="Alternate No. (optional)" type="tel"
                    icon={<Phone size={14} />}
                    maxLength={16}
                  />
                </div>
              </section>

              <section>
                <h2 className="text-sm font-semibold text-gray-800 mb-3">Delivery</h2>
                <div className="space-y-2.5">

                  <div className="flex items-center gap-2 px-3 py-[11px] border border-gray-300 rounded-md bg-gray-50 text-sm text-gray-500 cursor-not-allowed">
                    <MapPin size={14} className="text-gray-400 flex-shrink-0" />
                    <span>Pakistan</span>
                  </div>

                  <SInput
                    name="fullName" value={form.fullName} onChange={handleChange}
                    placeholder="Full name"
                    icon={<User size={14} />}
                  />

                  <SInput
                    name="address" value={form.address} onChange={handleChange}
                    placeholder="Address (house/flat no., street, area)"
                  />

                  <LandmarkInput
                    value={form.landmark}
                    onChange={v => { setForm(p => ({ ...p, landmark: v })); setError('') }}
                  />

                  <div className="space-y-1">
                    <AreaSelect
                      areas={areas}
                      areasLoading={areasLoading}
                      value={selectedAreaId}
                      error={areaError}
                      onChange={v => { setSelectedAreaId(v); setAreaError(false); setError('') }}
                    />
                    {selectedArea && (
                      <p className="text-xs text-green-600 px-1 flex items-center gap-1">
                        <CheckCircle size={11} /> Delivery charge: Rs.{selectedArea.deliveryCharge.toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="flex items-center gap-2 px-3 py-[11px] border border-gray-300 rounded-md bg-gray-50 text-sm cursor-not-allowed">
                      <span className="text-gray-700 font-medium">Karachi</span>
                      <span className="ml-auto text-[10px] bg-gray-200 text-gray-500 font-semibold px-1.5 py-0.5 rounded">Only</span>
                    </div>
                    <SInput
                      name="postalCode" value={form.postalCode} onChange={handleChange}
                      placeholder="Postal code"
                    />
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-sm font-semibold text-gray-800 mb-3">Shipping method</h2>
                <div className="border border-gray-300 rounded-md">
                  <div className="flex items-center justify-between px-4 py-3 bg-blue-50/30">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full border-2 border-[#002440] flex items-center justify-center flex-shrink-0">
                        <div className="w-2 h-2 rounded-full bg-[#002440]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">Standard Delivery</p>
                        <p className="text-xs text-gray-500">
                          2–4 business days{selectedArea ? ` · ${selectedArea.name}` : ' · Karachi only'}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-gray-800">Rs.{deliveryCharge.toLocaleString()}</span>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-sm font-semibold text-gray-800 mb-3">Payment</h2>
                <div className="border border-gray-300 rounded-md">
                  <div className="flex items-center gap-3 px-4 py-3 bg-gray-50/50">
                    <div className="w-4 h-4 rounded-full border-2 border-[#002440] flex items-center justify-center flex-shrink-0">
                      <div className="w-2 h-2 rounded-full bg-[#002440]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">Cash on Delivery</p>
                      <p className="text-xs text-gray-500">Pay when your order arrives</p>
                    </div>
                  </div>
                </div>
              </section>

              {selectedAddrId === '' && (
                <label className="flex items-center gap-2 text-sm text-gray-600 -mt-3">
                  <input type="checkbox" checked={saveThisAddress}
                    onChange={e => setSaveThisAddress(e.target.checked)} />
                  Save this address for next time
                </label>
              )}

              <button type="submit"
                className="w-full bg-[#002440] hover:bg-[#001828] text-white font-semibold py-3 rounded-md text-sm transition-colors flex items-center justify-center gap-2">
                Continue to confirmation
              </button>

              <button type="button" onClick={() => router.push('/cart')}
                className="w-full text-center text-xs text-gray-400 hover:text-gray-700 transition-colors py-1 flex items-center justify-center gap-1">
                ← Return to cart
              </button>
            </form>

          ) : (
            <div className="space-y-6">
              <h2 className="text-sm font-semibold text-gray-800">Confirm your order</h2>

              <div className="border border-gray-300 rounded-md divide-y divide-gray-200 text-sm">
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-gray-400 w-14">Contact</span>
                    <span className="text-gray-800">
                      {form.email}
                      <span className="text-gray-400"> · {form.phone}</span>
                      {form.alternatePhone && <span className="text-gray-400"> · Alt: {form.alternatePhone}</span>}
                    </span>
                  </div>
                  <button onClick={() => setStep('address')} className="text-[#002440] text-xs hover:underline">Change</button>
                </div>
                <div className="flex items-start justify-between px-4 py-3">
                  <div className="flex items-start gap-4">
                    <span className="text-xs text-gray-400 w-14 mt-0.5">Ship to</span>
                    <span className="text-gray-800">
                      {form.address}
                      {form.landmark && <span className="text-gray-500">  {form.landmark}</span>}
                      , {selectedArea ? selectedArea.name : 'Karachi'} {form.postalCode}
                    </span>
                  </div>
                  <button onClick={() => setStep('address')} className="text-[#002440] text-xs hover:underline ml-4 flex-shrink-0">Change</button>
                </div>
              </div>

              <div className="border border-gray-300 rounded-md divide-y divide-gray-200 text-sm">
                <div className="px-4 py-2 bg-gray-50">
                  <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Shipping method</p>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Truck size={14} className="text-gray-400" />
                    <span className="text-gray-800">
                      Standard Delivery · 2–4 days{selectedArea ? ` · ${selectedArea.name}` : ''}
                    </span>
                  </div>
                  <span className="font-semibold text-gray-800">Rs.{deliveryCharge.toLocaleString()}</span>
                </div>
              </div>

              <div className="border border-gray-300 rounded-md divide-y divide-gray-200 text-sm">
                <div className="px-4 py-2 bg-gray-50">
                  <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Payment</p>
                </div>
                <div className="flex items-center gap-3 px-4 py-3">
                  <CreditCard size={14} className="text-gray-400" />
                  <span className="text-gray-800">Cash on Delivery</span>
                  <span className="ml-auto font-bold text-gray-900">Rs.{grandTotal.toLocaleString()}</span>
                </div>
              </div>

              {error && (
                <div className="px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">{error}</div>
              )}

              <button onClick={handlePlaceOrder} disabled={placing}
                className="w-full bg-[#002440] hover:bg-[#001828] disabled:opacity-60 text-white font-semibold py-3 rounded-md text-sm transition-colors flex items-center justify-center gap-2">
                {placing
                  ? <><Loader2 size={15} className="animate-spin" /> Placing order...</>
                  : <><Lock size={14} /> Place order</>
                }
              </button>

              <button onClick={() => setStep('address')} disabled={placing}
                className="w-full text-center text-xs text-gray-400 hover:text-gray-700 transition-colors py-1 flex items-center justify-center gap-1">
                ← Return to information
              </button>
            </div>
          )}

          <div className="mt-10 pt-6 border-t border-gray-100 flex flex-wrap gap-4 text-xs text-gray-400">
            <span>© Dawraz Collection</span>
            <a href="#" className="hover:text-gray-600">Privacy policy</a>
            <a href="#" className="hover:text-gray-600">Terms of service</a>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex lg:w-[45%] bg-gray-50 border-l border-gray-200 px-10 xl:px-16 py-12 flex-col">
        <OrderSummary
          items={items} subtotal={subtotal} discount={discount} appliedCoupon={appliedCoupon}
          grandTotal={grandTotal} totalItems={totalItems} deliveryCharge={deliveryCharge}
          couponInput={couponInput} setCouponInput={setCouponInput}
          couponLoading={couponLoading} couponError={couponError}
          onApplyCoupon={handleApplyCoupon} onRemoveCoupon={handleRemoveCoupon}
        />
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-white">
        <Loader2 size={28} className="animate-spin text-gray-400" />
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  )
}