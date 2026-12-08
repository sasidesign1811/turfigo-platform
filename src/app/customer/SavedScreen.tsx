import React, { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { Bookmark } from 'lucide-react'
import { Button } from '../components/ui/button'
import { usePlatform } from '../platform/store'
import { availableHours, todayStr } from '../platform/utils'
import { turfDistance, useUserLocation } from './theme'
import { useSaved } from './saved'
import { TurfCard } from './TurfCard'

export const SavedScreen: React.FC = () => {
  const s = usePlatform()
  const nav = useNavigate()
  const saved = useSaved()
  const { coords } = useUserLocation()
  const today = todayStr()

  const items = useMemo(() => s.turfs
    .filter(t => t.status === 'approved' && saved.ids.includes(t.id))
    .map(t => {
      const free = availableHours(s, t, today)
      return { t, hours: Array.from(new Set(free.map(f => f.hour))).sort((a, b) => a - b), left: free.length, dist: turfDistance(t, coords) }
    }), [s, saved.ids, today, coords])

  return (
    <div className="px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-6 space-y-4">
      <h1 className="text-xl font-bold">Saved turfs</h1>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center space-y-2">
          <Bookmark className="w-9 h-9 mx-auto text-muted-foreground" />
          <p className="font-medium">Nothing saved yet</p>
          <p className="text-sm text-muted-foreground">Tap the bookmark on a turf to find it quickly next time.</p>
          <Button className="mt-2" onClick={() => nav('/explore')}>Browse turfs</Button>
        </div>
      ) : items.map(({ t, hours, left, dist }) => (
        <TurfCard key={t.id} t={t} hours={hours} left={left} dist={dist} onOpen={h => nav(`/explore/t/${t.slug}?date=${today}${h !== undefined ? `&hour=${h}` : ''}`)} />
      ))}
    </div>
  )
}
