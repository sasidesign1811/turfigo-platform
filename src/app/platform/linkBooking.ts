import { createClient } from '@supabase/supabase-js'
import { SURFACE } from './db'
import type { PlatformBooking } from './types'

/**
 * Bookings made through an owner's public booking link (/book/<slug>).
 *
 * They are real server-side bookings: the booker verifies their phone (same sign-in as the player app), the slot is locked in the
 * database against double-booking, and the owner's dashboard picks the booking up from there. They are the owner's own customers,
 * so Turfigo takes no commission.
 *
 * This uses its OWN sign-in (separate storage key). The owner may open their own link in the same browser they manage the
 * dashboard from, and a booker signing in must never sign the owner out.
 */
const URL = import.meta.env.VITE_SUPABASE_URL || 'https://oalsjlwtqddppvfijrse.supabase.co'
const ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hbHNqbHd0cWRkcHB2ZmlqcnNlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MTkyMzYsImV4cCI6MjExMjE5NTIzNn0.AJ1LepVdR_826phcC8X-3l3I9PjRXf2cEmagPVsXQTo'

const linkDb = createClient(URL, ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: `turfigo-auth-link-${SURFACE}` },
})

const PHONE_KEY = 'turfigo_link_phone'
const digits = (s: string) => s.replace(/\D/g, '').slice(-10)

async function fnError(e: any): Promise<string> {
  try { const j = await e?.context?.json?.(); if (j?.error) return j.error } catch { /* fall through */ }
  return e?.message ?? 'Something went wrong'
}

/** Verifies the phone (demo OTP until an SMS provider is connected). Reuses an existing sign-in for the same number. */
export async function verifyBooker(phone: string, otp: string, name: string): Promise<{ ok: boolean; error?: string }> {
  if (digits(phone).length < 10) return { ok: false, error: 'Enter a valid 10-digit mobile number' }
  const { data: s } = await linkDb.auth.getSession()
  if (s.session && localStorage.getItem(PHONE_KEY) === digits(phone)) return { ok: true }
  if (!/^\d{4,8}$/.test(otp.trim())) return { ok: false, error: 'Enter the OTP sent to your phone' }
  const { data, error } = await linkDb.functions.invoke('player-login', { body: { phone, otp: otp.trim(), name } })
  if (error || !data?.access_token) return { ok: false, error: error ? await fnError(error) : 'Verification failed' }
  const { error: e2 } = await linkDb.auth.setSession({ access_token: data.access_token, refresh_token: data.refresh_token })
  if (e2) return { ok: false, error: e2.message }
  localStorage.setItem(PHONE_KEY, digits(phone))
  return { ok: true }
}

export interface LinkBookingRequest { turfId: string; courtName: string; date: string; hours: number[]; payOption: 'advance' | 'full'; customerName: string }

export async function createLinkBooking(req: LinkBookingRequest): Promise<{ ok: boolean; booking?: PlatformBooking; error?: string }> {
  if (!req.hours.length) return { ok: false, error: 'Select at least one slot' }
  const { data, error } = await linkDb.rpc('create_link_booking', {
    p_turf: req.turfId, p_court: req.courtName, p_date: req.date, p_hours: req.hours, p_pay: req.payOption, p_name: req.customerName,
  })
  if (error) return { ok: false, error: error.message }
  const r: any = data
  return {
    ok: true,
    booking: {
      id: r.id, code: r.code, turfId: r.turf_id, courtName: r.court_name, sport: r.sport, date: r.date, hours: (r.hours ?? []).map(Number),
      amount: r.amount, onlinePaid: r.online_paid, payAtVenue: r.pay_at_venue, commission: r.commission, status: r.status, source: r.source,
      customerPhone: r.customer_phone, customerName: r.customer_name, createdAt: r.created_at,
    },
  }
}
