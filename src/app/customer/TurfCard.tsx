import React from 'react'
import { Bookmark, Clock, MapPin, Star } from 'lucide-react'
import { cn } from '../components/ui/utils'
import type { Turf } from '../platform/types'
import { formatDistance, hourLabel, inr, lowestPrice } from '../platform/utils'
import { COVER, sportEmoji, turfEmoji } from './theme'
import { useSaved } from './saved'

interface Props {
  t: Turf
  hours: number[]
  left: number
  dist: number | null
  onOpen: (hour?: number) => void
}

export const TurfCard: React.FC<Props> = ({ t, hours, left, dist, onOpen }) => {
  const saved = useSaved()
  const isSaved = saved.has(t.id)
  return (
    <article className="rounded-2xl border bg-card overflow-hidden shadow-[0_1px_2px_rgba(45,57,78,0.06)]" data-testid={`turf-card-${t.slug}`}>
      <div className="relative">
        <button onClick={() => onOpen()} className="block w-full text-left" aria-label={`Open ${t.name}`}>
          <div className={cn('relative h-36 bg-gradient-to-br flex items-center justify-center', COVER[t.coverTheme])}>
            <span className="text-6xl drop-shadow-lg select-none" aria-hidden>{turfEmoji(t)}</span>
            {t.featured && <span className="absolute top-3 left-3 rounded-full bg-black/45 backdrop-blur px-2.5 py-1 text-[11px] font-semibold text-white">★ Featured</span>}
          </div>
        </button>
        <button
          onClick={() => saved.toggle(t.id)}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${t.name} from saved` : `Save ${t.name}`}
          className="absolute top-2 right-2 w-11 h-11 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow"
        >
          <Bookmark className={cn('w-5 h-5', isSaved ? 'fill-primary text-primary' : 'text-[#2d394e]')} />
        </button>
      </div>
      <button onClick={() => onOpen()} className="block w-full text-left p-4 pb-2" aria-label={`Details for ${t.name}`}>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-bold leading-snug">{t.name}</h3>
          <div className="text-right shrink-0">
            <p className="text-[11px] text-muted-foreground leading-none">Starting from</p>
            <p className="font-bold text-[17px] leading-tight">{inr(lowestPrice(t))}<span className="text-xs font-medium text-muted-foreground">/hr</span></p>
          </div>
        </div>
        {t.reviews > 0 && (
          <p className="flex items-center gap-1 text-sm mt-0.5"><Star className="w-4 h-4 fill-amber-400 text-amber-400" /><b>{t.rating}</b><span className="text-muted-foreground">({t.reviews})</span></p>
        )}
        <p className="text-sm text-muted-foreground mt-1 flex items-center gap-x-3 gap-y-0.5 flex-wrap">
          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{t.area}{dist !== null && <b className="text-foreground font-semibold"> · {formatDistance(dist)}</b>}</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{hourLabel(t.openHour)} – {hourLabel(t.closeHour)}</span>
        </p>
        <p className="text-xs text-muted-foreground mt-1">{t.sports.map(sp => `${sportEmoji(sp)} ${sp}`).join('  ·  ')}</p>
      </button>
      <div className="px-4 pb-4">
        {hours.length === 0 ? (
          <p className="text-sm text-muted-foreground rounded-lg bg-muted px-3 py-2">Fully booked for this day</p>
        ) : (
          <>
            <p className="text-xs text-muted-foreground mb-1.5">{left} slot{left === 1 ? '' : 's'} open · tap a time to book</p>
            <div className="flex gap-2 overflow-x-auto scrollbar-none">
              {hours.slice(0, 8).map(h => (
                <button key={h} onClick={() => onOpen(h)} className="shrink-0 rounded-lg border border-primary/40 text-primary px-3 py-2 text-xs font-semibold hover:bg-primary/10 min-h-9">
                  {hourLabel(h)}
                </button>
              ))}
              {hours.length > 8 && <button onClick={() => onOpen()} className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-primary">+{hours.length - 8} more</button>}
            </div>
          </>
        )}
      </div>
    </article>
  )
}
