import React, { useMemo } from 'react'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { AlertTriangle, CalendarCheck, CheckCircle2, Building2, IndianRupee, Percent, Wallet, Users, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '../components/ui/button'
import type { MasterUser } from '../platform/types'
import { approveTurf, can, invoiceStatus, platformMetrics, turfPaymentState, usePlatform } from '../platform/store'
import { addDaysStr, inr, todayStr } from '../platform/utils'
import { Kpi, SectionHeader } from './ui'
import type { MasterSection } from '../platform/store'

interface Props {
  user: MasterUser
  go: (section: MasterSection, filter?: string) => void
}

export const OverviewScreen: React.FC<Props> = ({ user, go }) => {
  const s = usePlatform()
  const today = todayStr()
  const m = useMemo(() => platformMetrics(s, today), [s, today])

  const pending = s.turfs.filter(t => t.status === 'pending')
  const overdueAmount = s.invoices.filter(i => invoiceStatus(i, today) === 'overdue').reduce((a, i) => a + i.amount, 0)

  const donut = useMemo(() => {
    const live = s.turfs.filter(t => t.status === 'approved' || t.status === 'inactive')
    const count = { paid: 0, unpaid: 0, overdue: 0, free: 0 }
    live.forEach(t => { count[turfPaymentState(s, t.id, today)]++ })
    return [
      { name: 'Paid', value: count.paid, color: '#10b981' },
      { name: 'Unpaid', value: count.unpaid, color: '#f59e0b' },
      { name: 'Overdue', value: count.overdue, color: '#ef4444' },
      { name: 'Free plan', value: count.free, color: '#64748b' },
    ].filter(d => d.value > 0)
  }, [s, today])

  const daily = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const date = addDaysStr(today, i - 13)
      const count = s.bookings.filter(b => b.source !== 'owner_counter' && b.status !== 'cancelled' && b.date === date).length
      return { date, label: date.slice(8), count }
    })
  }, [s, today])

  const topTurfs = useMemo(() => {
    const map = new Map<string, { gmv: number; n: number }>()
    s.bookings.filter(b => b.source !== 'owner_counter' && b.status !== 'cancelled').forEach(b => {
      const cur = map.get(b.turfId) ?? { gmv: 0, n: 0 }
      map.set(b.turfId, { gmv: cur.gmv + b.amount, n: cur.n + 1 })
    })
    return [...map.entries()]
      .map(([id, v]) => ({ turf: s.turfs.find(t => t.id === id)!, ...v }))
      .filter(x => x.turf)
      .sort((a, b) => b.gmv - a.gmv)
      .slice(0, 5)
  }, [s])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const attention = [
    pending.length > 0 && { icon: Clock, tone: 'text-amber-500', text: `${pending.length} turf${pending.length > 1 ? 's' : ''} waiting for approval`, go: () => go('turfs', 'pending') },
    m.overdueTurfs > 0 && { icon: AlertTriangle, tone: 'text-red-500', text: `${m.overdueTurfs} turf${m.overdueTurfs > 1 ? 's' : ''} overdue · ${inr(overdueAmount)} to collect`, go: () => go('finance', 'overdue') },
    m.owedToTurfs > 0 && { icon: Wallet, tone: 'text-blue-500', text: `${inr(m.owedToTurfs)} to settle with turf owners`, go: () => go('finance', 'payouts') },
  ].filter(Boolean) as { icon: React.ElementType; tone: string; text: string; go: () => void }[]

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`${greeting}, ${user.name.split(' ')[0]}`}
        sub={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      />

      {attention.length > 0 && (
        <div className="rounded-xl border bg-card divide-y">
          <p className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Needs your attention</p>
          {attention.map((a, i) => (
            <button key={i} onClick={a.go} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-accent/50 transition">
              <a.icon className={`w-5 h-5 shrink-0 ${a.tone}`} />
              <span className="text-sm font-medium flex-1">{a.text}</span>
              <span className="text-xs text-primary font-medium">Review →</span>
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi label="Turfs onboarded" value={m.turfs} sub={`${m.live} live · ${m.inactive} inactive`} icon={Building2} onClick={() => go('turfs', 'all')} />
        <Kpi label="Pending approval" value={m.pending} sub="Awaiting your decision" icon={Clock} tone={m.pending ? 'warn' : 'default'} onClick={() => go('turfs', 'pending')} />
        <Kpi label="Subscriptions paid" value={`${m.paidTurfs}`} sub={`${m.unpaidTurfs} unpaid · ${m.overdueTurfs} overdue`} icon={CheckCircle2} tone="good" onClick={() => go('finance')} />
        <Kpi label="Collected this month" value={inr(m.subscriptionCollected)} sub={`${inr(m.subscriptionDue)} outstanding`} icon={IndianRupee} tone="good" onClick={() => go('finance')} />
        <Kpi label="Bookings today" value={m.bookingsToday} sub={`${m.bookingsMonth} this month`} icon={CalendarCheck} onClick={() => go('bookings')} />
        <Kpi label="Booking value (month)" value={inr(m.gmvMonth)} sub="Gross merchandise value" icon={IndianRupee} />
        <Kpi label="Commission (month)" value={inr(m.commissionMonth)} sub={`${inr(m.commissionTotal)} all-time`} icon={Percent} tone="good" />
        <Kpi label="Owed to turf owners" value={inr(m.owedToTurfs)} sub="Online money to settle" icon={Wallet} tone={m.owedToTurfs ? 'warn' : 'default'} onClick={() => go('finance', 'payouts')} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="rounded-xl border bg-card p-4">
          <h2 className="font-semibold text-sm mb-1">Subscription status</h2>
          <p className="text-xs text-muted-foreground mb-2">Live and inactive turfs by payment state</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={donut} dataKey="value" nameKey="name" innerRadius={44} outerRadius={70} paddingAngle={2} stroke="none">
                  {donut.map(d => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
            {donut.map(d => (
              <span key={d.name} className="flex items-center gap-1.5 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                {d.name} <b>{d.value}</b>
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border bg-card p-4 lg:col-span-2">
          <h2 className="font-semibold text-sm mb-1">Bookings · last 14 days</h2>
          <p className="text-xs text-muted-foreground mb-2">Customer app bookings across all turfs</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip cursor={{ fill: 'rgba(100,116,139,.1)' }} formatter={(v: number) => [v, 'Bookings']} labelFormatter={(_l, p) => p?.[0]?.payload?.date} />
                <Bar dataKey="count" fill="#104DE8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-xl border bg-card">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <h2 className="font-semibold text-sm">Awaiting approval</h2>
            <button className="text-xs text-primary font-medium" onClick={() => go('turfs', 'pending')}>See all</button>
          </div>
          {pending.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">Nothing pending. New applications from turf owners appear here.</p>
          ) : (
            <ul className="divide-y">
              {pending.slice(0, 4).map(t => (
                <li key={t.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{t.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{t.area} · {t.ownerName} · {t.sports.join(', ')}</p>
                  </div>
                  {can.approveTurfs(user.role) && (
                    <Button size="sm" onClick={() => { approveTurf(t.id, user.name); toast.success(`${t.name} is now live`) }}>Approve</Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border bg-card">
          <div className="px-4 py-3 border-b">
            <h2 className="font-semibold text-sm">Top turfs by booking value</h2>
          </div>
          {topTurfs.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">No bookings yet.</p>
          ) : (
            <ul className="divide-y">
              {topTurfs.map((x, i) => (
                <li key={x.turf.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{x.turf.name}</p>
                    <p className="text-xs text-muted-foreground">{x.n} bookings</p>
                  </div>
                  <span className="text-sm font-semibold">{inr(x.gmv)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <p className="text-xs text-muted-foreground flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {m.customers} players have booked through the app</p>
    </div>
  )
}
