import { useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import type {
  ActivityEntry, Court, Invoice, InvoiceStatus, MasterRole, MasterUser, PlanKey, PlatformBooking,
  PlatformCustomer, PlatformState, SlotBlock, Turf,
} from './types'
import { db, SURFACE } from './db'
import { DEFAULT_PLANS } from './plans'
import { addDaysStr, monthOf, slugify, todayStr, uid } from './utils'

/**
 * Platform store: the single source of truth shared by the Master console, the Customer app and the
 * Turf (owner) app. It is backed by Supabase (supabase/migrations/*.sql):
 *
 *   reads   one hydrate() pulls whatever the signed-in role may see (Row Level Security decides), then
 *           Realtime + a 30 s poll keep it fresh in every open app
 *   writes  applied to the in-memory state immediately (instant UI), then written through to the
 *           database; hydrate() afterwards reconciles with the server, which has the final say
 *   rules   bookings, cancellations and listings go through database functions that enforce
 *           availability, pricing, refunds and ownership on the server
 */

const CUSTOMER_SESSION_KEY = 'turfigo_customer_session'
const MASTER_CACHE_KEY = 'turfigo_master_user'
const PUBLIC_CACHE_KEY = 'turfigo_public_cache_v2'
export const DEMO_OTP = '123456'

const EMPTY: PlatformState = {
  version: 1, loaded: false, turfs: [], invoices: [], bookings: [], blocks: [], payouts: [], customers: [], staff: [], activity: [],
  plans: DEFAULT_PLANS,
}

function loadPublicCache(): PlatformState | null {
  if (SURFACE !== 'player') return null
  try {
    const raw = localStorage.getItem(PUBLIC_CACHE_KEY)
    if (!raw) return null
    const c = JSON.parse(raw)
    if (c?.turfs?.length) return { ...EMPTY, loaded: true, turfs: c.turfs, blocks: c.blocks ?? [], plans: c.plans ?? DEFAULT_PLANS }
  } catch { /* ignore */ }
  return null
}

let state: PlatformState = loadPublicCache() ?? EMPTY
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb) } }

function commit(next: PlatformState) { state = next; emit() }

export const getState = () => state
export function usePlatform(): PlatformState { return useSyncExternalStore(subscribe, getState, getState) }

// ───────────────────────── Row mapping ─────────────────────────

const mapCourt = (r: any): Court => ({
  id: r.id, name: r.name, sport: r.sport, type: r.type ?? '', capacity: r.capacity ?? 0, priceOffPeak: r.price_off_peak, pricePeak: r.price_peak,
})

const mapTurf = (r: any): Turf => ({
  id: r.id, slug: r.slug, name: r.name, ownerName: r.owner_name, ownerPhone: r.owner_phone, ownerEmail: r.owner_email ?? '', ownerId: r.owner_id ?? undefined,
  businessId: r.business_id ?? undefined, locationId: r.location_id ?? undefined,
  city: r.city, area: r.area ?? '', address: r.address ?? '', lat: r.lat, lng: r.lng,
  courts: (r.courts ?? []).filter((c: any) => c.active).map(mapCourt).sort((a: Court, b: Court) => a.name.localeCompare(b.name, undefined, { numeric: true })),
  sports: r.sports ?? [], amenities: r.amenities ?? [], openHour: r.open_hour, closeHour: r.close_hour, advancePerSlot: r.advance_per_slot,
  coverTheme: r.cover_theme, rating: Number(r.rating), reviews: r.reviews, plan: r.plan, commissionRate: Number(r.commission_rate),
  status: r.status, statusReason: r.status_reason ?? undefined, kycVerified: r.kyc_verified, featured: r.featured,
  submittedAt: r.submitted_at, decidedAt: r.decided_at ?? undefined, decidedBy: r.decided_by ?? undefined,
})

const mapBooking = (r: any): PlatformBooking => ({
  id: r.id, code: r.code, turfId: r.turf_id, courtName: r.court_name, sport: r.sport, date: r.date, hours: (r.hours ?? []).map(Number),
  amount: r.amount, onlinePaid: r.online_paid, payAtVenue: r.pay_at_venue, commission: r.commission, status: r.status, source: r.source,
  customerPhone: r.customer_phone, customerName: r.customer_name, createdAt: r.created_at,
  cancelledAt: r.cancelled_at ?? undefined, refundAmount: r.refund_amount ?? undefined, ownerBookingId: r.owner_booking_id ?? undefined,
  balanceDue: r.balance_due ?? undefined, paymentMethod: r.payment_method ?? undefined, updatedAt: r.updated_at ?? undefined,
})

const mapInvoice = (r: any): Invoice => ({
  id: r.id, turfId: r.turf_id, period: r.period, plan: r.plan, amount: r.amount, status: r.paid_at ? 'paid' : 'unpaid', dueDate: r.due_date,
  paidAt: r.paid_at ?? undefined, method: r.method ?? undefined, reference: r.reference ?? undefined,
})

const mapStaff = (r: any): MasterUser => ({
  id: r.user_id, name: r.name, email: r.email, role: r.role, active: r.active, passwordHash: '', createdAt: r.created_at, lastLoginAt: r.last_login_at ?? undefined,
})

// ───────────────────────── Loading & live sync ─────────────────────────

async function pageAll(q: (from: number, to: number) => PromiseLike<{ data: any[] | null; error: any }>) {
  const out: any[] = []
  for (let i = 0; i < 20; i++) {
    const { data, error } = await q(i * 1000, i * 1000 + 999)
    if (error) throw error
    out.push(...(data ?? []))
    if ((data?.length ?? 0) < 1000) break
  }
  return out
}

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b)
let warnedOffline = false

async function doHydrate() {
  try {
    const { data: sess } = await db.auth.getSession()
    const signedIn = !!sess.session
    const kind = sess.session?.user?.app_metadata?.kind
    const today = todayStr()
    const [plans, turfs, taken] = await Promise.all([
      db.from('plans').select('*'),
      db.from('turfs').select('*, courts(*)').order('submitted_at', { ascending: false }),
      db.rpc('taken_range', { p_from: today, p_to: addDaysStr(today, 30) }),
    ])
    if (plans.error) throw plans.error
    if (turfs.error) throw turfs.error
    if (taken.error) throw taken.error

    let bookings: any[] = [], invoices: any[] = [], payouts: any[] = [], staff: any[] = [], customers: any[] = [], activity: any[] = []
    if (signedIn) {
      ;[bookings, invoices, payouts] = await Promise.all([
        pageAll((f, t) => db.from('platform_bookings').select('*').order('created_at', { ascending: false }).range(f, t)),
        pageAll((f, t) => db.from('invoices').select('*').order('period', { ascending: false }).range(f, t)),
        pageAll((f, t) => db.from('payouts').select('*').order('paid_at', { ascending: false }).range(f, t)),
      ])
      if (kind === 'master') {
        const [s, c, a] = await Promise.all([
          db.from('master_users').select('*').order('created_at'),
          pageAll((f, t) => db.from('customer_profiles').select('*').order('created_at', { ascending: false }).range(f, t)),
          db.from('activity_log').select('*').order('at', { ascending: false }).limit(300),
        ])
        if (s.error) throw s.error
        if (a.error) throw a.error
        staff = s.data ?? []; customers = c; activity = a.data ?? []
      }
    }

    const turfList = (turfs.data ?? []).map(mapTurf)
    const idByCourt = new Map<string, string>()
    const next: PlatformState = {
      version: 1, loaded: true,
      plans: (plans.data ?? []).map((p: any) => ({ key: p.key, name: p.name, monthlyPrice: p.monthly_price, commissionRate: Number(p.commission_rate), locationsIncluded: p.locations_included ?? 1, extraLocationPrice: p.extra_location_price ?? null })),
      turfs: turfList,
      bookings: bookings.map(mapBooking),
      invoices: invoices.map(mapInvoice),
      payouts: payouts.map((p: any) => ({ id: p.id, turfId: p.turf_id, amount: p.amount, paidAt: p.paid_at, reference: p.reference, paidBy: p.paid_by })),
      blocks: (taken.data ?? []).map((k: any): SlotBlock => ({ id: `${k.turf_id}|${k.court_name}|${k.date}|${k.hour}`, turfId: k.turf_id, courtName: k.court_name, date: k.date, hour: Number(k.hour) })),
      customers: customers.map((c: any): PlatformCustomer => ({ phone: c.phone, name: c.name, createdAt: c.created_at })),
      staff: staff.map(mapStaff),
      activity: activity.map((a: any): ActivityEntry => ({ id: a.id, at: a.at, actor: a.actor, action: a.action, target: a.target ?? undefined, detail: a.detail ?? undefined })),
    }
    void idByCourt
    // keep object identity for unchanged slices so screens don't re-render needlessly
    const merged = { ...next } as any
    for (const k of Object.keys(next) as (keyof PlatformState)[]) if (same(state[k], next[k])) merged[k] = state[k]
    if (Object.keys(next).some(k => merged[k] !== (state as any)[k])) commit(merged)

    if (!signedIn || kind === 'player') {
      try { localStorage.setItem(PUBLIC_CACHE_KEY, JSON.stringify({ plans: next.plans, turfs: next.turfs.filter(t => t.status === 'approved'), blocks: next.blocks })) } catch { /* quota */ }
    }
    warnedOffline = false
  } catch (e: any) {
    console.error('Turfigo: could not load data', e)
    if (!state.loaded) commit({ ...state, loaded: true })
    if (!warnedOffline && typeof navigator !== 'undefined' && navigator.onLine) { warnedOffline = true; toast.error('Could not reach Turfigo servers. Showing the last saved data.') }
  }
}

let hydrating: Promise<void> | null = null
let again = false
export function hydrate(): Promise<void> {
  if (hydrating) { again = true; return hydrating }
  hydrating = doHydrate().finally(() => { hydrating = null; if (again) { again = false; void hydrate() } })
  return hydrating
}

/** Re-reads everything from the database (pull-to-refresh, returning to the tab). */
export const refreshFromStorage = () => hydrate()

let started = false
let timer: ReturnType<typeof setTimeout> | undefined
const soon = () => { clearTimeout(timer); timer = setTimeout(() => void hydrate(), 400) }

function startSync() {
  if (started || typeof window === 'undefined') return
  started = true
  void hydrate()
  db.auth.getSession().then(({ data }) => { if (!data.session) localStorage.removeItem(CUSTOMER_SESSION_KEY) })
  const ch = db.channel(`platform-${SURFACE}`)
  for (const table of ['turfs', 'courts', 'platform_bookings', 'slot_blocks', 'invoices', 'payouts', 'master_users', 'activity_log']) {
    ch.on('postgres_changes', { event: '*', schema: 'public', table }, soon)
  }
  ch.subscribe()
  setInterval(() => { if (!document.hidden) void hydrate() }, 30000)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void hydrate() })
  window.addEventListener('online', () => void hydrate())
  db.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') setTimeout(() => void hydrate(), 0) })
}
startSync()

// ───────────────────────── Write-through helpers ─────────────────────────

/** Runs a database write in the background; the server's answer then replaces the optimistic local state. */
function persist(label: string, op: () => PromiseLike<any>) {
  Promise.resolve(op())
    .then(r => { if (r?.error) throw r.error })
    .catch(e => { console.error(label, e); toast.error(`${label} didn't save: ${e?.message ?? 'please try again'}`) })
    .finally(() => void hydrate())
}

function withLog(s: PlatformState, actor: string, action: string, target?: string, detail?: string): PlatformState {
  const entry: ActivityEntry = { id: uid('act'), at: new Date().toISOString(), actor, action, target, detail }
  return { ...s, activity: [entry, ...s.activity].slice(0, 300) }
}

/** Master actions are recorded in the audit log (Master staff only; the database enforces it). */
const audit = (actor: string, action: string, target?: string, detail?: string) =>
  db.from('activity_log').insert({ actor, action, target: target ?? null, detail: detail ?? null })

async function fnError(e: any): Promise<string> {
  try { const j = await e?.context?.json?.(); if (j?.error) return j.error } catch { /* fall through */ }
  return e?.message ?? 'Something went wrong'
}

// ───────────────────────── Master auth ─────────────────────────

export async function masterLogin(email: string, password: string): Promise<{ ok: boolean; user?: MasterUser; error?: string }> {
  const { data, error } = await db.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
  if (error || !data.user) return { ok: false, error: 'Invalid email or password' }
  const { data: row } = await db.from('master_users').select('*').eq('user_id', data.user.id).maybeSingle()
  if (!row || !row.active) {
    await db.auth.signOut()
    return { ok: false, error: row ? 'This account has been deactivated' : 'This account does not have Master access' }
  }
  const user = mapStaff(row)
  localStorage.setItem(MASTER_CACHE_KEY, JSON.stringify(user))
  void db.rpc('master_login_ping')
  await hydrate()
  return { ok: true, user }
}

export function masterLogout() {
  localStorage.removeItem(MASTER_CACHE_KEY)
  commit({ ...EMPTY, loaded: false })
  void db.auth.signOut().then(() => hydrate())
}

/** Instant, for first paint. The real check is verifyMasterSession(); the database enforces access regardless. */
export function currentMasterUser(): MasterUser | null {
  try { const raw = localStorage.getItem(MASTER_CACHE_KEY); return raw ? (JSON.parse(raw) as MasterUser) : null } catch { return null }
}

export async function verifyMasterSession(): Promise<MasterUser | null> {
  const { data } = await db.auth.getSession()
  if (!data.session) { localStorage.removeItem(MASTER_CACHE_KEY); return null }
  const { data: row } = await db.from('master_users').select('*').eq('user_id', data.session.user.id).maybeSingle()
  if (!row || !row.active) { localStorage.removeItem(MASTER_CACHE_KEY); await db.auth.signOut(); return null }
  const user = mapStaff(row)
  localStorage.setItem(MASTER_CACHE_KEY, JSON.stringify(user))
  return user
}

export type MasterSection = 'overview' | 'approvals' | 'owners' | 'turfs' | 'finance' | 'bookings' | 'team' | 'activity'

const ACCESS: Record<MasterRole, MasterSection[]> = {
  owner: ['overview', 'approvals', 'owners', 'turfs', 'finance', 'bookings', 'team', 'activity'],
  finance: ['overview', 'finance', 'bookings'],
  support: ['overview', 'turfs', 'bookings'],
  onboarding: ['overview', 'approvals', 'owners', 'turfs'],
}

export const canAccess = (role: MasterRole, section: MasterSection) => ACCESS[role].includes(section)

/** Fine-grained write permissions (mirrored by the database, which is the real gate). */
export const can = {
  approveTurfs: (r: MasterRole) => r === 'owner' || r === 'onboarding',
  toggleTurfs: (r: MasterRole) => r === 'owner' || r === 'onboarding' || r === 'support',
  editTurfs: (r: MasterRole) => r === 'owner' || r === 'onboarding',
  moneyActions: (r: MasterRole) => r === 'owner' || r === 'finance',
  manageTeam: (r: MasterRole) => r === 'owner',
}

export const ROLE_LABEL: Record<MasterRole, string> = {
  owner: 'Owner (full access)',
  finance: 'Finance',
  support: 'Support',
  onboarding: 'Onboarding',
}

// ───────────────────────── Turf (owner) app sign-in ─────────────────────────

/** Signs the turf owner into the platform so their app can sync with it. Best effort: the owner app works without it. */
export async function platformSignIn(email: string, password: string) {
  const { error } = await db.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
  if (!error) void hydrate()
}
export async function platformSignOut() { await db.auth.signOut(); void hydrate() }

// ───────────────────────── Turfs ─────────────────────────

export interface TurfSubmission {
  name: string
  ownerName: string
  ownerPhone: string
  ownerEmail: string
  city: string
  area: string
  address: string
  lat: number | null
  lng: number | null
  courts: Court[]
  amenities?: string[]
  openHour?: number
  closeHour?: number
  plan?: PlanKey
  businessId?: string
  locationId?: string
}

export async function submitTurf(input: TurfSubmission): Promise<Turf> {
  const plan = state.plans.find(p => p.key === (input.plan ?? 'lite')) ?? DEFAULT_PLANS[0]
  const id = crypto.randomUUID()
  const courts = input.courts.map(c => ({ ...c, id: crypto.randomUUID() }))
  const theme = (['emerald', 'royal', 'sunset', 'violet', 'ocean', 'crimson'] as const)[Math.floor(Math.random() * 6)]
  const turf: Turf = {
    id, slug: `${slugify(input.name)}-${Math.random().toString(36).slice(2, 5)}`, name: input.name, ownerName: input.ownerName,
    ownerPhone: input.ownerPhone, ownerEmail: input.ownerEmail, businessId: input.businessId, locationId: input.locationId,
    city: input.city, area: input.area, address: input.address, lat: input.lat, lng: input.lng, courts,
    sports: Array.from(new Set(courts.map(c => c.sport))),
    amenities: input.amenities?.length ? input.amenities : ['Floodlights', 'Parking', 'Drinking water'],
    openHour: input.openHour ?? 6, closeHour: input.closeHour ?? 23, advancePerSlot: 200, coverTheme: theme, rating: 0, reviews: 0,
    plan: plan.key, commissionRate: plan.commissionRate, status: 'pending', kycVerified: false, featured: false, submittedAt: new Date().toISOString(),
  }
  commit({ ...state, turfs: [turf, ...state.turfs] })
  const { error } = await db.rpc('submit_turf', {
    p: {
      id, slug: turf.slug, name: turf.name, ownerName: turf.ownerName, ownerPhone: turf.ownerPhone, ownerEmail: turf.ownerEmail,
      city: turf.city, area: turf.area, address: turf.address, lat: turf.lat, lng: turf.lng, amenities: turf.amenities,
      openHour: turf.openHour, closeHour: turf.closeHour, coverTheme: theme, plan: plan.key, businessId: input.businessId, locationId: input.locationId,
      courts: courts.map(c => ({ name: c.name, sport: c.sport, type: c.type, capacity: c.capacity, priceOffPeak: c.priceOffPeak, pricePeak: c.pricePeak })),
    },
  })
  void hydrate()
  if (error) throw new Error(error.message)
  return turf
}

const TURF_COLS: Record<string, string> = {
  name: 'name', ownerName: 'owner_name', ownerPhone: 'owner_phone', ownerEmail: 'owner_email', city: 'city', area: 'area', address: 'address',
  lat: 'lat', lng: 'lng', sports: 'sports', amenities: 'amenities', openHour: 'open_hour', closeHour: 'close_hour', advancePerSlot: 'advance_per_slot',
  coverTheme: 'cover_theme', plan: 'plan', commissionRate: 'commission_rate', status: 'status', statusReason: 'status_reason',
  kycVerified: 'kyc_verified', featured: 'featured', decidedAt: 'decided_at', decidedBy: 'decided_by',
}

function patchTurf(id: string, patch: Partial<Turf>, actor: string, action: string, detail?: string) {
  const t = state.turfs.find(x => x.id === id)
  if (!t) return
  commit(withLog({ ...state, turfs: state.turfs.map(x => (x.id === id ? { ...x, ...patch } : x)) }, actor, action, t.name, detail))
  const row: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(patch)) if (TURF_COLS[k]) row[TURF_COLS[k]] = v === undefined ? null : v
  persist(action, async () => {
    const r = await db.from('turfs').update(row).eq('id', id)
    if (!r.error) await audit(actor, action, t.name, detail)
    return r
  })
}

export const approveTurf = (id: string, actor: string, note?: string) =>
  patchTurf(id, { status: 'approved', statusReason: note, decidedAt: new Date().toISOString(), decidedBy: actor }, actor, 'Approved turf', note)

export const rejectTurf = (id: string, actor: string, reason: string) =>
  patchTurf(id, { status: 'rejected', statusReason: reason, decidedAt: new Date().toISOString(), decidedBy: actor }, actor, 'Rejected turf', reason)

export const setTurfActive = (id: string, active: boolean, actor: string, reason?: string) =>
  patchTurf(id, { status: active ? 'approved' : 'inactive', statusReason: active ? undefined : reason }, actor, active ? 'Activated turf' : 'Deactivated turf', reason)

export const updateTurf = (id: string, patch: Partial<Turf>, actor: string) =>
  patchTurf(id, patch, actor, 'Edited turf', Object.keys(patch).join(', '))

export function changeTurfPlan(id: string, plan: PlanKey, actor: string) {
  const cfg = state.plans.find(p => p.key === plan)
  if (!cfg) return
  patchTurf(id, { plan, commissionRate: cfg.commissionRate }, actor, 'Changed plan', `${plan} @ ${cfg.commissionRate}% commission`)
}

/** The plan belongs to the owner: all their turfs follow it. Returns an error message if the plan can't hold their locations. */
export function changeOwnerPlan(userId: string, plan: PlanKey, actor: string): { ok: boolean; error?: string } {
  const cfg = state.plans.find(p => p.key === plan)
  if (!cfg) return { ok: false, error: 'Unknown plan' }
  const mine = state.turfs.filter(t => t.ownerId === userId && t.status !== 'rejected')
  if (cfg.extraLocationPrice === null && mine.length > cfg.locationsIncluded)
    return { ok: false, error: `${cfg.name} covers ${cfg.locationsIncluded} location. This owner has ${mine.length}; choose Scale.` }
  commit(withLog({ ...state, turfs: state.turfs.map(t => (t.ownerId === userId ? { ...t, plan, commissionRate: cfg.commissionRate } : t)) }, actor, 'Changed owner plan', undefined, `${cfg.name} @ ${cfg.commissionRate}%`))
  persist('Changing the plan', () => db.rpc('set_owner_plan', { p_user: userId, p_plan: plan }))
  return { ok: true }
}

const lastSent = new Map<string, string>()

/** Called by the Turf (owner) app: keeps the linked listing in step with the owner's own location. */
export function syncOwnerLocation(
  locationId: string,
  patch: Partial<Pick<Turf, 'name' | 'address' | 'area' | 'courts' | 'sports' | 'amenities' | 'openHour' | 'closeHour' | 'advancePerSlot'>>,
) {
  const t = state.turfs.find(x => x.locationId === locationId)
  if (!t) return
  const next = { ...t, ...patch }
  if (JSON.stringify(next) !== JSON.stringify(t)) commit({ ...state, turfs: state.turfs.map(x => (x.id === t.id ? next : x)) })
  const payload = {
    name: patch.name, address: patch.address, amenities: patch.amenities, openHour: patch.openHour, closeHour: patch.closeHour, advancePerSlot: patch.advancePerSlot,
    courts: patch.courts?.map(c => ({ name: c.name, sport: c.sport, type: c.type, capacity: c.capacity, priceOffPeak: c.priceOffPeak, pricePeak: c.pricePeak })),
  }
  const key = JSON.stringify(payload)
  if (lastSent.get(locationId) === key) return
  lastSent.set(locationId, key)
  persist('Syncing your ground', () => db.rpc('sync_owner_location', { p_location: locationId, p: payload }))
}

/** Replaces the slots blocked by the owner's own counter/phone bookings for a turf. */
export function setOwnerBlocks(turfId: string, blocks: { courtName: string; date: string; hour: number }[]) {
  const floor = addDaysStr(todayStr(), -1)
  const list = blocks.filter(b => b.date >= floor).sort((a, b) => (a.date + a.courtName + a.hour).localeCompare(b.date + b.courtName + b.hour))
  const key = JSON.stringify(list)
  if (lastSent.get(turfId) === key) return
  lastSent.set(turfId, key)
  persist('Blocking your counter-sold slots', () => db.rpc('set_owner_blocks', { p_turf: turfId, p_blocks: list }))
}

/** Saves the owner's edit of a booking (customer details, balance collected) so every device shows the same thing. Returns the server's stamp. */
export async function ownerEditBooking(code: string, patch: { name?: string; phone?: string; balance?: number; method?: string }): Promise<string | undefined> {
  const pb = state.bookings.find(b => b.code === code)
  if (!pb) return undefined
  const { data, error } = await db.rpc('owner_update_booking', { p_booking: pb.id, p_name: patch.name ?? null, p_phone: patch.phone ?? null, p_balance: patch.balance ?? null, p_method: patch.method ?? null })
  if (error) { toast.error(`Saving the booking change didn't reach the server: ${error.message}`); return undefined }
  void hydrate()
  return data as string
}

export function markBookingImported(bookingId: string, ownerBookingId: string) {
  commit({ ...state, bookings: state.bookings.map(b => (b.id === bookingId ? { ...b, ownerBookingId } : b)) })
  persist('Linking the booking', () => db.rpc('mark_imported', { p_booking: bookingId, p_owner_booking: ownerBookingId }))
}

// ───────────────────────── Money ─────────────────────────

export function invoiceStatus(inv: Invoice, today = todayStr()): InvoiceStatus {
  if (inv.status === 'paid') return 'paid'
  return inv.dueDate < today ? 'overdue' : 'unpaid'
}

/**
 * The subscription is billed to the OWNER, once a month: the plan price plus any locations beyond what the plan includes.
 * The invoice sits on the owner's oldest live turf (`primaryId`); their other turfs are covered by it.
 */
export function billingGroup(s: PlatformState, t: Turf): { primaryId: string; amount: number; locations: number } {
  const live = (x: Turf) => x.status === 'approved' || x.status === 'inactive'
  const group = t.ownerId ? s.turfs.filter(x => x.ownerId === t.ownerId && live(x)) : [t]
  const first = [...group].sort((a, b) => a.submittedAt.localeCompare(b.submittedAt) || a.id.localeCompare(b.id))[0] ?? t
  const plan = s.plans.find(p => p.key === t.plan) ?? DEFAULT_PLANS.find(p => p.key === t.plan) ?? DEFAULT_PLANS[0]
  const extra = Math.max(0, group.length - (plan.locationsIncluded ?? 1)) * (plan.extraLocationPrice ?? 0)
  return { primaryId: first.id, amount: plan.monthlyPrice + extra, locations: group.length }
}

/** Creates the month's invoices, one per owner, for every owner on a paid plan. Idempotent. */
export function generateInvoices(period: string, actor: string): number {
  const created: Invoice[] = []
  for (const t of state.turfs) {
    if (t.status !== 'approved' && t.status !== 'inactive') continue
    const bill = billingGroup(state, t)
    if (bill.primaryId !== t.id || bill.amount <= 0) continue
    if (state.invoices.some(i => i.turfId === t.id && i.period === period)) continue
    created.push({ id: crypto.randomUUID(), turfId: t.id, period, plan: t.plan, amount: bill.amount, status: 'unpaid', dueDate: `${period}-05` })
  }
  if (created.length) {
    commit(withLog({ ...state, invoices: [...state.invoices, ...created] }, actor, 'Generated invoices', period, `${created.length} invoices`))
    persist('Generating invoices', async () => {
      const r = await db.from('invoices').upsert(created.map(i => ({ id: i.id, turf_id: i.turfId, period: i.period, plan: i.plan, amount: i.amount, due_date: i.dueDate })), { onConflict: 'turf_id,period', ignoreDuplicates: true })
      if (!r.error) await audit(actor, 'Generated invoices', period, `${created.length} invoices`)
      return r
    })
  }
  return created.length
}

export function markInvoicePaid(id: string, method: string, reference: string, actor: string) {
  const inv = state.invoices.find(i => i.id === id)
  if (!inv) return
  const t = state.turfs.find(x => x.id === inv.turfId)
  const paidAt = new Date().toISOString()
  const detail = `${inv.period} · ₹${inv.amount} via ${method}`
  commit(withLog({ ...state, invoices: state.invoices.map(i => (i.id === id ? { ...i, status: 'paid', paidAt, method, reference } : i)) }, actor, 'Recorded subscription payment', t?.name, detail))
  persist('Recording the payment', async () => {
    const r = await db.from('invoices').update({ paid_at: paidAt, method, reference }).eq('id', id)
    if (!r.error) await audit(actor, 'Recorded subscription payment', t?.name, detail)
    return r
  })
}

export function markInvoiceUnpaid(id: string, actor: string) {
  const inv = state.invoices.find(i => i.id === id)
  if (!inv) return
  const name = state.turfs.find(t => t.id === inv.turfId)?.name
  commit(withLog({ ...state, invoices: state.invoices.map(i => (i.id === id ? { ...i, status: 'unpaid', paidAt: undefined, method: undefined, reference: undefined } : i)) }, actor, 'Reverted payment', name, inv.period))
  persist('Reverting the payment', async () => {
    const r = await db.from('invoices').update({ paid_at: null, method: null, reference: null }).eq('id', id)
    if (!r.error) await audit(actor, 'Reverted payment', name, inv.period)
    return r
  })
}

/** Deactivates every approved turf with an invoice overdue by more than `graceDays`. */
export function suspendOverdueTurfs(graceDays: number, actor: string): string[] {
  const cutoff = addDaysStr(todayStr(), -graceDays)
  const ids = new Set(state.invoices.filter(i => i.status !== 'paid' && i.dueDate < cutoff).map(i => i.turfId))
  const hit = state.turfs.filter(t => t.status === 'approved' && ids.has(t.id))
  if (!hit.length) return []
  const detail = hit.map(h => h.name).join(', ')
  commit(withLog({
    ...state,
    turfs: state.turfs.map(t => (hit.some(h => h.id === t.id) ? { ...t, status: 'inactive', statusReason: 'Subscription overdue' } : t)),
  }, actor, 'Deactivated overdue turfs', undefined, detail))
  persist('Deactivating overdue turfs', async () => {
    const r = await db.from('turfs').update({ status: 'inactive', status_reason: 'Subscription overdue' }).in('id', hit.map(h => h.id))
    if (!r.error) await audit(actor, 'Deactivated overdue turfs', undefined, detail)
    return r
  })
  return hit.map(h => h.name)
}

export function settlePayout(turfId: string, amount: number, reference: string, actor: string) {
  const t = state.turfs.find(x => x.id === turfId)
  if (!t || amount <= 0) return
  const id = crypto.randomUUID(), paidAt = new Date().toISOString()
  const detail = `₹${amount} · ${reference}`
  commit(withLog({ ...state, payouts: [{ id, turfId, amount, paidAt, reference, paidBy: actor }, ...state.payouts] }, actor, 'Settled payout', t.name, detail))
  persist('Recording the payout', async () => {
    const r = await db.from('payouts').insert({ id, turf_id: turfId, amount, reference, paid_by: actor, paid_at: paidAt })
    if (!r.error) await audit(actor, 'Settled payout', t.name, detail)
    return r
  })
}

// ───────────────────────── Customers & bookings ─────────────────────────

export const normalisePhone = (p: string) => {
  const d = p.replace(/\D/g, '')
  return d.length >= 10 ? `+91 ${d.slice(-10)}` : p
}

/** Demo sign-in: the OTP is checked by the `player-login` function (fixed code until an SMS provider is connected). */
export async function customerLogin(phone: string, otp: string, name?: string): Promise<{ ok: boolean; phone?: string; error?: string }> {
  if (phone.replace(/\D/g, '').length < 10) return { ok: false, error: 'Enter a valid 10-digit mobile number' }
  const { data, error } = await db.functions.invoke('player-login', { body: { phone, otp, name } })
  if (error || !data?.access_token) return { ok: false, error: error ? await fnError(error) : 'Sign-in failed' }
  const { error: e2 } = await db.auth.setSession({ access_token: data.access_token, refresh_token: data.refresh_token })
  if (e2) return { ok: false, error: e2.message }
  localStorage.setItem(CUSTOMER_SESSION_KEY, data.phone)
  await hydrate()
  return { ok: true, phone: data.phone }
}

export const customerSession = () => localStorage.getItem(CUSTOMER_SESSION_KEY)
export function customerLogout() {
  localStorage.removeItem(CUSTOMER_SESSION_KEY)
  void db.auth.signOut().then(() => hydrate())
}

export function updateCustomerName(phone: string, name: string) {
  commit({ ...state, customers: state.customers.map(c => (c.phone === phone ? { ...c, name } : c)) })
  persist('Saving your name', () => db.from('customer_profiles').update({ name }).eq('phone', phone))
}

export interface BookingRequest {
  turfId: string
  courtName: string
  date: string
  hours: number[]
  payOption: 'advance' | 'full'
  customerPhone: string
  customerName: string
}

export async function createCustomerBooking(req: BookingRequest): Promise<{ ok: boolean; booking?: PlatformBooking; error?: string }> {
  if (!req.hours.length) return { ok: false, error: 'Select at least one slot' }
  const { data, error } = await db.rpc('create_booking', {
    p_turf: req.turfId, p_court: req.courtName, p_date: req.date, p_hours: req.hours, p_pay: req.payOption, p_name: req.customerName,
  })
  if (error) { void hydrate(); return { ok: false, error: error.message } }
  const booking = mapBooking(data)
  commit({ ...state, bookings: [booking, ...state.bookings.filter(b => b.id !== booking.id)] })
  void hydrate()
  return { ok: true, booking }
}

/** Refund policy: full refund of the online amount when cancelling 4+ hours before the first slot. */
export function refundFor(b: PlatformBooking, now = new Date()) {
  const [y, m, d] = b.date.split('-').map(Number)
  const start = new Date(y, m - 1, d, Math.min(...b.hours))
  const hoursLeft = (start.getTime() - now.getTime()) / 3600000
  return hoursLeft >= 4 ? b.onlinePaid : 0
}

export function cancelBooking(id: string, actor: string, opts?: { fullRefund?: boolean }): { refund: number } | null {
  const b = state.bookings.find(x => x.id === id)
  if (!b || b.status === 'cancelled') return null
  const refund = opts?.fullRefund ? b.onlinePaid : refundFor(b)
  commit({ ...state, bookings: state.bookings.map(x => (x.id === id ? { ...x, status: 'cancelled', cancelledAt: new Date().toISOString(), refundAmount: refund } : x)) })
  persist('Cancelling the booking', () => db.rpc('cancel_booking', { p_booking: id, p_full_refund: !!opts?.fullRefund }))
  return { refund }
}

// ───────────────────────── Team ─────────────────────────

export async function addStaff(input: { name: string; email: string; role: MasterRole; password: string }, _actor: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await db.functions.invoke('master-admin', { body: { action: 'add_staff', ...input } })
  if (error) return { ok: false, error: await fnError(error) }
  await hydrate()
  return { ok: true }
}

export function setStaffActive(id: string, active: boolean, actor: string) {
  const u = state.staff.find(s => s.id === id)
  if (!u || u.role === 'owner') return
  const action = active ? 'Activated team member' : 'Deactivated team member'
  commit(withLog({ ...state, staff: state.staff.map(s => (s.id === id ? { ...s, active } : s)) }, actor, action, u.name))
  persist(action, async () => {
    const r = await db.from('master_users').update({ active }).eq('user_id', id)
    if (!r.error) await audit(actor, action, u.name)
    return r
  })
}

export function setStaffRole(id: string, role: MasterRole, actor: string) {
  const u = state.staff.find(s => s.id === id)
  if (!u || u.role === 'owner' || role === 'owner') return
  commit(withLog({ ...state, staff: state.staff.map(s => (s.id === id ? { ...s, role } : s)) }, actor, 'Changed role', u.name, role))
  persist('Changing the role', async () => {
    const r = await db.from('master_users').update({ role }).eq('user_id', id)
    if (!r.error) await audit(actor, 'Changed role', u.name, role)
    return r
  })
}

export async function resetStaffPassword(id: string, password: string, _actor: string) {
  const { error } = await db.functions.invoke('master-admin', { body: { action: 'reset_password', user_id: id, password } })
  if (error) toast.error(await fnError(error))
  else void hydrate()
}

export async function changeOwnPassword(_id: string, current: string, next: string): Promise<{ ok: boolean; error?: string }> {
  const { data } = await db.auth.getUser()
  const email = data.user?.email
  if (!email) return { ok: false, error: 'Please sign in again' }
  if (next.length < 10) return { ok: false, error: 'Use at least 10 characters' }
  const check = await db.auth.signInWithPassword({ email, password: current })
  if (check.error) return { ok: false, error: 'Current password is incorrect' }
  const { error } = await db.auth.updateUser({ password: next })
  if (error) return { ok: false, error: error.message }
  return { ok: true }
}

// ───────────────────────── Selectors ─────────────────────────

export function platformMetrics(s: PlatformState, today = todayStr()) {
  const turfs = s.turfs
  const live = turfs.filter(t => t.status === 'approved')
  const month = monthOf(today)
  const appBookings = s.bookings.filter(b => b.source !== 'owner_counter' && b.status !== 'cancelled')
  const monthBookings = appBookings.filter(b => monthOf(b.date) === month)
  const invoices = s.invoices
  const monthInvoices = invoices.filter(i => i.period === month)
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
  const statusOf = (i: Invoice) => invoiceStatus(i, today)
  const owedToTurfs = sum(turfs.map(t => turfLedgerBalance(s, t.id)))
  return {
    turfs: turfs.length,
    live: live.length,
    pending: turfs.filter(t => t.status === 'pending').length,
    inactive: turfs.filter(t => t.status === 'inactive').length,
    rejected: turfs.filter(t => t.status === 'rejected').length,
    paidTurfs: new Set(monthInvoices.filter(i => statusOf(i) === 'paid').map(i => i.turfId)).size,
    unpaidTurfs: new Set(monthInvoices.filter(i => statusOf(i) === 'unpaid').map(i => i.turfId)).size,
    overdueTurfs: new Set(invoices.filter(i => statusOf(i) === 'overdue').map(i => i.turfId)).size,
    freeTurfs: live.filter(t => (s.plans.find(p => p.key === t.plan)?.monthlyPrice ?? 1) === 0).length,
    subscriptionCollected: sum(monthInvoices.filter(i => i.status === 'paid').map(i => i.amount)),
    subscriptionDue: sum(invoices.filter(i => statusOf(i) !== 'paid').map(i => i.amount)),
    bookingsToday: appBookings.filter(b => b.date === today).length,
    bookingsMonth: monthBookings.length,
    gmvMonth: sum(monthBookings.map(b => b.amount)),
    commissionMonth: sum(monthBookings.map(b => b.commission)),
    commissionTotal: sum(appBookings.map(b => b.commission)),
    owedToTurfs,
    customers: new Set(s.bookings.map(b => b.customerPhone)).size,
  }
}

function turfLedgerBalance(s: PlatformState, turfId: string) {
  const live = s.bookings.filter(b => b.turfId === turfId && b.source !== 'owner_counter' && b.status !== 'cancelled')
  const owed = Math.max(0, live.reduce((a, b) => a + b.onlinePaid, 0) - live.reduce((a, b) => a + b.commission, 0))
  const settled = s.payouts.filter(p => p.turfId === turfId).reduce((a, p) => a + p.amount, 0)
  return Math.max(0, owed - settled)
}

export function turfPaymentState(s: PlatformState, turfId: string, today = todayStr()): 'free' | 'paid' | 'unpaid' | 'overdue' {
  const t = s.turfs.find(x => x.id === turfId)
  if (!t) return 'free'
  const plan = s.plans.find(p => p.key === t.plan) ?? DEFAULT_PLANS[0]
  if (plan.monthlyPrice === 0) return 'free'
  // One bill per owner: their other turfs show the state of that bill
  const bill = billingGroup(s, t)
  if (bill.primaryId !== turfId && (t.status === 'approved' || t.status === 'inactive')) return turfPaymentState(s, bill.primaryId, today)
  const open = s.invoices.filter(i => i.turfId === turfId && i.status !== 'paid')
  if (open.some(i => invoiceStatus(i, today) === 'overdue')) return 'overdue'
  if (open.length) return 'unpaid'
  return 'paid'
}
