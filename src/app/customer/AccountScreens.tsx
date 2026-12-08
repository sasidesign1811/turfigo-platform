import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Bookmark, ChevronRight, FileText, LogOut, Store, Ticket as TicketIcon, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog'
import { cn } from '../components/ui/utils'
import type { PlatformBooking } from '../platform/types'
import { cancelBooking, customerLogout, customerSession, refundFor, updateCustomerName, usePlatform } from '../platform/store'
import { hourLabel, inr, todayStr } from '../platform/utils'
import { AuthSheet } from './AuthSheet'
import { BookingTicket } from './Ticket'

export const BookingsScreen: React.FC = () => {
  const s = usePlatform()
  const nav = useNavigate()
  const [phone, setPhone] = useState(customerSession())
  const [authOpen, setAuthOpen] = useState(false)
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const [open, setOpen] = useState<string | null>(null)
  const [cancelFor, setCancelFor] = useState<PlatformBooking | null>(null)
  const today = todayStr()

  const mine = useMemo(() => s.bookings.filter(b => b.customerPhone === phone && b.source === 'customer_app'), [s.bookings, phone])
  const isUpcoming = (b: PlatformBooking) => b.status === 'confirmed' && (b.date > today || (b.date === today && Math.max(...b.hours) >= new Date().getHours()))
  const list = mine.filter(b => (tab === 'upcoming' ? isUpcoming(b) : !isUpcoming(b))).sort((a, b) => (tab === 'upcoming' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)))

  if (!phone) {
    return (
      <div className="px-6 pt-24 text-center space-y-3">
        <TicketIcon className="w-12 h-12 mx-auto text-muted-foreground" />
        <h1 className="text-lg font-semibold">Your bookings live here</h1>
        <p className="text-sm text-muted-foreground">Sign in with your mobile number to see your tickets.</p>
        <Button className="h-12 rounded-xl px-8" onClick={() => setAuthOpen(true)}>Sign in</Button>
        <AuthSheet open={authOpen} onOpenChange={setAuthOpen} onDone={p => setPhone(p)} />
      </div>
    )
  }

  return (
    <div className="px-5 pt-[max(1rem,env(safe-area-inset-top))] space-y-4 pb-6">
      <h1 className="text-xl font-bold">My bookings</h1>
      <div className="inline-flex rounded-xl border bg-card p-1">
        {(['upcoming', 'past'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={cn('px-5 min-h-10 rounded-lg text-sm font-medium capitalize', tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}>{t}</button>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center">
          <p className="font-medium">{tab === 'upcoming' ? 'No upcoming games' : 'No past bookings'}</p>
          {tab === 'upcoming' && <Button className="mt-3" onClick={() => nav('/explore')}>Find a turf</Button>}
        </div>
      ) : list.map(b => {
        const turf = s.turfs.find(t => t.id === b.turfId)
        if (!turf) return null
        return (
          <div key={b.id} className="space-y-2" data-testid={`my-booking-${b.code}`}>
            <button onClick={() => setOpen(open === b.id ? null : b.id)} className="w-full text-left rounded-2xl border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{turf.name}</p>
                  <p className="text-sm text-muted-foreground">{new Date(b.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })} · {b.hours.map(hourLabel).join(', ')}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{b.courtName} · {b.code}</p>
                </div>
                <span className={cn('shrink-0 text-xs rounded-full border px-2.5 py-0.5 capitalize', b.status === 'cancelled' ? 'text-red-500 border-red-500/30' : 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30')}>{b.status === 'confirmed' && !isUpcoming(b) ? 'completed' : b.status}</span>
              </div>
            </button>
            {open === b.id && (
              <>
                <BookingTicket booking={b} turf={turf} showActions={b.status !== 'cancelled'} />
                {b.status === 'cancelled' && <p className="text-sm text-muted-foreground px-1">Refund of {inr(b.refundAmount ?? 0)} {b.refundAmount ? 'initiated to your original payment method (3–5 working days).' : 'not applicable (cancelled within 4 hours).'}</p>}
                {isUpcoming(b) && <Button variant="outline" className="w-full text-red-500" onClick={() => setCancelFor(b)}>Cancel booking</Button>}
              </>
            )}
          </div>
        )
      })}

      <AlertDialog open={!!cancelFor} onOpenChange={o => !o && setCancelFor(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelFor && (refundFor(cancelFor) > 0
                ? `You’ll get ${inr(refundFor(cancelFor))} back to your original payment method.`
                : 'This slot starts in under 4 hours, so the advance is not refundable.')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep booking</AlertDialogCancel>
            <AlertDialogAction onClick={() => { const r = cancelBooking(cancelFor!.id, 'Customer'); toast.success(r?.refund ? `Cancelled · ${inr(r.refund)} refund started` : 'Booking cancelled'); setCancelFor(null) }}>Yes, cancel</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export const ProfileScreen: React.FC = () => {
  const s = usePlatform()
  const nav = useNavigate()
  const [phone, setPhone] = useState(customerSession())
  const [authOpen, setAuthOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const me = s.customers.find(c => c.phone === phone)
  const [name, setName] = useState(me?.name ?? '')

  const Row: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void; hint?: string }> = ({ icon, label, onClick, hint }) => (
    <button onClick={onClick} className="w-full rounded-xl border bg-card px-4 min-h-14 flex items-center gap-3 text-left">
      <span className="text-foreground">{icon}</span>
      <span className="flex-1"><span className="block text-sm font-medium">{label}</span>{hint && <span className="block text-xs text-muted-foreground">{hint}</span>}</span>
      <ChevronRight className="w-4 h-4 text-muted-foreground" />
    </button>
  )

  return (
    <div className="px-5 pt-[max(1rem,env(safe-area-inset-top))] space-y-4 pb-6">
      <h1 className="text-xl font-bold text-center">Profile</h1>
      {phone ? (
        <>
          <div className="flex flex-col items-center gap-2 py-2">
            <div className="w-20 h-20 rounded-full bg-primary text-primary-foreground text-3xl font-bold flex items-center justify-center">{(me?.name ?? 'P').slice(0, 1).toUpperCase()}</div>
            <p className="font-semibold">{me?.name ?? "Player"}</p>
            <p className="text-sm text-muted-foreground">{phone}</p>
          </div>
          <div className="space-y-2">
            <Row icon={<UserRound className="w-5 h-5" />} label="Manage profile" onClick={() => setEditing(e => !e)} />
            {editing && (
              <div className="rounded-xl border bg-card p-4 space-y-3">
                <div><Label htmlFor="p-name">Name</Label><Input id="p-name" className="h-12 rounded-xl" value={name} onChange={e => setName(e.target.value)} /></div>
                <Button className="w-full h-12 rounded-xl" disabled={!name.trim() || name === me?.name} onClick={() => { updateCustomerName(phone, name.trim()); toast.success('Saved'); setEditing(false) }}>Save</Button>
              </div>
            )}
            <Row icon={<TicketIcon className="w-5 h-5" />} label="My bookings" onClick={() => nav('/explore/bookings')} />
            <Row icon={<Bookmark className="w-5 h-5" />} label="Saved turfs" onClick={() => nav('/explore/saved')} />
            <Row icon={<FileText className="w-5 h-5" />} label="Booking & cancellation policy" onClick={() => nav('/explore/policy')} />
            <Row icon={<Store className="w-5 h-5 text-emerald-600" />} label="Own a turf?" hint="List it on Turfigo and get bookings" onClick={() => nav('/partner')} />
            <Row icon={<LogOut className="w-5 h-5" />} label="Log out" onClick={() => { customerLogout(); setPhone(null); toast.info('Logged out') }} />
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <div className="rounded-2xl border bg-card p-5 text-center space-y-3">
            <p className="text-sm text-muted-foreground">Sign in to book turfs and manage your tickets.</p>
            <Button className="h-12 rounded-xl px-8" onClick={() => setAuthOpen(true)}>Sign in</Button>
          </div>
          <Row icon={<FileText className="w-5 h-5" />} label="Booking & cancellation policy" onClick={() => nav('/explore/policy')} />
          <Row icon={<Store className="w-5 h-5 text-emerald-600" />} label="Own a turf?" hint="List it on Turfigo and get bookings" onClick={() => nav('/partner')} />
        </div>
      )}
      <p className="text-center text-xs text-muted-foreground pt-2">App version 1.0.0</p>
      <AuthSheet open={authOpen} onOpenChange={setAuthOpen} onDone={p => { setPhone(p); setName(s.customers.find(c => c.phone === p)?.name ?? '') }} />
    </div>
  )
}

export const PolicyScreen: React.FC = () => {
  const nav = useNavigate()
  return (
    <div className="px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-6 space-y-4">
      <button onClick={() => nav('/explore/me')} className="text-primary text-sm font-medium min-h-11">← Profile</button>
      <h1 className="text-xl font-bold">Booking &amp; cancellation policy</h1>
      <section className="space-y-1"><h2 className="font-semibold">Paying for a booking</h2>
        <p className="text-sm text-muted-foreground">You pay a small advance online (₹200 per hour) to confirm your slot, and the rest at the turf. You can also pay the full amount online. There is no convenience fee.</p></section>
      <section className="space-y-1"><h2 className="font-semibold">Cancelling</h2>
        <p className="text-sm text-muted-foreground">Cancel at least 4 hours before your slot starts and the online amount you paid is refunded to your original payment method in 3 to 5 working days. Within 4 hours of the start, the advance is not refundable.</p></section>
      <section className="space-y-1"><h2 className="font-semibold">If the turf cancels</h2>
        <p className="text-sm text-muted-foreground">If a turf cancels your booking, you always get a full refund.</p></section>
      <section className="space-y-1"><h2 className="font-semibold">Limits</h2>
        <p className="text-sm text-muted-foreground">You can book up to 4 hours in one booking. A slot can only be booked once, so a slot that shows as taken is not available.</p></section>
    </div>
  )
}
