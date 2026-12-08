import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Check, ChevronRight, Loader2, ShieldAlert, ShieldCheck, UserCheck, Building2 } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { cn } from '../components/ui/utils'
import type { MasterSection } from '../platform/store'
import { approveTurf, can, rejectTurf, usePlatform } from '../platform/store'
import type { MasterUser, Turf } from '../platform/types'
import { fetchOwners, type OwnerApplication } from '../platform/owners'
import { ChipTabs, Empty, SectionHeader, fmtDate } from './ui'
import { OwnerActions } from './OwnerActions'
import { OWNER_STATUS } from './ownerUi'

type Tab = 'pending' | 'rejected' | 'approved'
type Kind = 'all' | 'owner' | 'turf'

interface Item {
  key: string
  kind: 'owner' | 'turf'
  id: string
  title: string
  sub: string
  at: string          // when it was submitted (pending) or decided (others)
  by?: string
  reason?: string | null
  statusLabel: string
  statusCls: string
  owner?: OwnerApplication
  turf?: Turf
}

const daysAgo = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000))
const waiting = (iso: string) => { const d = daysAgo(iso); return d === 0 ? 'today' : d === 1 ? '1 day' : `${d} days` }

const TURF_STATUS_CLS = {
  pending: 'bg-amber-500/15 text-amber-600 border-amber-500/30',
  approved: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  rejected: 'bg-red-500/15 text-red-600 border-red-500/30',
  inactive: 'bg-slate-500/15 text-slate-600 border-slate-500/30',
} as const

/** Every decision in one place: owner applications and turf listings waiting, rejected, or approved. */
export const ApprovalsScreen: React.FC<{ user: MasterUser; go: (section: MasterSection, filter?: string) => void }> = ({ user, go }) => {
  const s = usePlatform()
  const manage = can.approveTurfs(user.role)
  const [owners, setOwners] = useState<OwnerApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<Tab>('pending')
  const [kind, setKind] = useState<Kind>('all')
  const [reject, setReject] = useState<{ turf: Turf; reason: string } | null>(null)

  const load = useCallback(async () => {
    const r = await fetchOwners()
    setError(r.error ?? ''); setOwners(r.owners); setLoading(false)
  }, [])
  useEffect(() => { void load() }, [load])

  const items = useMemo<Item[]>(() => {
    const out: Item[] = []
    for (const o of owners) {
      const st = OWNER_STATUS[o.status]
      out.push({
        key: `o-${o.userId}`, kind: 'owner', id: o.userId, title: o.businessName || o.name,
        sub: `${o.name} · ${o.email}${o.phone ? ` · ${o.phone}` : ''}${o.city ? ` · ${o.city}` : ''}`,
        at: o.status === 'pending' ? o.createdAt : (o.decidedAt ?? o.createdAt), by: o.decidedBy ?? undefined, reason: o.statusReason,
        statusLabel: st.label, statusCls: st.cls, owner: o,
      })
    }
    for (const t of s.turfs) {
      out.push({
        key: `t-${t.id}`, kind: 'turf', id: t.id, title: t.name,
        sub: `${t.area || t.city} · ${t.ownerName} · ${t.sports.join(', ') || 'No sport set'} · ${t.courts.length} court${t.courts.length === 1 ? '' : 's'}`,
        at: t.status === 'pending' ? t.submittedAt : (t.decidedAt ?? t.submittedAt), by: t.decidedBy, reason: t.statusReason,
        statusLabel: t.status === 'pending' ? 'Pending approval' : t.status === 'approved' ? 'Live' : t.status === 'rejected' ? 'Rejected' : 'Inactive',
        statusCls: TURF_STATUS_CLS[t.status], turf: t,
      })
    }
    return out
  }, [owners, s.turfs])

  const inTab = (i: Item, t: Tab) => {
    const status = i.owner?.status ?? i.turf?.status
    if (t === 'pending') return status === 'pending'
    if (t === 'rejected') return status === 'rejected' || status === 'suspended'
    return status === 'approved' || status === 'inactive'
  }

  const counts = useMemo(() => ({
    pending: items.filter(i => inTab(i, 'pending')).length,
    rejected: items.filter(i => inTab(i, 'rejected')).length,
    approved: items.filter(i => inTab(i, 'approved')).length,
  }), [items])

  const tabItems = useMemo(() => items.filter(i => inTab(i, tab)), [items, tab])
  const kindCount = (k: Kind) => tabItems.filter(i => k === 'all' || i.kind === k).length
  const list = useMemo(() => tabItems
    .filter(i => kind === 'all' || i.kind === kind)
    // Waiting longest first; decided items newest first
    .sort((a, b) => (tab === 'pending' ? a.at.localeCompare(b.at) : b.at.localeCompare(a.at))), [tabItems, kind, tab])

  const approve = (t: Turf) => { approveTurf(t.id, user.name); toast.success(`${t.name} ${t.status === 'rejected' ? 'reconsidered and approved' : 'approved'}`) }
  const confirmReject = () => {
    if (!reject) return
    if (!reject.reason.trim()) return toast.error('Add a reason so the owner knows what to fix')
    rejectTurf(reject.turf.id, user.name, reject.reason.trim())
    toast.success(`${reject.turf.name} rejected`); setReject(null)
  }

  return (
    <div>
      <SectionHeader title="Approvals" sub="Every owner application and turf listing: what is waiting, what you rejected, what you approved" />

      <div className="space-y-3 mb-4">
        <ChipTabs
          value={tab}
          onChange={v => { setTab(v as Tab); setKind('all') }}
          items={[
            { id: 'pending', label: 'Pending', count: counts.pending },
            { id: 'rejected', label: 'Rejected', count: counts.rejected },
            { id: 'approved', label: 'Approved', count: counts.approved },
          ]}
        />
        <ChipTabs
          value={kind}
          onChange={v => setKind(v as Kind)}
          items={[
            { id: 'all', label: 'All', count: kindCount('all') },
            { id: 'owner', label: 'Owners', count: kindCount('owner') },
            { id: 'turf', label: 'Turfs', count: kindCount('turf') },
          ]}
        />
      </div>

      {error && <p role="alert" className="text-sm rounded-lg bg-red-50 text-red-700 px-3 py-2 mb-3">Owner applications could not load: {error}</p>}

      {loading ? (
        <div className="py-16 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : list.length === 0 ? (
        <Empty
          title={tab === 'pending' ? 'Nothing waiting for you' : tab === 'rejected' ? 'Nothing rejected' : 'Nothing approved yet'}
          hint={tab === 'pending' ? 'New owner applications and turf listings will show up here.' : 'Decisions you make will be listed here.'}
        />
      ) : (
        <ul className="space-y-2.5">
          {list.map(i => (
            <li key={i.key} data-testid={i.kind === 'owner' ? `appr-owner-${i.owner!.email}` : `appr-turf-${i.turf!.slug}`} className="rounded-xl border bg-card p-4">
              <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
                <div className="min-w-0 flex-1 basis-64">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {i.kind === 'owner' ? <UserCheck className="w-3.5 h-3.5" /> : <Building2 className="w-3.5 h-3.5" />}{i.kind === 'owner' ? 'Owner' : 'Turf'}
                    </span>
                    <p className="font-semibold truncate">{i.title}</p>
                    <Badge variant="outline" className={cn('font-medium', i.statusCls)}>{i.statusLabel}</Badge>
                    {i.turf && i.turf.status === 'pending' && (i.turf.kycVerified
                      ? <span className="inline-flex items-center gap-1 text-xs text-emerald-600"><ShieldCheck className="w-3.5 h-3.5" />KYC verified</span>
                      : <span className="inline-flex items-center gap-1 text-xs text-amber-600"><ShieldAlert className="w-3.5 h-3.5" />KYC not verified</span>)}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 break-words">{i.sub}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {tab === 'pending'
                      ? <>Submitted {fmtDate(i.at)} · waiting {waiting(i.at)}</>
                      : <>{i.statusLabel} {fmtDate(i.at)}{i.by ? ` by ${i.by}` : ''}</>}
                  </p>
                  {tab === 'rejected' && i.reason && <p className="text-sm mt-2 rounded-lg bg-red-50 text-red-700 px-3 py-2">Reason: {i.reason}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {i.owner && <OwnerActions o={i.owner} manage={manage} onDone={load} />}
                  {i.turf && manage && i.turf.status === 'pending' && (
                    <>
                      <Button size="sm" onClick={() => approve(i.turf!)}><Check className="w-4 h-4" />Approve</Button>
                      <Button size="sm" variant="outline" onClick={() => setReject({ turf: i.turf!, reason: '' })}>Reject</Button>
                    </>
                  )}
                  {i.turf && manage && i.turf.status === 'rejected' && (
                    <Button size="sm" variant="outline" onClick={() => approve(i.turf!)}><Check className="w-4 h-4" />Reconsider and approve</Button>
                  )}
                  <Button size="sm" variant="ghost" data-testid={`appr-open-${i.kind}-${i.id}`} onClick={() => (i.kind === 'owner' ? go('owners', i.id) : go('turfs', i.id))}>
                    {i.kind === 'owner' ? 'View more' : 'Open'}<ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!reject} onOpenChange={o => !o && setReject(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject {reject?.turf.name}</DialogTitle>
            <DialogDescription>The owner will see this reason. Say what to fix so they can resubmit.</DialogDescription>
          </DialogHeader>
          <Input autoFocus placeholder="e.g. Photos missing, address does not match the map" value={reject?.reason ?? ''} onChange={e => reject && setReject({ ...reject, reason: e.target.value })} aria-label="Reason for rejection" />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReject(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmReject}>Reject turf</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
