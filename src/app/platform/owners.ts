import { db } from './db'
import type { PlanKey } from './types'

/** Turf-owner accounts and invite links (Master console). Reads are limited to Master staff by Row Level Security. */
export type OwnerStatus = 'pending' | 'approved' | 'rejected' | 'suspended'

export interface OwnerApplication {
  userId: string
  inviteId: string | null
  plan: PlanKey
  name: string
  phone: string
  email: string
  businessName: string
  city: string
  notes: string
  status: OwnerStatus
  statusReason: string | null
  createdAt: string
  decidedAt: string | null
  decidedBy: string | null
}

export interface OwnerInvite {
  id: string
  label: string
  maxUses: number | null
  uses: number
  expiresAt: string | null
  revoked: boolean
  createdBy: string
  createdAt: string
}

export type InviteState = 'active' | 'used' | 'expired' | 'revoked'
export const inviteState = (i: OwnerInvite, now = Date.now()): InviteState =>
  i.revoked ? 'revoked'
  : i.expiresAt && new Date(i.expiresAt).getTime() <= now ? 'expired'
  : i.maxUses !== null && i.uses >= i.maxUses ? 'used'
  : 'active'

/** Where owners open their invite link: the owner app. */
export const ownerAppUrl = () =>
  (import.meta.env.VITE_OWNER_APP_URL as string | undefined)?.replace(/\/$/, '') ||
  (import.meta.env.VITE_SURFACE === 'master' ? 'https://turfigo-sports-community-app.vercel.app' : location.origin)

export const inviteLink = (code: string) => `${ownerAppUrl()}/join/${code}`

export async function fetchOwners(): Promise<{ owners: OwnerApplication[]; invites: OwnerInvite[]; error?: string }> {
  const [o, i] = await Promise.all([
    db.from('owner_profiles').select('*').order('created_at', { ascending: false }),
    db.from('owner_invites').select('*').order('created_at', { ascending: false }),
  ])
  if (o.error || i.error) return { owners: [], invites: [], error: (o.error ?? i.error)!.message }
  return {
    owners: (o.data ?? []).map((r: any) => ({
      userId: r.user_id, inviteId: r.invite_id ?? null, plan: (r.plan ?? 'lite') as PlanKey, name: r.name, phone: r.phone, email: r.email, businessName: r.business_name, city: r.city, notes: r.notes,
      status: r.status, statusReason: r.status_reason, createdAt: r.created_at, decidedAt: r.decided_at, decidedBy: r.decided_by,
    })),
    invites: (i.data ?? []).map((r: any) => ({
      id: r.id, label: r.label, maxUses: r.max_uses, uses: r.uses, expiresAt: r.expires_at, revoked: r.revoked, createdBy: r.created_by, createdAt: r.created_at,
    })),
  }
}

export async function createOwnerInvite(label: string, maxUses: number | null, days: number | null): Promise<{ ok: boolean; code?: string; error?: string }> {
  const { data, error } = await db.rpc('create_owner_invite', { p_label: label, p_max_uses: maxUses, p_days: days })
  return error ? { ok: false, error: error.message } : { ok: true, code: data as string }
}

export async function revokeOwnerInvite(id: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await db.rpc('revoke_owner_invite', { p_id: id })
  return error ? { ok: false, error: error.message } : { ok: true }
}

export async function decideOwner(userId: string, status: Exclude<OwnerStatus, 'pending'>, reason?: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await db.rpc('decide_owner', { p_user: userId, p_status: status, p_reason: reason ?? null })
  return error ? { ok: false, error: error.message } : { ok: true }
}
