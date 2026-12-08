import { db } from '../platform/db'
import type { Profile } from './supabase'
import { userRoles } from '../data/mockData'

/**
 * Turf-owner sign-in. Real Supabase accounts only: there are no built-in demo logins.
 * Owners join through an invite link (see OwnerJoin) and are 'pending' until Master approves them.
 * The database enforces this too (RLS + caller_kind), so a pending or suspended owner sees no data even if the UI is bypassed.
 */

export interface LoginCredentials {
  email: string
  password: string
}

export type OwnerGateStatus = 'pending' | 'rejected' | 'suspended'
export interface OwnerGate {
  status: OwnerGateStatus
  reason?: string | null
  name: string
  businessName: string
}

export interface AuthResponse {
  success: boolean
  error?: string
  user?: Profile
  /** Signed in, but not allowed into the app yet. */
  gate?: OwnerGate
}

interface OwnerRow {
  user_id: string
  name: string
  email: string
  business_name: string
  status: 'pending' | 'approved' | 'rejected' | 'suspended'
  status_reason: string | null
  created_at: string
}

const toProfile = (r: OwnerRow): Profile => ({
  id: r.user_id,
  email: r.email,
  full_name: r.name,
  role: 'turf_owner',
  business_name: r.business_name,
  business_id: r.user_id,
  permissions: ['all'],
  created_at: r.created_at,
  updated_at: r.created_at,
})

async function resolve(userId: string): Promise<AuthResponse> {
  const { data } = await db.from('owner_profiles').select('*').eq('user_id', userId).maybeSingle()
  const row = data as OwnerRow | null
  if (!row) return { success: false, error: 'This account is not a turf owner account.' }
  if (row.status === 'approved') return { success: true, user: toProfile(row) }
  return { success: true, gate: { status: row.status, reason: row.status_reason, name: row.name, businessName: row.business_name } }
}

export async function signIn(credentials: LoginCredentials): Promise<AuthResponse> {
  const { data, error } = await db.auth.signInWithPassword({ email: credentials.email.trim().toLowerCase(), password: credentials.password })
  if (error || !data.user) return { success: false, error: 'Invalid email or password' }
  const r = await resolve(data.user.id)
  if (!r.success) await db.auth.signOut()
  return r
}

export async function signOut(): Promise<{ success: boolean }> {
  try { await db.auth.signOut() } catch { /* the session is cleared locally either way */ }
  return { success: true }
}

/** Restores a saved session on page load. */
export async function getCurrentUser(): Promise<AuthResponse | null> {
  const { data } = await db.auth.getSession()
  if (!data.session) return null
  return resolve(data.session.user.id)
}

// ───────────── Invite-based owner signup ─────────────

export interface OwnerApplication {
  code: string
  name: string
  phone: string
  email: string
  password: string
  businessName: string
  city: string
  notes: string
}

async function fnError(e: any): Promise<string> {
  try { const j = await e?.context?.json?.(); if (j?.error) return j.error } catch { /* fall through */ }
  return e?.message ?? 'Something went wrong'
}

export async function checkInvite(code: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await db.functions.invoke('owner-signup', { body: { action: 'check', code } })
  return error ? { ok: false, error: await fnError(error) } : { ok: true }
}

export async function submitOwnerApplication(a: OwnerApplication): Promise<{ ok: boolean; error?: string }> {
  const { error } = await db.functions.invoke('owner-signup', { body: { action: 'signup', ...a } })
  return error ? { ok: false, error: await fnError(error) } : { ok: true }
}

// Convert a profile to the app's user shape
export function convertProfileToUser(profile: Profile) {
  return {
    id: profile.id,
    name: profile.full_name,
    email: profile.email,
    role: profile.role === 'turf_owner' ? userRoles.TURF_OWNER :
          profile.role === 'manager' ? userRoles.MANAGER :
          userRoles.GROUND_STAFF,
    avatar: profile.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    businessName: profile.business_name || '',
    businessId: profile.business_id || '',
    permissions: profile.permissions || []
  }
}
