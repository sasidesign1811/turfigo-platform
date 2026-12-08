import React, { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Download, MessageCircle, Receipt, FilePlus2, Ban } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import type { Invoice, MasterUser } from '../platform/types'
import {
  can, generateInvoices, invoiceStatus, markInvoicePaid, markInvoiceUnpaid, platformMetrics, settlePayout, suspendOverdueTurfs, usePlatform,
} from '../platform/store'
import { csv, downloadText, inr, monthOf, todayStr, turfLedger } from '../platform/utils'
import { ChipTabs, Empty, Kpi, PayBadge, SectionHeader, fmtDate } from './ui'

interface Props { user: MasterUser; initialFilter?: string }

export const FinanceScreen: React.FC<Props> = ({ user, initialFilter }) => {
  const s = usePlatform()
  const [tab, setTab] = useState<'subs' | 'payouts'>(initialFilter === 'payouts' ? 'payouts' : 'subs')
  useEffect(() => { if (initialFilter === 'payouts') setTab('payouts'); else if (initialFilter) setTab('subs') }, [initialFilter])
  const allowed = can.moneyActions(user.role)

  return (
    <div>
      <SectionHeader title="Finance" sub="Who has paid, who hasn't, and what you owe turf owners" />
      <div className="inline-flex rounded-lg border p-1 bg-card mb-4">
        {([['subs', 'Subscriptions'], ['payouts', 'Payouts & commission']] as const).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${tab === id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>{label}</button>
        ))}
      </div>
      {!allowed && <p className="text-sm rounded-lg bg-muted px-3 py-2 mb-4">Your role can view finance but not record payments.</p>}
      {tab === 'subs' ? <Subscriptions user={user} allowed={allowed} initialFilter={initialFilter} /> : <Payouts user={user} allowed={allowed} />}
    </div>
  )
}

const Subscriptions: React.FC<{ user: MasterUser; allowed: boolean; initialFilter?: string }> = ({ user, allowed, initialFilter }) => {
  const s = usePlatform()
  const today = todayStr()
  const current = monthOf(today)
  const periods = useMemo(() => Array.from(new Set([current, ...s.invoices.map(i => i.period)])).sort().reverse(), [s.invoices, current])
  const [period, setPeriod] = useState(current)
  const [filter, setFilter] = useState(initialFilter === 'overdue' ? 'overdue' : 'all')
  useEffect(() => { if (initialFilter === 'overdue') setFilter('overdue') }, [initialFilter])
  const [payFor, setPayFor] = useState<Invoice | null>(null)
  const [method, setMethod] = useState('UPI')
  const [ref, setRef] = useState('')

  const rows = useMemo(() => {
    const scope = filter === 'overdue' ? s.invoices : s.invoices.filter(i => i.period === period)
    return scope
      .map(i => ({ inv: i, st: invoiceStatus(i, today), turf: s.turfs.find(t => t.id === i.turfId)! }))
      .filter(r => r.turf && (filter === 'all' || r.st === filter))
      .sort((a, b) => a.inv.dueDate.localeCompare(b.inv.dueDate))
  }, [s, period, filter, today])

  const inPeriod = s.invoices.filter(i => i.period === period)
  const sum = (xs: Invoice[]) => xs.reduce((a, i) => a + i.amount, 0)
  const collected = sum(inPeriod.filter(i => i.status === 'paid'))
  const outstanding = sum(inPeriod.filter(i => i.status !== 'paid'))
  const counts = {
    all: inPeriod.length,
    paid: inPeriod.filter(i => invoiceStatus(i, today) === 'paid').length,
    unpaid: inPeriod.filter(i => invoiceStatus(i, today) === 'unpaid').length,
    overdue: s.invoices.filter(i => invoiceStatus(i, today) === 'overdue').length,
  }

  const remind = (turfName: string, phone: string, inv: Invoice) => {
    const msg = `Hi, this is Turfigo. Your ${inv.period} subscription of ₹${inv.amount} for ${turfName} is pending (due ${fmtDate(inv.dueDate)}). Please pay to keep your turf live on the app. Thank you!`
    window.open(`https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener')
  }

  const exportCsv = () => {
    downloadText(`turfigo-subscriptions-${period}.csv`, csv([
      ['Turf', 'Owner', 'Period', 'Plan', 'Amount', 'Due', 'Status', 'Paid on', 'Method', 'Reference'],
      ...rows.map(r => [r.turf.name, r.turf.ownerName, r.inv.period, r.inv.plan, r.inv.amount, r.inv.dueDate, r.st, r.inv.paidAt?.slice(0, 10) ?? '', r.inv.method ?? '', r.inv.reference ?? '']),
    ]))
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi label={`Invoiced · ${period}`} value={inr(sum(inPeriod))} sub={`${inPeriod.length} invoices`} icon={Receipt} />
        <Kpi label="Collected" value={inr(collected)} sub={`${counts.paid} paid`} tone="good" />
        <Kpi label="Outstanding" value={inr(outstanding)} sub={`${counts.unpaid} unpaid`} tone={outstanding ? 'warn' : 'default'} />
        <Kpi label="Overdue (all months)" value={counts.overdue} sub="Invoices past due date" tone={counts.overdue ? 'bad' : 'default'} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-40" aria-label="Billing period"><SelectValue /></SelectTrigger>
          <SelectContent>{periods.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
        </Select>
        <ChipTabs
          value={filter}
          onChange={setFilter}
          items={[{ id: 'all', label: 'All' }, { id: 'paid', label: 'Paid' }, { id: 'unpaid', label: 'Unpaid' }, { id: 'overdue', label: 'Overdue', count: counts.overdue }]}
        />
        <div className="ml-auto flex flex-wrap gap-2">
          {allowed && (
            <Button variant="outline" size="sm" onClick={() => { const n = generateInvoices(period, user.name); toast[n ? 'success' : 'info'](n ? `${n} invoices generated for ${period}` : `All ${period} invoices already exist`) }}>
              <FilePlus2 className="w-4 h-4" />Generate {period}
            </Button>
          )}
          {allowed && (
            <Button variant="outline" size="sm" onClick={() => {
              const hit = suspendOverdueTurfs(7, user.name)
              hit.length ? toast.success(`Deactivated ${hit.length} turf${hit.length > 1 ? 's' : ''}: ${hit.join(', ')}`) : toast.info('No live turf is overdue by more than 7 days')
            }}>
              <Ban className="w-4 h-4" />Deactivate overdue &gt; 7 days
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={exportCsv}><Download className="w-4 h-4" />CSV</Button>
        </div>
      </div>

      {rows.length === 0 ? <Empty title="No invoices here" hint="Generate this month's invoices to start billing." /> : (
        <ul className="space-y-2">
          {rows.map(({ inv, st, turf }) => (
            <li key={inv.id} className="rounded-xl border bg-card p-4 flex flex-wrap items-center gap-x-4 gap-y-2" data-testid={`invoice-${turf.slug}-${inv.period}`}>
              <div className="min-w-0 flex-1 basis-52">
                <p className="font-semibold truncate">{turf.name}</p>
                <p className="text-xs text-muted-foreground">{inv.period} · {inv.plan} plan · due {fmtDate(inv.dueDate)}{inv.paidAt && ` · paid ${fmtDate(inv.paidAt)} via ${inv.method}`}</p>
              </div>
              <span className="font-semibold">{inr(inv.amount)}</span>
              <PayBadge status={st} />
              <div className="flex gap-2">
                {st !== 'paid' && <Button size="sm" variant="ghost" onClick={() => remind(turf.name, turf.ownerPhone, inv)} aria-label="Send WhatsApp reminder"><MessageCircle className="w-4 h-4" /></Button>}
                {allowed && st !== 'paid' && <Button size="sm" onClick={() => { setPayFor(inv); setRef(''); setMethod('UPI') }}>Mark paid</Button>}
                {allowed && st === 'paid' && <Button size="sm" variant="ghost" onClick={() => { markInvoiceUnpaid(inv.id, user.name); toast.info('Payment reverted') }}>Undo</Button>}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!payFor} onOpenChange={o => !o && setPayFor(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record subscription payment</DialogTitle>
            <DialogDescription>{payFor && `${s.turfs.find(t => t.id === payFor.turfId)?.name} · ${payFor.period} · ${inr(payFor.amount)}`}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Method</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger aria-label="Payment method"><SelectValue /></SelectTrigger>
                <SelectContent>{['UPI', 'Bank transfer', 'Cash', 'Cheque', 'Razorpay'].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label htmlFor="pay-ref">Reference / UTR</Label><Input id="pay-ref" value={ref} onChange={e => setRef(e.target.value)} placeholder="Transaction reference" /></div>
            <Button className="w-full" onClick={() => {
              if (!ref.trim()) return toast.error('Add a reference so the payment can be traced')
              markInvoicePaid(payFor!.id, method, ref.trim(), user.name)
              toast.success('Payment recorded')
              setPayFor(null)
            }}>Confirm payment</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

const Payouts: React.FC<{ user: MasterUser; allowed: boolean }> = ({ user, allowed }) => {
  const s = usePlatform()
  const m = platformMetrics(s)
  const [settle, setSettle] = useState<{ id: string; name: string; amount: number } | null>(null)
  const [ref, setRef] = useState('')

  const rows = s.turfs
    .filter(t => t.status === 'approved' || t.status === 'inactive')
    .map(t => ({ t, l: turfLedger(s, t.id) }))
    .filter(r => r.l.bookings > 0 || r.l.settled > 0)
    .sort((a, b) => b.l.balance - a.l.balance)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi label="Commission this month" value={inr(m.commissionMonth)} tone="good" />
        <Kpi label="Commission all-time" value={inr(m.commissionTotal)} tone="good" />
        <Kpi label="Owed to turfs" value={inr(m.owedToTurfs)} tone={m.owedToTurfs ? 'warn' : 'default'} sub="Collected online, not yet settled" />
        <Kpi label="Settled so far" value={inr(s.payouts.reduce((a, p) => a + p.amount, 0))} />
      </div>
      <p className="text-xs text-muted-foreground">Customers pay online to Turfigo. Owed = online money collected − Turfigo commission − payouts already made. Pay-at-venue balances never touch us.</p>

      {rows.length === 0 ? <Empty title="No bookings yet" /> : (
        <ul className="space-y-2">
          {rows.map(({ t, l }) => (
            <li key={t.id} className="rounded-xl border bg-card p-4 flex flex-wrap items-center gap-x-5 gap-y-2" data-testid={`payout-${t.slug}`}>
              <div className="min-w-0 flex-1 basis-52">
                <p className="font-semibold truncate">{t.name}</p>
                <p className="text-xs text-muted-foreground">{l.bookings} bookings · {t.commissionRate}% commission</p>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm text-right">
                <div><p className="text-xs text-muted-foreground">Online</p><p className="font-medium">{inr(l.online)}</p></div>
                <div><p className="text-xs text-muted-foreground">Commission</p><p className="font-medium">{inr(l.commission)}</p></div>
                <div><p className="text-xs text-muted-foreground">To settle</p><p className="font-semibold">{inr(l.balance)}</p></div>
              </div>
              {allowed && <Button size="sm" disabled={l.balance <= 0} onClick={() => { setSettle({ id: t.id, name: t.name, amount: l.balance }); setRef('') }}>Settle</Button>}
            </li>
          ))}
        </ul>
      )}

      {s.payouts.length > 0 && (
        <div className="rounded-xl border bg-card">
          <p className="px-4 py-3 border-b font-semibold text-sm">Payout history</p>
          <ul className="divide-y text-sm">
            {s.payouts.slice(0, 8).map(p => (
              <li key={p.id} className="flex items-center justify-between px-4 py-2.5 gap-3">
                <span className="truncate">{s.turfs.find(t => t.id === p.turfId)?.name} <span className="text-muted-foreground">· {p.reference}</span></span>
                <span className="shrink-0"><b>{inr(p.amount)}</b> <span className="text-muted-foreground text-xs">{fmtDate(p.paidAt)}</span></span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Dialog open={!!settle} onOpenChange={o => !o && setSettle(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Settle payout</DialogTitle>
            <DialogDescription>{settle && `${settle.name} · ${inr(settle.amount)}`}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Transfer the amount to the owner's bank account first, then record the UTR here.</p>
            <div><Label htmlFor="po-ref">Bank reference / UTR</Label><Input id="po-ref" value={ref} onChange={e => setRef(e.target.value)} /></div>
            <Button className="w-full" onClick={() => {
              if (!ref.trim()) return toast.error('Add the bank reference')
              settlePayout(settle!.id, settle!.amount, ref.trim(), user.name)
              toast.success('Payout recorded')
              setSettle(null)
            }}>Record payout of {settle && inr(settle.amount)}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
