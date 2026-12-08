import type { Court, PlatformBooking, PlatformState, Turf } from './types'

export const PEAK_START = 17
export const PEAK_END = 22 // exclusive

export const isPeakHour = (h: number) => h >= PEAK_START && h < PEAK_END

export const todayStr = (d = new Date()) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const addDaysStr = (dateStr: string, n: number) => {
  const [y, m, d] = dateStr.split('-').map(Number)
  return todayStr(new Date(y, m - 1, d + n))
}

export const monthOf = (dateStr: string) => dateStr.slice(0, 7)

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

export function hourLabel(h: number) {
  const period = h >= 12 && h < 24 ? 'PM' : 'AM'
  const h12 = h % 12 || 12
  return `${h12}:00 ${period}`
}

/** "6:00 PM - 7:00 PM" — the exact slot format the turf (owner) app uses. */
export function slotLabel(h: number) {
  return `${hourLabel(h)} - ${hourLabel(h + 1)}`
}

/** Parses the owner app's timeSlot string (comma separated slots) into start hours. */
export function parseSlotString(s: string): number[] {
  return s
    .split(',')
    .map(part => part.trim().split('-')[0].trim())
    .map(start => {
      const m = start.match(/^(\d{1,2}):\d{2}\s*(AM|PM)$/i)
      if (!m) return NaN
      let h = Number(m[1]) % 12
      if (m[2].toUpperCase() === 'PM') h += 12
      return h
    })
    .filter(h => !Number.isNaN(h))
}

export function slotPrice(court: Court, hour: number) {
  return isPeakHour(hour) ? court.pricePeak : court.priceOffPeak
}

export function turfHours(t: Turf) {
  const out: number[] = []
  for (let h = t.openHour; h < t.closeHour; h++) out.push(h)
  return out
}

export function lowestPrice(t: Turf) {
  return t.courts.length ? Math.min(...t.courts.map(c => c.priceOffPeak)) : 0
}

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function uid(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

export function bookingCode() {
  return `TF-${Math.floor(10000 + Math.random() * 90000)}`
}

/** Distance in km between two coordinates (haversine). */
export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371
  const toRad = (x: number) => (x * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLng = toRad(bLng - aLng)
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}

export function formatDistance(km: number) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
}

/** Hours already taken on a court/date by app bookings or by the turf's own counter bookings. */
export function busyHours(
  state: Pick<PlatformState, 'bookings' | 'blocks'>,
  turfId: string,
  courtName: string,
  date: string,
) {
  const busy = new Set<number>()
  for (const b of state.bookings) {
    if (b.turfId === turfId && b.courtName === courtName && b.date === date && b.status !== 'cancelled') {
      b.hours.forEach(h => busy.add(h))
    }
  }
  for (const k of state.blocks) {
    if (k.turfId === turfId && k.courtName === courtName && k.date === date) busy.add(k.hour)
  }
  return busy
}

/** An hour is bookable if it is open, not busy and not already in the past. */
export function isHourPast(date: string, hour: number, now = new Date()) {
  const today = todayStr(now)
  if (date < today) return true
  if (date > today) return false
  return hour <= now.getHours()
}

export function availableHours(
  state: Pick<PlatformState, 'bookings' | 'blocks'>,
  turf: Turf,
  date: string,
  now = new Date(),
) {
  const result: { courtName: string; hour: number }[] = []
  for (const court of turf.courts) {
    const busy = busyHours(state, turf.id, court.name, date)
    for (const h of turfHours(turf)) {
      if (!busy.has(h) && !isHourPast(date, h, now)) result.push({ courtName: court.name, hour: h })
    }
  }
  return result
}

export function computeCommission(amount: number, rate: number) {
  return Math.round((amount * rate) / 100)
}

/** Revenue summary for a turf: what customers paid online, what we keep, what we owe the turf. */
export function turfLedger(state: PlatformState, turfId: string) {
  const bookings = state.bookings.filter(b => b.turfId === turfId && b.source !== 'owner_counter')
  const live = bookings.filter(b => b.status !== 'cancelled')
  const online = live.reduce((s, b) => s + b.onlinePaid, 0)
  const commission = live.reduce((s, b) => s + b.commission, 0)
  const gross = live.reduce((s, b) => s + b.amount, 0)
  const owed = Math.max(0, online - commission)
  const settled = state.payouts.filter(p => p.turfId === turfId).reduce((s, p) => s + p.amount, 0)
  return { bookings: live.length, gross, online, commission, owed, settled, balance: Math.max(0, owed - settled) }
}

export function csv(rows: (string | number)[][]) {
  return rows
    .map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n')
}

export function downloadText(filename: string, text: string, mime = 'text/csv') {
  const blob = new Blob([text], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export type { PlatformBooking }
