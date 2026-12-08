import React, { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Download, Search } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import type { MasterUser } from '../platform/types'
import { cancelBooking, usePlatform } from '../platform/store'
import { csv, downloadText, hourLabel, inr, todayStr } from '../platform/utils'
import { ChipTabs, Empty, Kpi, SectionHeader } from './ui'

export const BookingsScreen: React.FC<{ user: MasterUser }> = ({ user }) => {
  const s = usePlatform()
  const today = todayStr()
  const [tab, setTab] = useState('upcoming')
  const [q, setQ] = useState('')
  const canCancel = user.role === 'owner' || user.role === 'support'

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return s.bookings
      .filter(b => b.source !== 'owner_counter')
      .filter(b => (tab === 'upcoming' ? b.status === 'confirmed' && b.date >= today : tab === 'past' ? b.status === 'completed' || (b.status === 'confirmed' && b.date < today) : tab === 'cancelled' ? b.status === 'cancelled' : true))
      .map(b => ({ b, turf: s.turfs.find(t => t.id === b.turfId) }))
      .filter(r => !needle || `${r.b.code} ${r.b.customerName} ${r.b.customerPhone} ${r.turf?.name ?? ''}`.toLowerCase().includes(needle))
      .sort((a, c) => (tab === 'upcoming' ? a.b.date.localeCompare(c.b.date) : c.b.date.localeCompare(a.b.date)))
      .slice(0, 150)
  }, [s, tab, q, today])

  const live = s.bookings.filter(b => b.source !== 'owner_counter' && b.status !== 'cancelled')
  const exportCsv = () => downloadText('turfigo-bookings.csv', csv([
    ['Code', 'Turf', 'Court', 'Date', 'Hours', 'Customer', 'Phone', 'Amount', 'Paid online', 'Pay at venue', 'Commission', 'Status'],
    ...rows.map(({ b, turf }) => [b.code, turf?.name ?? '', b.courtName, b.date, b.hours.map(hourLabel).join(' + '), b.customerName, b.customerPhone, b.amount, b.onlinePaid, b.payAtVenue, b.commission, b.status]),
  ]))

  return (
    <div>
      <SectionHeader title="Bookings" sub="Every booking made through the customer app" actions={<Button variant="outline" size="sm" onClick={exportCsv}><Download className="w-4 h-4" />CSV</Button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Kpi label="Total bookings" value={live.length} />
        <Kpi label="Booking value" value={inr(live.reduce((a, b) => a + b.amount, 0))} />
        <Kpi label="Collected online" value={inr(live.reduce((a, b) => a + b.onlinePaid, 0))} tone="good" />
        <Kpi label="Commission" value={inr(live.reduce((a, b) => a + b.commission, 0))} tone="good" />
      </div>
      <div className="space-y-3 mb-4">
        <ChipTabs value={tab} onChange={setTab} items={[{ id: 'upcoming', label: 'Upcoming' }, { id: 'past', label: 'Past' }, { id: 'cancelled', label: 'Cancelled' }, { id: 'all', label: 'All' }]} />
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={e => setQ(e.target.value)} className="pl-9" placeholder="Search code, player, phone or turf…" aria-label="Search bookings" />
        </div>
      </div>
      {rows.length === 0 ? <Empty title="No bookings" /> : (
        <ul className="space-y-2">
          {rows.map(({ b, turf }) => (
            <li key={b.id} className="rounded-xl border bg-card p-4 flex flex-wrap items-center gap-x-4 gap-y-2" data-testid={`booking-${b.code}`}>
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-semibold truncate">{turf?.name ?? 'Unknown turf'} <span className="text-muted-foreground font-normal">· {b.courtName}</span></p>
                <p className="text-xs text-muted-foreground">{b.date} · {b.hours.map(hourLabel).join(', ')} · {b.customerName} ({b.customerPhone})</p>
                <p className="text-xs text-muted-foreground mt-0.5">{b.code}{b.status === 'cancelled' && b.refundAmount !== undefined ? ` · refund ${inr(b.refundAmount)}` : ''}</p>
              </div>
              <div className="text-right text-sm">
                <p className="font-semibold">{inr(b.amount)}</p>
                <p className="text-xs text-muted-foreground">{inr(b.onlinePaid)} online</p>
              </div>
              <span className={`text-xs rounded-full border px-2.5 py-0.5 capitalize ${b.status === 'cancelled' ? 'text-red-500 border-red-500/30' : 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30'}`}>{b.status}</span>
              {canCancel && b.status === 'confirmed' && b.date >= today && (
                <Button size="sm" variant="outline" onClick={() => { const r = cancelBooking(b.id, user.name, { fullRefund: true }); toast.success(`Cancelled · refund ${inr(r?.refund ?? 0)} to be returned`) }}>Cancel</Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
