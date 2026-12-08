// Shared platform data model.
// One source of truth for the Master console, the Customer app and the Turf (owner) app.
// Mirrors supabase/migrations/001_platform.sql table-for-table.

export type TurfStatus = 'pending' | 'approved' | 'rejected' | 'inactive'
export type PlanKey = 'lite' | 'pro' | 'scale'
export type InvoiceStatus = 'paid' | 'unpaid' | 'overdue'
export type BookingStatus = 'confirmed' | 'completed' | 'cancelled'
export type BookingSource = 'customer_app' | 'public_link' | 'owner_counter'
export type MasterRole = 'owner' | 'finance' | 'support' | 'onboarding'
export type CoverTheme = 'emerald' | 'royal' | 'sunset' | 'violet' | 'ocean' | 'crimson'

export interface Court {
  id: string
  name: string
  sport: string
  type: string
  capacity: number
  priceOffPeak: number
  pricePeak: number
}

export interface Turf {
  id: string
  slug: string
  name: string
  ownerName: string
  ownerPhone: string
  ownerEmail: string
  /** The owner's login (auth user id). Null for legacy turfs created before invite-only onboarding. */
  ownerId?: string
  /** Links to the turf (owner) app's business, e.g. "elite-001". */
  businessId?: string
  /** Links to the owner app's location id, e.g. "loc-1". */
  locationId?: string
  city: string
  area: string
  address: string
  lat: number | null
  lng: number | null
  courts: Court[]
  sports: string[]
  amenities: string[]
  openHour: number
  closeHour: number
  advancePerSlot: number
  coverTheme: CoverTheme
  rating: number
  reviews: number
  plan: PlanKey
  commissionRate: number
  status: TurfStatus
  statusReason?: string
  kycVerified: boolean
  featured: boolean
  submittedAt: string
  decidedAt?: string
  decidedBy?: string
}

export interface Invoice {
  id: string
  turfId: string
  period: string // YYYY-MM
  plan: PlanKey
  amount: number
  status: InvoiceStatus
  dueDate: string // YYYY-MM-DD
  paidAt?: string
  method?: string
  reference?: string
}

export interface PlatformBooking {
  id: string
  code: string
  turfId: string
  courtName: string
  sport: string
  date: string // YYYY-MM-DD
  hours: number[] // start hours, e.g. [18, 19]
  amount: number
  onlinePaid: number
  payAtVenue: number
  commission: number
  status: BookingStatus
  source: BookingSource
  customerPhone: string
  customerName: string
  createdAt: string
  cancelledAt?: string
  refundAmount?: number
  /** Owner-app booking this one was imported into. */
  ownerBookingId?: string
  /** Set once the owner edits the booking: balance still to collect, how it was paid, and when. */
  balanceDue?: number
  paymentMethod?: string
  updatedAt?: string
}

/** Slots blocked by the turf's own counter/phone bookings (synced from the owner app). */
export interface SlotBlock {
  id: string
  turfId: string
  courtName: string
  date: string
  hour: number
}

export interface Payout {
  id: string
  turfId: string
  amount: number
  paidAt: string
  reference: string
  paidBy: string
}

export interface PlatformCustomer {
  phone: string
  name: string
  createdAt: string
}

export interface MasterUser {
  id: string
  name: string
  email: string
  role: MasterRole
  active: boolean
  passwordHash: string
  createdAt: string
  lastLoginAt?: string
}

export interface ActivityEntry {
  id: string
  at: string
  actor: string
  action: string
  target?: string
  detail?: string
}

export interface PlanConfig {
  key: PlanKey
  name: string
  monthlyPrice: number
  commissionRate: number
  /** Locations covered by the monthly price */
  locationsIncluded: number
  /** Price of each location beyond that; null = the plan cannot have more locations */
  extraLocationPrice: number | null
}

export interface PlatformState {
  version: number
  /** False until the first load from the database completes. */
  loaded?: boolean
  turfs: Turf[]
  invoices: Invoice[]
  bookings: PlatformBooking[]
  blocks: SlotBlock[]
  payouts: Payout[]
  customers: PlatformCustomer[]
  staff: MasterUser[]
  activity: ActivityEntry[]
  plans: PlanConfig[]
}
