import React from 'react'
import { CalendarPlus, MessageCircle, Navigation } from 'lucide-react'
import { Button } from '../components/ui/button'
import type { PlatformBooking, Turf } from '../platform/types'
import { downloadText, hourLabel, inr } from '../platform/utils'
import { COVER, sportEmoji } from './theme'
import { cn } from '../components/ui/utils'

const pad = (n: number) => String(n).padStart(2, '0')
const icsStamp = (date: string, hour: number) => `${date.replace(/-/g, '')}T${pad(hour)}0000`

export function addToCalendar(b: PlatformBooking, t: Turf) {
  const start = Math.min(...b.hours)
  const end = Math.max(...b.hours) + 1
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Turfigo//EN', 'BEGIN:VEVENT',
    `UID:${b.code}@turfigo`, `DTSTAMP:${icsStamp(b.date, 0)}`,
    `DTSTART;TZID=Asia/Kolkata:${icsStamp(b.date, start)}`, `DTEND;TZID=Asia/Kolkata:${icsStamp(b.date, end)}`,
    `SUMMARY:${b.sport} at ${t.name}`, `LOCATION:${t.address}`, `DESCRIPTION:Booking ${b.code} · ${b.courtName}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  downloadText(`${b.code}.ics`, ics, 'text/calendar')
}

export const mapsUrl = (t: Turf) =>
  t.lat !== null && t.lng !== null
    ? `https://www.google.com/maps/dir/?api=1&destination=${t.lat},${t.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${t.name} ${t.address}`)}`

export const BookingTicket: React.FC<{ booking: PlatformBooking; turf: Turf; showActions?: boolean }> = ({ booking: b, turf: t, showActions = true }) => {
  const share = `https://wa.me/?text=${encodeURIComponent(`Game on! ⚽ ${b.sport} at ${t.name}\n${b.date} · ${b.hours.map(hourLabel).join(', ')}\nCourt: ${b.courtName}\nBooking ${b.code}\n${mapsUrl(t)}`)}`
  return (
    <div className="rounded-2xl border bg-card overflow-hidden" data-testid="ticket">
      <div className={cn('bg-gradient-to-br p-5 text-white', COVER[t.coverTheme])}>
        <p className="text-xs opacity-90">Booking confirmed</p>
        <p className="text-xl font-bold mt-0.5">{sportEmoji(b.sport)} {t.name}</p>
        <p className="text-sm opacity-90">{t.area}</p>
      </div>
      <div className="p-5 space-y-3 border-b border-dashed">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><p className="text-xs text-muted-foreground">Date</p><p className="font-semibold">{new Date(b.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</p></div>
          <div><p className="text-xs text-muted-foreground">Court</p><p className="font-semibold">{b.courtName}</p></div>
          <div className="col-span-2"><p className="text-xs text-muted-foreground">Time</p><p className="font-semibold">{b.hours.map(h => `${hourLabel(h)} – ${hourLabel(h + 1)}`).join(', ')}</p></div>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-muted px-4 py-3">
          <div><p className="text-xs text-muted-foreground">Booking code</p><p className="text-lg font-bold tracking-wider" data-testid="booking-code">{b.code}</p></div>
          <div className="text-right text-sm">
            <p><span className="text-muted-foreground">Paid</span> <b>{inr(b.onlinePaid)}</b></p>
            {b.payAtVenue > 0 && <p><span className="text-muted-foreground">Pay at turf</span> <b>{inr(b.payAtVenue)}</b></p>}
          </div>
        </div>
      </div>
      {showActions && (
        <div className="p-3 grid grid-cols-3 gap-2">
          <Button variant="ghost" className="flex-col h-auto py-3 gap-1 text-xs" onClick={() => addToCalendar(b, t)}><CalendarPlus className="w-5 h-5" />Calendar</Button>
          <a href={mapsUrl(t)} target="_blank" rel="noopener noreferrer" className="contents"><Button variant="ghost" className="flex-col h-auto py-3 gap-1 text-xs"><Navigation className="w-5 h-5" />Directions</Button></a>
          <a href={share} target="_blank" rel="noopener noreferrer" className="contents"><Button variant="ghost" className="flex-col h-auto py-3 gap-1 text-xs"><MessageCircle className="w-5 h-5" />Share</Button></a>
        </div>
      )}
    </div>
  )
}
