import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Building2, CalendarCheck, ChevronRight, IndianRupee, Loader2, Percent, Wallet, AlertTriangle } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { cn } from '../components/ui/utils'
import type { MasterUser, Turf } from '../platform/types'
import { billingGroup, can, changeOwnerPlan, invoiceStatus, turfPaymentState, usePlatform } from '../platform/store'
import { toast } from 'sonner'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import type { PlanKey } from '../platform/types'
import { fetchOwners, inviteState, type OwnerApplication, type OwnerInvite } from '../platform/owners'
import { hourLabel, inr, turfLedger } from '../platform/utils'
import { Empty, Kpi, PayBadge, StatusBadge, fmtDate, fmtDateTime } from './ui'
import { OWNER_STATUS } from './ownerUi'
import { OwnerActions } from './OwnerActions'

const digits = (s?: string) => (s ?? '').replace(/\D/g, '').slice(-10)

const Card: React.FC<{ title: string; sub?: string; children: React.ReactNode; className?: string }> = ({ title, sub, children, className }) => (
  <section className={cn('rounded-xl border bg-card', className)}>
    <div className="px-4 pt-4 pb-2"><h3 className="font-semibold">{title}</h3>{sub && <p className="text-xs text-muted-foreground">{sub}</p>}</div>
    <div className="px-4 pb-4">{children}</div>
  </section>
)

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex items-start justify-between gap-4 py-2 border-b last:border-0 text-sm">
    <dt className="text-muted-foreground shrink-0">{label}</dt>
    <dd className="text-right font-medium min-w-0 break-words">{children || '—'}</dd>
  </div>
)

interface Props {
  user: MasterUser
  ownerId: string
  onBack: () => void
  /** Open a turf in the Turfs section. */
  onOpenTurf: (turfId: string) => void
}

/** Everything Master knows about one turf owner: profile, approval history, invite, turfs and their money. */
export const OwnerDetail: React.FC<Props> = ({ user, ownerId, onBack, onOpenTurf }) => {
  const s = usePlatform()
  const manage = can.approveTurfs(user.role)
  const canMoney = can.moneyActions(user.role)
  const [owner, setOwner] = useState<OwnerApplication | null>(null)
  const [invite, setInvite] = useState<OwnerInvite | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const r = await fetchOwners()
    setError(r.error ?? '')
    const o = r.owners.find(x => x.userId === ownerId) ?? null
    setOwner(o); setInvite(o?.inviteId ? r.invites.find(i => i.id === o.inviteId) ?? null : null); setLoading(false)
  }, [ownerId])
  useEffect(() => { void load() }, [load])

  const { turfs, unlinked } = useMemo(() => {
    if (!owner) return { turfs: [] as Turf[], unlinked: [] as Turf[] }
    const mine = s.turfs.filter(t => t.ownerId === owner.userId)
    // Turfs created before invite-only onboarding have no owner login; match them by email or phone so nothing is hidden.
    const maybe = s.turfs.filter(t => !t.ownerId && (
      (t.ownerEmail && t.ownerEmail.toLowerCase() === owner.email.toLowerCase()) || (digits(t.ownerPhone) && digits(t.ownerPhone) === digits(owner.phone))))
    return { turfs: mine, unlinked: maybe }
  }, [s.turfs, owner])

  const all = useMemo(() => [...turfs, ...unlinked], [turfs, unlinked])
  const ids = useMemo(() => new Set(all.map(t => t.id)), [all])

  const money = useMemo(() => {
    const l = all.map(t => turfLedger(s, t.id))
    const sum = (k: 'bookings' | 'gross' | 'commission' | 'balance' | 'settled') => l.reduce((a, x) => a + x[k], 0)
    const overdue = s.invoices.filter(i => ids.has(i.turfId) && invoiceStatus(i) === 'overdue').reduce((a, i) => a + i.amount, 0)
    return { bookings: sum('bookings'), gross: sum('gross'), commission: sum('commission'), balance: sum('balance'), settled: sum('settled'), overdue }
  }, [all, s, ids])

  const bookings = useMemo(() => s.bookings.filter(b => ids.has(b.turfId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10), [s.bookings, ids])
  const invoices = useMemo(() => s.invoices.filter(i => ids.has(i.turfId)).sort((a, b) => b.period.localeCompare(a.period)).slice(0, 8), [s.invoices, ids])
  const payouts = useMemo(() => s.payouts.filter(p => ids.has(p.turfId)).sort((a, b) => b.paidAt.localeCompare(a.paidAt)).slice(0, 8), [s.payouts, ids])
  const turfName = (id: string) => s.turfs.find(t => t.id === id)?.name ?? 'Turf'
  const activity = useMemo(() => {
    if (!owner) return []
    const names = all.map(t => t.name.toLowerCase())
    return s.activity.filter(a => a.actor === owner.name || names.some(n => `${a.target ?? ''} ${a.detail ?? ''}`.toLowerCase().includes(n))).slice(0, 15)
  }, [s.activity, owner, all])

  const back = (
    <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-3 min-h-9" data-testid="owner-back">
      <ArrowLeft className="w-4 h-4" />All owners
    </button>
  )

  if (loading) return <div>{back}<div className="py-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div></div>
  if (!owner) return <div>{back}<Empty title="Owner not found" hint={error || 'This account may have been removed.'} /></div>

  const st = OWNER_STATUS[owner.status]
  const live = turfs.filter(t => t.status === 'approved').length

  return (
    <div data-testid="owner-detail">
      {back}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">{owner.businessName || owner.name} <Badge variant="outline" className={cn('ml-1 align-middle font-medium', st.cls)}>{st.label}</Badge></h1>
          <p className="text-sm text-muted-foreground mt-0.5">{owner.name} · {owner.email}{owner.phone ? ` · ${owner.phone}` : ''}</p>
        </div>
        <OwnerActions o={owner} manage={manage} onDone={load} />
      </div>

      {owner.status === 'suspended' && owner.statusReason && <p className="text-sm rounded-lg bg-slate-100 text-slate-700 px-3 py-2 mb-4">Suspended: {owner.statusReason}</p>}
      {owner.status === 'rejected' && owner.statusReason && <p className="text-sm rounded-lg bg-red-50 text-red-700 px-3 py-2 mb-4">Rejected: {owner.statusReason}</p>}

      <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-3 mb-5">
        <Kpi label="Turfs" value={all.length} sub={`${live} live`} icon={Building2} />
        <Kpi label="Bookings" value={money.bookings} sub="Customer app, not cancelled" icon={CalendarCheck} />
        <Kpi label="Booking value" value={inr(money.gross)} sub="Gross" icon={IndianRupee} />
        <Kpi label="Our commission" value={inr(money.commission)} icon={Percent} tone="good" />
        <Kpi label="To settle with owner" value={inr(money.balance)} sub={`${inr(money.settled)} already paid out`} icon={Wallet} tone={money.balance > 0 ? 'warn' : 'default'} />
        <Kpi label="Overdue subscription" value={inr(money.overdue)} icon={AlertTriangle} tone={money.overdue > 0 ? 'bad' : 'default'} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-5">
        <Card title="Profile" sub="What the owner entered on their application">
          <dl>
            <Row label="Name">{owner.name}</Row>
            <Row label="Business">{owner.businessName}</Row>
            <Row label="Phone">{owner.phone}</Row>
            <Row label="Email">{owner.email}</Row>
            <Row label="City">{owner.city}</Row>
            <Row label="About them">{owner.notes}</Row>
            <Row label="Account ID"><span className="font-mono text-xs">{owner.userId}</span></Row>
          </dl>
        </Card>
        <Card title="Approval and invite" sub="How they joined and who decided">
          <dl>
            <Row label="Status"><Badge variant="outline" className={cn('font-medium', st.cls)}>{st.label}</Badge></Row>
            <Row label="Applied">{fmtDateTime(owner.createdAt)}</Row>
            <Row label="Decided by">{owner.decidedBy}</Row>
            <Row label="Decided on">{owner.decidedAt ? fmtDateTime(owner.decidedAt) : ''}</Row>
            <Row label="Reason">{owner.statusReason ?? ''}</Row>
            <Row label="Invite used">{invite ? (invite.label || 'Untitled invite') : owner.inviteId ? 'Invite no longer listed' : 'No invite (existing account)'}</Row>
            {invite && <Row label="Invite type">{invite.maxUses === null ? 'Common link' : 'One-time link'} · {inviteState(invite)} · used {invite.uses}{invite.maxUses !== null ? `/${invite.maxUses}` : ''}</Row>}
            {invite && <Row label="Invite created">{fmtDateTime(invite.createdAt)} by {invite.createdBy}</Row>}
          </dl>
        </Card>
      </div>

      <Card title="Plan and billing" sub="The subscription is billed to the owner, once a month. Their turfs follow it." className="mb-5">
        {(() => {
          const plan = s.plans.find(p => p.key === owner.plan)
          const liveTurf = all.find(t => t.status === 'approved' || t.status === 'inactive')
          const bill = liveTurf ? billingGroup(s, liveTurf) : null
          const locations = all.filter(t => t.status !== 'rejected').length
          return (
            <div className="grid sm:grid-cols-2 gap-x-8">
              <dl>
                <Row label="Plan">
                  <Select value={owner.plan} disabled={!canMoney} onValueChange={v => { const r = changeOwnerPlan(owner.userId, v as PlanKey, user.name); if (!r.ok) return void toast.error(r.error ?? 'Could not change the plan'); toast.success('Plan updated'); setTimeout(load, 900) }}>
                    <SelectTrigger className="h-8 w-56 ml-auto" aria-label="Owner plan" data-testid="owner-plan"><SelectValue /></SelectTrigger>
                    <SelectContent>{s.plans.map(p => <SelectItem key={p.key} value={p.key}>{p.name} · {inr(p.monthlyPrice)}/mo · {p.commissionRate}%</SelectItem>)}</SelectContent>
                  </Select>
                </Row>
                <Row label="Commission">{plan ? `${plan.commissionRate}% on bookings from the Turfigo player app` : ''}</Row>
              </dl>
              <dl>
                <Row label="Locations">{plan ? `${locations} of ${plan.locationsIncluded} included${plan.extraLocationPrice !== null && locations > plan.locationsIncluded ? ` · +${inr((locations - plan.locationsIncluded) * plan.extraLocationPrice)}` : ''}` : locations}</Row>
                <Row label="Monthly bill">{bill ? inr(bill.amount) : 'Starts when their first turf goes live'}</Row>
              </dl>
            </div>
          )
        })()}
      </Card>

      <h3 className="font-semibold mb-2">Turfs handled by this owner</h3>
      {all.length === 0 && <div className="mb-5"><Empty title="No turfs yet" hint="Turfs this owner adds in the owner app appear here and in the Turfs approval queue." /></div>}
      <ul className="grid xl:grid-cols-2 gap-3 mb-5">
        {all.map(t => {
          const l = turfLedger(s, t.id)
          const pay = turfPaymentState(s, t.id)
          const linked = !!t.ownerId
          return (
            <li key={t.id} className="rounded-xl border bg-card p-4" data-testid={`owner-turf-${t.slug}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{t.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{[t.area, t.city].filter(Boolean).join(', ')} · {t.courts.length} court{t.courts.length === 1 ? '' : 's'} · {t.sports.join(', ') || 'No sports yet'}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0"><StatusBadge status={t.status} /><PayBadge status={pay} /></div>
              </div>
              {!linked && <p className="text-xs mt-2 rounded bg-amber-50 text-amber-700 px-2 py-1">Older turf, matched by this owner's email or phone. It has no owner login attached.</p>}
              <dl className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2 text-xs">
                <div><dt className="text-muted-foreground">Plan</dt><dd className="font-medium capitalize">{s.plans.find(p => p.key === t.plan)?.name ?? t.plan} · {t.commissionRate}%</dd></div>
                <div><dt className="text-muted-foreground">Bookings</dt><dd className="font-medium">{l.bookings}</dd></div>
                <div><dt className="text-muted-foreground">Booking value</dt><dd className="font-medium">{inr(l.gross)}</dd></div>
                <div><dt className="text-muted-foreground">To settle</dt><dd className="font-medium">{inr(l.balance)}</dd></div>
                <div><dt className="text-muted-foreground">Rating</dt><dd className="font-medium">{t.reviews ? `${t.rating} (${t.reviews})` : 'No reviews'}</dd></div>
                <div><dt className="text-muted-foreground">KYC</dt><dd className="font-medium">{t.kycVerified ? 'Verified' : 'Not verified'}</dd></div>
                <div><dt className="text-muted-foreground">Submitted</dt><dd className="font-medium">{fmtDate(t.submittedAt)}</dd></div>
                <div><dt className="text-muted-foreground">Hours</dt><dd className="font-medium">{hourLabel(t.openHour)} – {hourLabel(t.closeHour)}</dd></div>
              </dl>
              {t.statusReason && <p className="text-xs text-muted-foreground mt-2">Reason: {t.statusReason}</p>}
              <Button size="sm" variant="outline" className="mt-3" onClick={() => onOpenTurf(t.id)}>Open in Turfs<ChevronRight className="w-4 h-4" /></Button>
            </li>
          )
        })}
      </ul>

      <div className="grid lg:grid-cols-2 gap-4 mb-5">
        <Card title="Recent bookings" sub="Latest 10 across their turfs">
          {bookings.length === 0 ? <p className="text-sm text-muted-foreground">No bookings yet.</p> : (
            <ul className="divide-y">
              {bookings.map(b => (
                <li key={b.id} className="py-2 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{b.customerName || b.customerPhone} · {turfName(b.turfId)}</p>
                    <p className="text-xs text-muted-foreground">{b.code} · {b.date} · {b.hours.map(hourLabel).join(', ')} · {b.status}</p>
                  </div>
                  <span className="font-medium shrink-0">{inr(b.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Subscription invoices" sub="Plan fees billed to this owner's turfs">
          {invoices.length === 0 ? <p className="text-sm text-muted-foreground">No invoices yet.</p> : (
            <ul className="divide-y">
              {invoices.map(i => (
                <li key={i.id} className="py-2 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{i.period} · {turfName(i.turfId)}</p>
                    <p className="text-xs text-muted-foreground">Due {fmtDate(i.dueDate)}{i.paidAt ? ` · paid ${fmtDate(i.paidAt)}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0"><PayBadge status={invoiceStatus(i)} /><span className="font-medium">{inr(i.amount)}</span></div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Payouts to owner" sub="Money we have already settled">
          {payouts.length === 0 ? <p className="text-sm text-muted-foreground">No payouts yet.</p> : (
            <ul className="divide-y">
              {payouts.map(p => (
                <li key={p.id} className="py-2 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{turfName(p.turfId)}</p>
                    <p className="text-xs text-muted-foreground">{fmtDate(p.paidAt)} · ref {p.reference} · by {p.paidBy}</p>
                  </div>
                  <span className="font-medium shrink-0">{inr(p.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Activity" sub="Recent actions involving this owner or their turfs">
          {activity.length === 0 ? <p className="text-sm text-muted-foreground">Nothing recorded yet.</p> : (
            <ul className="divide-y">
              {activity.map(a => (
                <li key={a.id} className="py-2 text-sm">
                  <p className="font-medium">{a.action}{a.target ? ` · ${a.target}` : ''}</p>
                  <p className="text-xs text-muted-foreground">{fmtDateTime(a.at)} · {a.actor}{a.detail ? ` · ${a.detail}` : ''}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
