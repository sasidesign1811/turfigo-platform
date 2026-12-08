import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, Bookmark, Check, ChevronDown, Clock, Loader2, MapPin, Navigation, Share2, ShieldCheck, Star } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '../components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '../components/ui/sheet'
import { cn } from '../components/ui/utils'
import { haptic } from '../lib/native'
import type { PlatformBooking } from '../platform/types'
import { createCustomerBooking, customerSession, usePlatform } from '../platform/store'
import { addDaysStr, busyHours, formatDistance, hourLabel, inr, isHourPast, slotPrice, todayStr, turfHours } from '../platform/utils'
import { AuthSheet } from './AuthSheet'
import { BookingTicket, mapsUrl } from './Ticket'
import { COVER, sportEmoji, turfDistance, turfEmoji, useUserLocation } from './theme'
import { useSaved } from './saved'

const AMENITY_ICON: Record<string, string> = { floodlights: '💡', parking: '🅿️', washroom: '🚻', washrooms: '🚻', 'changing room': '🚿', 'drinking water': '💧', cafe: '☕', cafeteria: '☕', 'first aid': '⛑️', 'first-aid': '⛑️', equipment: '🎽', 'equipment rental': '🎽', seating: '🪑', wifi: '📶', cctv: '📹' }
const amenityIcon = (a: string) => AMENITY_ICON[a.toLowerCase()] ?? '✔️'

const MAX_HOURS = 4
const period = (h: number) => (h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening')

export const TurfScreen: React.FC = () => {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const s = usePlatform()
  const { coords } = useUserLocation()
  const saved = useSaved()
  const turf = s.turfs.find(t => t.slug === slug)
  const today = todayStr()

  const [date, setDate] = useState(params.get('date') && params.get('date')! >= today ? params.get('date')! : today)
  const [courtName, setCourtName] = useState(turf?.courts[0]?.name ?? '')
  const [picked, setPicked] = useState<number[]>(() => (params.get('hour') ? [Number(params.get('hour'))] : []))
  const [authOpen, setAuthOpen] = useState(false)
  const [checkout, setCheckout] = useState(false)
  const [done, setDone] = useState<PlatformBooking | null>(null)

  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => addDaysStr(today, i)), [today])
  const court = turf?.courts.find(c => c.name === courtName) ?? turf?.courts[0]

  // If a time was passed in the link, jump to a court where that hour is free
  useEffect(() => {
    if (!turf) return
    const h = params.get('hour')
    if (h) {
      const free = turf.courts.find(c => !busyHours(s, turf.id, c.name, date).has(Number(h)))
      if (free) setCourtName(free.name)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turf?.id])

  // Drop picks that became unavailable (e.g. another player booked them while this screen was open)
  useEffect(() => {
    if (!turf || !court) return
    const busy = busyHours(s, turf.id, court.name, date)
    setPicked(p => {
      const next = p.filter(h => !busy.has(h) && !isHourPast(date, h))
      return next.length === p.length ? p : next
    })
  }, [s, turf, court, date])

  if (!turf || turf.status !== 'approved' || !court) {
    return (
      <div className="p-8 text-center space-y-3 pt-24">
        <p className="text-5xl">🏟️</p>
        <h1 className="text-lg font-semibold">This turf isn’t available right now</h1>
        <p className="text-sm text-muted-foreground">It may be paused or no longer listed.</p>
        <Button onClick={() => nav('/explore')}>Browse turfs</Button>
      </div>
    )
  }

  const busy = busyHours(s, turf.id, court.name, date)
  const hours = turfHours(turf)
  const total = picked.reduce((a, h) => a + slotPrice(court, h), 0)
  const advance = Math.min(total, turf.advancePerSlot * picked.length)
  const dist = turfDistance(turf, coords)

  const shareTurf = () => {
    const url = `${location.origin}/explore/t/${turf.slug}`
    const text = `Book ${turf.name} on Turfigo`
    if (navigator.share) navigator.share({ title: turf.name, text, url }).catch(() => { /* cancelled */ })
    else window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, '_blank', 'noopener')
  }

  const toggle = (h: number) => {
    haptic()
    setPicked(p => {
      if (p.includes(h)) return p.filter(x => x !== h)
      if (p.length >= MAX_HOURS) { toast.info(`You can book up to ${MAX_HOURS} hours at a time`); return p }
      return [...p, h].sort((a, b) => a - b)
    })
  }

  const proceed = () => {
    if (!picked.length) return
    if (!customerSession()) setAuthOpen(true)
    else setCheckout(true)
  }

  if (done) {
    const inviteUrl = `https://wa.me/?text=${encodeURIComponent(`Game on! ${sportEmoji(done.sport)} ${done.sport} at ${turf.name}\n${new Date(done.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} · ${done.hours.map(hourLabel).join(', ')}\nCourt: ${done.courtName}\n${mapsUrl(turf)}\nBe on time!`)}`
    return (
      <div className="px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-8 space-y-4 max-w-md mx-auto">
        <div className="text-center py-4">
          <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-3 ring-8 ring-primary/15"><Check className="w-9 h-9" /></div>
          <h1 className="text-xl font-bold">Payment successful!</h1>
          <p className="text-sm text-muted-foreground">Your slot is booked. Show this code at the turf.</p>
        </div>
        <BookingTicket booking={done} turf={turf} />
        <a href={inviteUrl} target="_blank" rel="noopener noreferrer" className="block"><Button className="w-full h-12 rounded-xl text-base">Share invite with your team</Button></a>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="h-12 rounded-xl" onClick={() => nav('/explore/bookings')}>My bookings</Button>
          <Button variant="outline" className="h-12 rounded-xl" onClick={() => nav('/explore')}>Book another</Button>
        </div>
      </div>
    )
  }

  const groups = (['Morning', 'Afternoon', 'Evening'] as const).map(p => ({ p, hs: hours.filter(h => period(h) === p) })).filter(g => g.hs.length)

  return (
    <div className="pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
      <div className={cn('relative h-52 lg:h-72 bg-gradient-to-br flex items-center justify-center', COVER[turf.coverTheme])}>
        <button onClick={() => (window.history.length > 1 ? nav(-1) : nav('/explore'))} className="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 w-10 h-10 rounded-full bg-black/40 backdrop-blur text-white flex items-center justify-center" aria-label="Back">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 flex gap-2">
          <button onClick={shareTurf} className="w-11 h-11 rounded-full bg-black/40 backdrop-blur text-white flex items-center justify-center" aria-label="Share this turf"><Share2 className="w-5 h-5" /></button>
          <button onClick={() => saved.toggle(turf.id)} aria-pressed={saved.has(turf.id)} className="w-11 h-11 rounded-full bg-black/40 backdrop-blur text-white flex items-center justify-center" aria-label={saved.has(turf.id) ? 'Remove from saved' : 'Save this turf'}><Bookmark className={cn('w-5 h-5', saved.has(turf.id) && 'fill-white')} /></button>
        </div>
        <span className="text-8xl drop-shadow-xl select-none" aria-hidden>{turfEmoji(turf)}</span>
      </div>

      <div className="-mt-6 relative rounded-t-3xl bg-background px-4 pt-5">
        <h1 className="text-xl font-bold leading-tight" data-testid="turf-title">{turf.name}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-sm text-muted-foreground">
          {turf.reviews > 0 && <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-amber-400 text-amber-400" /><b className="text-foreground">{turf.rating}</b> ({turf.reviews})</span>}
          <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{turf.area}{dist !== null && ` · ${formatDistance(dist)}`}</span>
          <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{hourLabel(turf.openHour)} – {hourLabel(turf.closeHour)}</span>
        </div>
        <p className="text-sm text-muted-foreground mt-2">{turf.address}</p>
        <a href={mapsUrl(turf)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary mt-1 min-h-11"><Navigation className="w-4 h-4" />Get directions</a>

        {/* Court */}
        <h2 className="mt-5 mb-2 text-sm font-semibold">Choose court</h2>
        <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1">
          {turf.courts.map(c => (
            <button key={c.id} onClick={() => { setCourtName(c.name); setPicked([]) }} className={cn('shrink-0 rounded-xl border px-3.5 py-2 text-left', court.name === c.name ? 'border-primary bg-primary/10' : 'bg-card')}>
              <span className="block text-sm font-semibold">{sportEmoji(c.sport)} {c.name}</span>
              <span className="block text-xs text-muted-foreground">{c.sport} · {c.type}</span>
              <span className="block text-xs mt-0.5">{inr(c.priceOffPeak)}/hr · peak {inr(c.pricePeak)}/hr</span>
            </button>
          ))}
        </div>

        {/* Date */}
        <h2 className="mt-5 mb-2 text-sm font-semibold">Choose date</h2>
        <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1" role="tablist" aria-label="Choose a date">
          {days.map((d, i) => {
            const dt = new Date(d + 'T00:00:00')
            const active = d === date
            return (
              <button key={d} role="tab" aria-selected={active} onClick={() => { setDate(d); setPicked([]) }} className={cn('shrink-0 w-14 rounded-xl border py-2 text-center', active ? 'bg-primary text-primary-foreground border-primary' : 'bg-card')}>
                <span className="block text-[11px] opacity-80">{i === 0 ? 'Today' : dt.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                <span className="block text-lg font-bold leading-tight">{dt.getDate()}</span>
                <span className="block text-[10px] opacity-70">{dt.toLocaleDateString('en-IN', { month: 'short' })}</span>
              </button>
            )
          })}
        </div>

        {/* Slots */}
        <div className="flex items-center justify-between mt-5 mb-2">
          <h2 className="text-sm font-semibold">Pick your slots</h2>
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded border border-primary/60" />Open</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-primary" />Yours</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-muted" />Taken</span>
          </div>
        </div>
        <div className="space-y-4" data-testid="slot-grid">
          {groups.map(g => (
            <div key={g.p}>
              <p className="text-xs font-medium text-muted-foreground mb-1.5">{g.p}</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                {g.hs.map(h => {
                  const taken = busy.has(h)
                  const past = isHourPast(date, h)
                  const disabled = taken || past
                  const sel = picked.includes(h)
                  return (
                    <button
                      key={h}
                      disabled={disabled}
                      aria-pressed={sel}
                      aria-label={`${hourLabel(h)} ${taken ? 'taken' : past ? 'passed' : 'available'}`}
                      data-hour={h}
                      data-state={taken ? 'taken' : past ? 'past' : sel ? 'selected' : 'open'}
                      onClick={() => toggle(h)}
                      className={cn(
                        'rounded-xl border py-2 text-center transition active:scale-95',
                        sel ? 'bg-primary text-primary-foreground border-primary shadow-md' : disabled ? 'bg-muted text-muted-foreground border-transparent line-through' : 'border-primary/40 hover:bg-primary/10',
                      )}
                    >
                      <span className="block text-sm font-semibold">{hourLabel(h)}</span>
                      <span className="block text-[11px] opacity-90">{taken ? 'Taken' : past ? '—' : inr(slotPrice(court, h))}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Amenities */}
        <h2 className="mt-6 mb-2 text-sm font-semibold">Amenities</h2>
        <div className="flex flex-wrap gap-2">
          {turf.amenities.map(a => <span key={a} className="rounded-full border bg-card px-3 py-1.5 text-xs flex items-center gap-1.5"><span aria-hidden>{amenityIcon(a)}</span>{a}</span>)}
        </div>
        <p className="mt-5 text-xs text-muted-foreground flex items-start gap-1.5"><ShieldCheck className="w-4 h-4 shrink-0" />Free cancellation up to 4 hours before your slot. Pay a small advance online and the rest at the turf. <button onClick={() => nav('/explore/policy')} className="text-primary font-medium underline">Policy</button></p>
      </div>

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur-xl px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-2xl lg:max-w-5xl flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">{picked.length ? `${picked.length} slot${picked.length > 1 ? 's' : ''} · ${picked.map(hourLabel).join(', ')}` : 'Select one or more slots'}</p>
            <p className="text-lg font-bold" data-testid="total">{picked.length ? inr(total) : '—'}</p>
          </div>
          <Button size="lg" className="h-12 px-8 rounded-xl text-base" disabled={!picked.length} onClick={proceed} data-testid="continue">Continue</Button>
        </div>
      </div>

      <AuthSheet open={authOpen} onOpenChange={setAuthOpen} onDone={() => setCheckout(true)} />
      <CheckoutSheet
        open={checkout}
        onOpenChange={setCheckout}
        turfName={turf.name}
        court={court.name}
        date={date}
        hours={picked}
        total={total}
        advance={advance}
        onConfirm={async option => {
          const phone = customerSession()!
          const cust = s.customers.find(c => c.phone === phone)
          const r = await createCustomerBooking({ turfId: turf.id, courtName: court.name, date, hours: picked, payOption: option, customerPhone: phone, customerName: cust?.name ?? 'Player' })
          if (!r.ok) { toast.error(r.error); setCheckout(false); return false }
          setCheckout(false)
          setDone(r.booking!)
          window.scrollTo({ top: 0 })
          return true
        }}
      />
    </div>
  )
}

const CheckoutSheet: React.FC<{
  open: boolean; onOpenChange: (o: boolean) => void
  turfName: string; court: string; date: string; hours: number[]; total: number; advance: number
  onConfirm: (o: 'advance' | 'full') => Promise<boolean>
}> = ({ open, onOpenChange, turfName, court, date, hours, total, advance, onConfirm }) => {
  const [option, setOption] = useState<'advance' | 'full'>('advance')
  const [method, setMethod] = useState<'UPI' | 'Card'>('UPI')
  const [busy, setBusy] = useState(false)
  const payNow = option === 'advance' ? advance : total
  const single = advance >= total

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:max-w-md sm:mx-auto max-h-[92dvh] overflow-y-auto">
        <div className="p-5 pb-0">
          <SheetTitle>Confirm &amp; pay</SheetTitle>
          <SheetDescription>{turfName} · {court}</SheetDescription>
        </div>
        <div className="p-5 space-y-4">
          <div className="rounded-xl bg-muted p-3 text-sm space-y-1">
            <p className="font-medium">{new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <p className="text-muted-foreground">{hours.map(h => `${hourLabel(h)} – ${hourLabel(h + 1)}`).join(', ')}</p>
            <p className="flex justify-between pt-1 border-t mt-2 text-muted-foreground"><span>Court price</span><span>{inr(total)}</span></p>
            <p className="flex justify-between text-muted-foreground"><span>Convenience fee</span><span>{inr(0)}</span></p>
            <p className="flex justify-between font-semibold"><span>Total</span><b>{inr(total)}</b></p>
          </div>
          <details className="group rounded-xl border px-4 py-3 text-sm">
            <summary className="flex items-center justify-between cursor-pointer font-medium list-none min-h-6">Booking policies<ChevronDown className="w-4 h-4 transition group-open:rotate-180" /></summary>
            <div className="mt-2 space-y-2 text-muted-foreground">
              <p><b className="text-foreground">Cancellation.</b> Cancel at least 4 hours before the slot and the online amount you paid is refunded in 3 to 5 working days. Within 4 hours the advance is not refunded.</p>
              <p><b className="text-foreground">If the turf cancels,</b> you always get a full refund.</p>
            </div>
          </details>

          {!single && (
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Payment option">
              {([['advance', `Pay ${inr(advance)} now`, `${inr(total - advance)} at the turf`], ['full', `Pay ${inr(total)} now`, 'Nothing at the turf']] as const).map(([id, a, b]) => (
                <button key={id} role="radio" aria-checked={option === id} onClick={() => setOption(id)} className={cn('rounded-xl border p-3 text-left', option === id ? 'border-primary bg-primary/10' : 'bg-card')}>
                  <span className="block text-sm font-semibold">{a}</span><span className="block text-xs text-muted-foreground">{b}</span>
                </button>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            {(['UPI', 'Card'] as const).map(m => (
              <button key={m} onClick={() => setMethod(m)} aria-pressed={method === m} className={cn('flex-1 rounded-xl border py-2.5 text-sm font-medium', method === m ? 'border-primary bg-primary/10' : 'bg-card')}>{m}</button>
            ))}
          </div>

          <Button className="w-full h-12 rounded-xl text-base" disabled={busy} data-testid="pay" onClick={() => {
            setBusy(true)
            // Demo payment. In production this opens Razorpay Checkout and confirms the booking after the webhook.
            setTimeout(async () => { await onConfirm(single ? 'full' : option); setBusy(false) }, 900)
          }}>
            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : `Pay ${inr(single ? total : payNow)}`}
          </Button>
          <p className="text-xs text-center text-muted-foreground">Test mode: no real money moves in this demo build.</p>
        </div>
      </SheetContent>
    </Sheet>
  )
}
