import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowLeft, CheckCircle2, LocateFixed, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import type { Court } from '../platform/types'
import { submitTurf, turfStatusByPhone } from '../platform/store'
import { hourLabel, uid } from '../platform/utils'
import { SPORT_EMOJI } from './theme'
import { StatusBadge } from '../master/ui'

const SPORTS = Object.keys(SPORT_EMOJI).filter(s => !['Swimming', 'Hockey', 'Volleyball'].includes(s))
type Row = { key: string; name: string; sport: string; off: string; peak: string }
const newRow = (n: number): Row => ({ key: uid('c'), name: `Court ${String.fromCharCode(64 + n)}`, sport: 'Football', off: '800', peak: '1200' })

/** Public "list your turf" form. Creates a PENDING turf that appears in the Master console for approval. */
export const PartnerApply: React.FC = () => {
  const nav = useNavigate()
  const [f, setF] = useState({ owner: '', phone: '', email: '', name: '', area: '', address: '', open: '6', close: '23' })
  const [rows, setRows] = useState<Row[]>([newRow(1)])
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null)
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [checkPhone, setCheckPhone] = useState('')
  const [checked, setChecked] = useState(false)

  const locate = () => {
    if (!('geolocation' in navigator)) return toast.error('Location is not available on this device')
    navigator.geolocation.getCurrentPosition(
      p => { setGeo({ lat: p.coords.latitude, lng: p.coords.longitude }); toast.success('Location captured') },
      () => toast.error('Could not get location. You can continue; our team will add it.'),
      { timeout: 8000 },
    )
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const digits = f.phone.replace(/\D/g, '')
    if (digits.length < 10) return toast.error('Enter a valid 10-digit mobile number')
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return toast.error('Enter a valid email')
    const courts: Court[] = []
    for (const r of rows) {
      const off = Number(r.off), peak = Number(r.peak)
      if (!r.name.trim() || !(off > 0) || !(peak >= off)) return toast.error('Check court names and prices (peak must be at least the normal price)')
      courts.push({ id: r.key, name: r.name.trim(), sport: r.sport, type: `${r.sport} court`, capacity: 10, priceOffPeak: off, pricePeak: peak })
    }
    if (new Set(courts.map(c => c.name.toLowerCase())).size !== courts.length) return toast.error('Court names must be different')
    if (Number(f.close) <= Number(f.open)) return toast.error('Closing time must be after opening time')
    submitTurf({
      name: f.name.trim(), ownerName: f.owner.trim(), ownerPhone: `+91 ${digits.slice(-10)}`, ownerEmail: f.email.trim(),
      city: 'Chennai', area: f.area.trim(), address: f.address.trim(), lat: geo?.lat ?? null, lng: geo?.lng ?? null,
      courts, openHour: Number(f.open), closeHour: Number(f.close),
    }).then(t => {
      setSubmitted(t.id)
      window.scrollTo({ top: 0 })
    }).catch(err => toast.error(err?.message ?? 'Could not submit. Please try again.'))
  }

  const [mine, setMine] = useState<{ name: string; status: any; statusReason?: string }[]>([])
  useEffect(() => {
    if (checkPhone.length !== 10) { setMine([]); return }
    let live = true
    turfStatusByPhone(checkPhone).then(r => { if (live) setMine(r) })
    return () => { live = false }
  }, [checkPhone])

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto max-w-xl p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-12 space-y-5">
        <button onClick={() => nav('/explore')} className="flex items-center gap-1.5 text-sm text-muted-foreground"><ArrowLeft className="w-4 h-4" />Back to Turfigo</button>

        {submitted ? (
          <div className="rounded-2xl border bg-card p-6 text-center space-y-3" data-testid="partner-success">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h1 className="text-xl font-bold">Application received</h1>
            <p className="text-sm text-muted-foreground">Our team reviews applications within 1–2 working days. Your turf goes live in the app as soon as it’s approved. We’ll call you on {f.phone}.</p>
            <Button onClick={() => nav('/explore')}>Done</Button>
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">List your turf on Turfigo</h1>
              <p className="text-sm text-muted-foreground mt-1">Get found by players near you and fill empty slots. Takes about 3 minutes.</p>
            </div>
            <form onSubmit={submit} className="space-y-6">
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold mb-1">About you</legend>
                <div><Label htmlFor="pa-owner">Your name</Label><Input id="pa-owner" required value={f.owner} onChange={e => setF({ ...f, owner: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label htmlFor="pa-phone">Mobile</Label><Input id="pa-phone" required inputMode="numeric" maxLength={10} value={f.phone} onChange={e => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })} /></div>
                  <div><Label htmlFor="pa-email">Email</Label><Input id="pa-email" type="email" required value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></div>
                </div>
              </fieldset>

              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold mb-1">Your turf</legend>
                <div><Label htmlFor="pa-name">Turf name</Label><Input id="pa-name" required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label htmlFor="pa-area">Area</Label><Input id="pa-area" required placeholder="e.g. Velachery" value={f.area} onChange={e => setF({ ...f, area: e.target.value })} /></div>
                  <div className="flex items-end"><Button type="button" variant="outline" className="w-full" onClick={locate}><LocateFixed className="w-4 h-4" />{geo ? 'Location set ✓' : 'Use my location'}</Button></div>
                </div>
                <div><Label htmlFor="pa-addr">Full address</Label><Input id="pa-addr" required value={f.address} onChange={e => setF({ ...f, address: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  {(['open', 'close'] as const).map(k => (
                    <div key={k}>
                      <Label>{k === 'open' ? 'Opens' : 'Closes'}</Label>
                      <Select value={f[k]} onValueChange={v => setF({ ...f, [k]: v })}>
                        <SelectTrigger aria-label={k === 'open' ? 'Opening time' : 'Closing time'}><SelectValue /></SelectTrigger>
                        <SelectContent>{Array.from({ length: k === 'open' ? 12 : 12 }, (_, i) => (k === 'open' ? 4 + i : 13 + i)).map(h => <SelectItem key={h} value={String(h)}>{hourLabel(h % 24)}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              </fieldset>

              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold mb-1">Courts &amp; pricing (₹ per hour)</legend>
                {rows.map((r, i) => (
                  <div key={r.key} className="rounded-xl border bg-card p-3 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <Input aria-label={`Court ${i + 1} name`} value={r.name} onChange={e => setRows(rows.map(x => (x.key === r.key ? { ...x, name: e.target.value } : x)))} />
                      <Select value={r.sport} onValueChange={v => setRows(rows.map(x => (x.key === r.key ? { ...x, sport: v } : x)))}>
                        <SelectTrigger aria-label={`Court ${i + 1} sport`}><SelectValue /></SelectTrigger>
                        <SelectContent>{SPORTS.map(sp => <SelectItem key={sp} value={sp}>{SPORT_EMOJI[sp]} {sp}</SelectItem>)}</SelectContent>
                      </Select>
                      <Input aria-label={`Court ${i + 1} normal price`} inputMode="numeric" value={r.off} onChange={e => setRows(rows.map(x => (x.key === r.key ? { ...x, off: e.target.value.replace(/\D/g, '') } : x)))} placeholder="Normal ₹/hr" />
                      <Input aria-label={`Court ${i + 1} peak price`} inputMode="numeric" value={r.peak} onChange={e => setRows(rows.map(x => (x.key === r.key ? { ...x, peak: e.target.value.replace(/\D/g, '') } : x)))} placeholder="Peak (5–10 PM) ₹/hr" />
                    </div>
                    {rows.length > 1 && <button type="button" onClick={() => setRows(rows.filter(x => x.key !== r.key))} className="text-xs text-red-500 flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" />Remove</button>}
                  </div>
                ))}
                {rows.length < 8 && <Button type="button" variant="outline" size="sm" onClick={() => setRows([...rows, newRow(rows.length + 1)])}><Plus className="w-4 h-4" />Add court</Button>}
              </fieldset>

              <Button type="submit" className="w-full h-12 text-base rounded-xl" data-testid="partner-submit">Submit for approval</Button>
            </form>

            <div className="rounded-2xl border bg-card p-4 space-y-2">
              <h2 className="text-sm font-semibold">Already applied?</h2>
              <Input aria-label="Mobile number to check status" inputMode="numeric" maxLength={10} placeholder="Your 10-digit mobile" value={checkPhone} onChange={e => { setCheckPhone(e.target.value.replace(/\D/g, '')); setChecked(true) }} />
              {checked && checkPhone.length === 10 && (mine.length === 0 ? <p className="text-sm text-muted-foreground">No application found for this number.</p> : (
                <ul className="space-y-2">{mine.map((t, i) => (
                  <li key={i} className="rounded-lg bg-muted p-3 text-sm"><div className="flex items-center justify-between gap-2"><b className="truncate">{t.name}</b><StatusBadge status={t.status} /></div>{t.statusReason && t.status !== 'approved' && <p className="text-xs text-muted-foreground mt-1">{t.statusReason}</p>}</li>
                ))}</ul>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
