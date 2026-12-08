import React, { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { MapPin, Search, Star, Phone, ShieldCheck, ShieldAlert } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { Switch } from '../components/ui/switch'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import type { MasterUser, PlanKey, Turf } from '../platform/types'
import {
  approveTurf, can, changeOwnerPlan, changeTurfPlan, invoiceStatus, rejectTurf, setTurfActive, turfPaymentState, updateTurf, usePlatform,
} from '../platform/store'
import { inr, turfLedger } from '../platform/utils'
import { ChipTabs, Empty, PayBadge, SectionHeader, StatusBadge, fmtDate } from './ui'

interface Props { user: MasterUser; initialFilter?: string }

export const TurfsScreen: React.FC<Props> = ({ user, initialFilter }) => {
  const s = usePlatform()
  const [tab, setTab] = useState(initialFilter && ['all', 'pending', 'approved', 'inactive', 'rejected'].includes(initialFilter) ? initialFilter : 'all')
  const [pay, setPay] = useState('all')
  const [planFilter, setPlanFilter] = useState('all')
  const [q, setQ] = useState('')
  // The owner page can send you straight to one turf: the filter is then that turf's id
  const [openId, setOpenId] = useState<string | null>(() => (initialFilter && s.turfs.some(t => t.id === initialFilter) ? initialFilter : null))

  useEffect(() => {
    if (initialFilter && s.turfs.some(t => t.id === initialFilter)) setOpenId(initialFilter)
    if (initialFilter && ['all', 'pending', 'approved', 'inactive', 'rejected'].includes(initialFilter)) setTab(initialFilter)
  }, [initialFilter])

  const counts = useMemo(() => ({
    all: s.turfs.length,
    pending: s.turfs.filter(t => t.status === 'pending').length,
    approved: s.turfs.filter(t => t.status === 'approved').length,
    inactive: s.turfs.filter(t => t.status === 'inactive').length,
    rejected: s.turfs.filter(t => t.status === 'rejected').length,
  }), [s.turfs])

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return s.turfs
      .filter(t => tab === 'all' || t.status === tab)
      .filter(t => pay === 'all' || turfPaymentState(s, t.id) === pay)
      .filter(t => planFilter === 'all' || t.plan === planFilter)
      .filter(t => !needle || `${t.name} ${t.area} ${t.ownerName} ${t.ownerPhone} ${t.sports.join(' ')}`.toLowerCase().includes(needle))
      .sort((a, b) => (a.status === 'pending' ? -1 : 0) - (b.status === 'pending' ? -1 : 0) || b.submittedAt.localeCompare(a.submittedAt))
  }, [s, tab, pay, planFilter, q])

  const open = s.turfs.find(t => t.id === openId) ?? null

  return (
    <div>
      <SectionHeader title="Turfs" sub="Approve, edit, activate or deactivate every turf on the platform" />
      <div className="space-y-3 mb-4">
        <ChipTabs
          value={tab}
          onChange={setTab}
          items={[
            { id: 'all', label: 'All', count: counts.all },
            { id: 'pending', label: 'Pending', count: counts.pending },
            { id: 'approved', label: 'Live', count: counts.approved },
            { id: 'inactive', label: 'Inactive', count: counts.inactive },
            { id: 'rejected', label: 'Rejected', count: counts.rejected },
          ]}
        />
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search turf, area, owner, phone…" className="pl-9" aria-label="Search turfs" />
          </div>
          <Select value={planFilter} onValueChange={setPlanFilter}>
            <SelectTrigger className="sm:w-44" aria-label="Plan type filter" data-testid="plan-filter"><SelectValue placeholder="Plan type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All plans</SelectItem>
              {s.plans.map(p => (
                <SelectItem key={p.key} value={p.key}>{p.name} · {s.turfs.filter(t => t.plan === p.key).length}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={pay} onValueChange={setPay}>
            <SelectTrigger className="sm:w-48" aria-label="Payment filter"><SelectValue placeholder="Payment" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All payments</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="unpaid">Unpaid</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
                          </SelectContent>
          </Select>
        </div>
      </div>

      {list.length === 0 ? (
        <Empty title="No turfs match" hint="Try another filter or search." />
      ) : (
        <ul className="space-y-2.5">
          {list.map(t => {
            const ledger = turfLedger(s, t.id)
            const ps = turfPaymentState(s, t.id)
            return (
              <li key={t.id}>
                <button
                  onClick={() => setOpenId(t.id)}
                  className="w-full text-left rounded-xl border bg-card p-4 hover:border-primary/50 transition"
                  data-testid={`turf-row-${t.slug}`}
                >
                  <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
                    <div className="min-w-0 flex-1 basis-56">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold truncate">{t.name}</p>
                        {t.featured && <span className="text-[10px] font-bold uppercase tracking-wide text-amber-500">Featured</span>}
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">{t.area}, {t.city}</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 truncate">{t.ownerName} · {t.sports.join(', ')} · {t.courts.length} court{t.courts.length > 1 ? 's' : ''}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={t.status} />
                      {(t.status === 'approved' || t.status === 'inactive') && <PayBadge status={ps} />}
                      <span className="text-xs rounded-full border px-2.5 py-0.5 capitalize bg-background">{s.plans.find(p => p.key === t.plan)?.name ?? t.plan}</span>
                    </div>
                    {(t.status === 'approved' || t.status === 'inactive') && (
                      <div className="text-right text-xs text-muted-foreground basis-full sm:basis-auto">
                        <p><b className="text-foreground">{ledger.bookings}</b> bookings · <b className="text-foreground">{inr(ledger.commission)}</b> commission</p>
                      </div>
                    )}
                  </div>
                  {t.statusReason && t.status !== 'approved' && <p className="text-xs mt-2 text-muted-foreground">Reason: {t.statusReason}</p>}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {open && <TurfDialog key={open.id} turf={open} user={user} onClose={() => setOpenId(null)} />}
    </div>
  )
}

const TurfDialog: React.FC<{ turf: Turf; user: MasterUser; onClose: () => void }> = ({ turf, user, onClose }) => {
  const s = usePlatform()
  const [mode, setMode] = useState<'view' | 'reject' | 'deactivate'>('view')
  const [reason, setReason] = useState('')
  const [form, setForm] = useState({
    name: turf.name, area: turf.area, address: turf.address,
    lat: turf.lat?.toString() ?? '', lng: turf.lng?.toString() ?? '',
    commissionRate: String(turf.commissionRate),
  })
  const editable = can.editTurfs(user.role)
  const canMoney = can.moneyActions(user.role)
  const ledger = turfLedger(s, turf.id)
  const invoices = s.invoices.filter(i => i.turfId === turf.id).sort((a, b) => b.period.localeCompare(a.period))
  const dirty =
    form.name !== turf.name || form.area !== turf.area || form.address !== turf.address ||
    form.lat !== (turf.lat?.toString() ?? '') || form.lng !== (turf.lng?.toString() ?? '') ||
    form.commissionRate !== String(turf.commissionRate)

  const save = () => {
    const lat = form.lat === '' ? null : Number(form.lat)
    const lng = form.lng === '' ? null : Number(form.lng)
    const rate = Number(form.commissionRate)
    if (!form.name.trim()) return toast.error('Name is required')
    if ((lat !== null && (Number.isNaN(lat) || lat < -90 || lat > 90)) || (lng !== null && (Number.isNaN(lng) || lng < -180 || lng > 180)))
      return toast.error('Enter valid coordinates')
    if (Number.isNaN(rate) || rate < 0 || rate > 100) return toast.error('Commission must be 0–100%')
    const patch: Partial<Turf> = { name: form.name.trim(), area: form.area.trim(), address: form.address.trim(), lat, lng }
    if (canMoney || editable) patch.commissionRate = rate
    updateTurf(turf.id, patch, user.name)
    toast.success('Changes saved. They are live in the customer app.')
  }

  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 flex-wrap">{turf.name} <StatusBadge status={turf.status} /></DialogTitle>
          <DialogDescription>Submitted {fmtDate(turf.submittedAt)} by {turf.ownerName}</DialogDescription>
        </DialogHeader>

        {mode !== 'view' ? (
          <div className="space-y-3">
            <Label htmlFor="reason">{mode === 'reject' ? 'Why is this application rejected?' : 'Reason for deactivating'}</Label>
            <Textarea id="reason" value={reason} onChange={e => setReason(e.target.value)} placeholder={mode === 'reject' ? 'e.g. Ownership documents not valid' : 'e.g. Subscription overdue'} rows={3} />
            <p className="text-xs text-muted-foreground">
              {mode === 'reject' ? 'The owner sees this reason.' : 'The turf disappears from the customer app immediately. Existing bookings are not cancelled.'}
            </p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setMode('view')}>Back</Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (reason.trim().length < 3) return toast.error('Add a short reason')
                  if (mode === 'reject') rejectTurf(turf.id, user.name, reason.trim())
                  else setTurfActive(turf.id, false, user.name, reason.trim())
                  toast.success(mode === 'reject' ? 'Application rejected' : 'Turf deactivated')
                  onClose()
                }}
              >
                {mode === 'reject' ? 'Reject application' : 'Deactivate turf'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Decision actions */}
            <div className="flex flex-wrap gap-2">
              {turf.status === 'pending' && can.approveTurfs(user.role) && (
                <>
                  <Button onClick={() => { approveTurf(turf.id, user.name); toast.success(`${turf.name} is now live`); onClose() }}>Approve &amp; go live</Button>
                  <Button variant="outline" onClick={() => setMode('reject')}>Reject</Button>
                </>
              )}
              {turf.status === 'approved' && can.toggleTurfs(user.role) && (
                <Button variant="outline" onClick={() => setMode('deactivate')}>Deactivate</Button>
              )}
              {(turf.status === 'inactive' || turf.status === 'rejected') && can.toggleTurfs(user.role) && (
                <Button onClick={() => { setTurfActive(turf.id, true, user.name); toast.success(`${turf.name} is live again`); onClose() }}>
                  {turf.status === 'rejected' ? 'Approve now' : 'Activate'}
                </Button>
              )}
              <a href={`tel:${turf.ownerPhone.replace(/\s/g, '')}`} className="inline-flex"><Button variant="ghost"><Phone className="w-4 h-4" />{turf.ownerPhone}</Button></a>
            </div>
            {turf.statusReason && turf.status !== 'approved' && (
              <p className="text-sm rounded-lg bg-muted px-3 py-2">Reason on record: {turf.statusReason}</p>
            )}

            {/* Facts */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
              {[
                ['Plan', s.plans.find(p => p.key === turf.plan)?.name ?? turf.plan],
                ['Rating', turf.reviews ? <span className="inline-flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />{turf.rating} ({turf.reviews})</span> : 'New'],
                ['Hours', `${turf.openHour}:00–${turf.closeHour}:00`],
                ['Bookings', ledger.bookings],
              ].map(([k, v]) => (
                <div key={String(k)} className="rounded-lg border p-2.5"><p className="text-xs text-muted-foreground">{k}</p><p className="font-semibold capitalize">{v}</p></div>
              ))}
            </div>

            {/* Courts (owner controls pricing) */}
            <div>
              <h3 className="text-sm font-semibold mb-1.5">Courts &amp; pricing <span className="font-normal text-muted-foreground">(managed by the turf owner)</span></h3>
              <div className="rounded-lg border divide-y text-sm">
                {turf.courts.map(c => (
                  <div key={c.id} className="flex items-center justify-between px-3 py-2 gap-3">
                    <span className="min-w-0 truncate">{c.name} · {c.sport}</span>
                    <span className="text-muted-foreground shrink-0">{inr(c.priceOffPeak)} / {inr(c.pricePeak)} peak</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Edit */}
            <div>
              <h3 className="text-sm font-semibold mb-2">Listing &amp; commercial terms</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2"><Label htmlFor="t-name">Turf name</Label><Input id="t-name" value={form.name} disabled={!editable} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                <div><Label htmlFor="t-area">Area</Label><Input id="t-area" value={form.area} disabled={!editable} onChange={e => setForm({ ...form, area: e.target.value })} /></div>
                <div><Label htmlFor="t-comm">Commission %</Label><Input id="t-comm" inputMode="decimal" value={form.commissionRate} disabled={!editable && !canMoney} onChange={e => setForm({ ...form, commissionRate: e.target.value })} /></div>
                <div className="sm:col-span-2"><Label htmlFor="t-addr">Address</Label><Input id="t-addr" value={form.address} disabled={!editable} onChange={e => setForm({ ...form, address: e.target.value })} /></div>
                <div><Label htmlFor="t-lat">Latitude</Label><Input id="t-lat" inputMode="decimal" value={form.lat} disabled={!editable} onChange={e => setForm({ ...form, lat: e.target.value })} placeholder="13.0827" /></div>
                <div><Label htmlFor="t-lng">Longitude</Label><Input id="t-lng" inputMode="decimal" value={form.lng} disabled={!editable} onChange={e => setForm({ ...form, lng: e.target.value })} placeholder="80.2707" /></div>
              </div>
              {turf.lat === null && <p className="text-xs text-amber-600 mt-1.5">No coordinates: this turf won't appear in "near me" results until you add them.</p>}

              <div className="grid sm:grid-cols-2 gap-3 mt-3">
                <div>
                  <Label>Plan</Label>
                  <Select value={turf.plan} disabled={!canMoney && !editable} onValueChange={v => {
                    if (turf.ownerId) { const r = changeOwnerPlan(turf.ownerId, v as PlanKey, user.name); if (!r.ok) return void toast.error(r.error ?? 'Could not change the plan'); toast.success('Plan updated for all of this owner\'s turfs') }
                    else { changeTurfPlan(turf.id, v as PlanKey, user.name); toast.success('Plan updated') }
                  }}>
                    <SelectTrigger aria-label="Plan"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {s.plans.map(p => <SelectItem key={p.key} value={p.key}>{p.name} · {inr(p.monthlyPrice)}/mo · {p.commissionRate}%</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2 justify-end">
                  <label className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                    <span className="flex items-center gap-2">{turf.kycVerified ? <ShieldCheck className="w-4 h-4 text-emerald-500" /> : <ShieldAlert className="w-4 h-4 text-amber-500" />} KYC verified</span>
                    <Switch checked={turf.kycVerified} disabled={!editable} onCheckedChange={v => updateTurf(turf.id, { kycVerified: v }, user.name)} aria-label="KYC verified" />
                  </label>
                  <label className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                    <span>Featured on home</span>
                    <Switch checked={turf.featured} disabled={!editable} onCheckedChange={v => updateTurf(turf.id, { featured: v }, user.name)} aria-label="Featured" />
                  </label>
                </div>
              </div>
              {editable && (
                <div className="flex justify-end mt-3"><Button disabled={!dirty} onClick={save}>Save changes</Button></div>
              )}
            </div>

            {/* Money */}
            <div>
              <h3 className="text-sm font-semibold mb-1.5">Money</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm mb-3">
                {[['Booking value', inr(ledger.gross)], ['Our commission', inr(ledger.commission)], ['Owed to turf', inr(ledger.balance)], ['Settled', inr(ledger.settled)]].map(([k, v]) => (
                  <div key={k} className="rounded-lg border p-2.5"><p className="text-xs text-muted-foreground">{k}</p><p className="font-semibold">{v}</p></div>
                ))}
              </div>
              {invoices.length > 0 && (
                <div className="rounded-lg border divide-y text-sm">
                  {invoices.slice(0, 4).map(i => (
                    <div key={i.id} className="flex items-center justify-between px-3 py-2">
                      <span>{i.period} · {inr(i.amount)}</span>
                      <PayBadge status={invoiceStatus(i)} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
