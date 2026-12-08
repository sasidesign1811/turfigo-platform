import type { OwnerStatus } from '../platform/owners'

export const OWNER_STATUS: Record<OwnerStatus, { label: string; cls: string }> = {
  pending: { label: 'Pending', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  approved: { label: 'Approved', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rejected: { label: 'Rejected', cls: 'bg-red-50 text-red-700 border-red-200' },
  suspended: { label: 'Suspended', cls: 'bg-slate-100 text-slate-700 border-slate-300' },
}
