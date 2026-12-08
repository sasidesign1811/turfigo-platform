import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { LocateFixed, MapPin, Search, X } from 'lucide-react'
import { Input } from '../components/ui/input'
import { cn } from '../components/ui/utils'
import type { Turf } from '../platform/types'
import { usePlatform } from '../platform/store'
import { addDaysStr, availableHours, todayStr } from '../platform/utils'
import { sportEmoji, turfDistance, useUserLocation } from './theme'
import { BrandMark } from './BrandMark'
import { TurfCard } from './TurfCard'

const dayLabel = (d: string, i: number) => {
  const dt = new Date(d + 'T00:00:00')
  return { top: i === 0 ? 'Today' : i === 1 ? 'Tmrw' : dt.toLocaleDateString('en-IN', { weekday: 'short' }), num: dt.getDate() }
}

export const HomeScreen: React.FC = () => {
  const s = usePlatform()
  const nav = useNavigate()
  const { coords, status, request, clear } = useUserLocation()
  const today = todayStr()
  const [date, setDate] = useState(today)
  const [sport, setSport] = useState('All')
  const [q, setQ] = useState('')

  const live = useMemo(() => s.turfs.filter(t => t.status === 'approved'), [s.turfs])
  const sports = useMemo(() => ['All', ...Array.from(new Set(live.flatMap(t => t.sports))).sort()], [live])
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDaysStr(today, i)), [today])

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return live
      .filter(t => sport === 'All' || t.sports.includes(sport))
      .filter(t => !needle || `${t.name} ${t.area} ${t.sports.join(' ')}`.toLowerCase().includes(needle))
      .map(t => {
        const free = availableHours(s, t, date).filter(a => sport === 'All' || t.courts.find(c => c.name === a.courtName)?.sport === sport)
        const hours = Array.from(new Set(free.map(f => f.hour))).sort((a, b) => a - b)
        return { t, hours, left: free.length, dist: turfDistance(t, coords) }
      })
      .sort((a, b) => (a.dist ?? 1e9) - (b.dist ?? 1e9) || Number(b.t.featured) - Number(a.t.featured) || b.t.rating - a.t.rating)
  }, [live, s, date, sport, q, coords])

  const open = (t: Turf, hour?: number) => nav(`/explore/t/${t.slug}?date=${date}${hour !== undefined ? `&hour=${hour}` : ''}`)

  return (
    <div className="pb-4">
      {/* Header */}
      <div className="px-5 lg:px-8 pt-[max(1rem,env(safe-area-inset-top))] lg:pt-8 pb-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark size={40} className="lg:hidden" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />Chennai</p>
              <h1 className="text-[17px] font-bold leading-tight truncate">{coords ? 'Turfs near you' : 'Play near you'}</h1>
            </div>
          </div>
          {coords ? (
            <button onClick={clear} className="shrink-0 flex items-center gap-1.5 rounded-full border bg-card px-3.5 min-h-11 text-xs font-medium" aria-label="Clear location">
              <LocateFixed className="w-3.5 h-3.5 text-primary" />Near you<X className="w-3 h-3 text-muted-foreground" />
            </button>
          ) : (
            <button onClick={request} className="shrink-0 flex items-center gap-1.5 rounded-full border bg-card px-3.5 min-h-11 text-xs font-medium" data-testid="use-location">
              <MapPin className="w-3.5 h-3.5 text-primary" />{status === 'asking' ? 'Locating…' : 'Use my location'}
            </button>
          )}
        </div>
        {status === 'denied' && <p className="text-xs text-amber-700 mt-2">Location is blocked. Turn it on in your browser settings to sort by distance.</p>}
        <div className="relative mt-3 lg:max-w-xl">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search turf, area or sport" className="pl-10 h-12 rounded-xl bg-input-background border-transparent" aria-label="Search turfs" />
        </div>
      </div>

      {/* Date strip */}
      <div className="flex gap-2 overflow-x-auto scrollbar-none px-5 lg:px-8 pb-1" role="tablist" aria-label="Choose a date">
        {days.map((d, i) => {
          const l = dayLabel(d, i)
          const active = d === date
          return (
            <button key={d} role="tab" aria-selected={active} onClick={() => setDate(d)} className={cn('shrink-0 w-14 rounded-xl border py-2 text-center transition', active ? 'bg-primary text-primary-foreground border-primary' : 'bg-card')}>
              <span className="block text-[11px] opacity-85">{l.top}</span>
              <span className="block text-lg font-bold leading-tight">{l.num}</span>
            </button>
          )
        })}
      </div>

      {/* Sport chips */}
      <div className="flex gap-2 overflow-x-auto scrollbar-none px-5 lg:px-8 py-3">
        {sports.map(sp => (
          <button key={sp} onClick={() => setSport(sp)} aria-pressed={sport === sp} className={cn('shrink-0 rounded-full border px-4 min-h-10 text-sm font-medium', sport === sp ? 'bg-foreground text-background border-foreground' : 'bg-card')}>
            {sp !== 'All' && <span className="mr-1">{sportEmoji(sp)}</span>}{sp}
          </button>
        ))}
      </div>

      <div className="px-5 lg:px-8">
        <h2 className="text-sm font-semibold text-muted-foreground">{items.length} turf{items.length === 1 ? '' : 's'}{coords ? ' · nearest first' : ''}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 items-start">
        {items.length === 0 && (
          <div className="rounded-2xl border border-dashed p-8 text-center col-span-full">
            <p className="font-medium">No turfs found</p>
            <p className="text-sm text-muted-foreground mt-1">Try another sport or clear the search.</p>
          </div>
        )}
        {items.map(({ t, hours, left, dist }) => (
          <TurfCard key={t.id} t={t} hours={hours} left={left} dist={dist} onOpen={h => open(t, h)} />
        ))}
        </div>
      </div>
    </div>
  )
}
