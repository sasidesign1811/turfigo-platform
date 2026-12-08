import React, { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '../components/ui/sheet'
import { customerLogin, DEMO_OTP } from '../platform/store'
import { db } from '../platform/db'
import { BrandMark } from './BrandMark'

// Google sign-in needs the Google provider enabled in Supabase (Authentication > Providers) and a DB hook that marks new users as players.
const GOOGLE_ENABLED = import.meta.env.VITE_GOOGLE_AUTH === 'true'

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  onDone: (phone: string) => void
}

/** Phone + OTP sign-in. In production this calls supabase.auth.signInWithOtp({ phone }). */
export const AuthSheet: React.FC<Props> = ({ open, onOpenChange, onDone }) => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [otp, setOtp] = useState('')
  const [busy, setBusy] = useState(false)

  const sendOtp = (e: React.FormEvent) => {
    e.preventDefault()
    if (phone.replace(/\D/g, '').length !== 10) return toast.error('Enter a 10-digit mobile number')
    if (!name.trim()) return toast.error('Enter your name')
    setBusy(true)
    setTimeout(() => { setBusy(false); setStep('otp'); toast.info(`Demo mode: use OTP ${DEMO_OTP}`) }, 500)
  }

  const verify = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const r = await customerLogin(phone, otp, name)
    setBusy(false)
    if (!r.ok) return toast.error(r.error)
    setStep('phone'); setOtp('')
    onOpenChange(false)
    onDone(r.phone!)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:max-w-md sm:mx-auto">
        <div className="p-5 pb-0 flex items-center gap-3">
          <BrandMark size={44} />
          <div>
            <SheetTitle>{step === 'phone' ? 'Hello! Ready to play?' : 'Enter the OTP'}</SheetTitle>
            <SheetDescription>{step === 'phone' ? 'Sign in with your mobile number. No password needed.' : `Sent to +91 ${phone}`}</SheetDescription>
          </div>
        </div>
        {step === 'phone' ? (
          <form onSubmit={sendOtp} className="p-5 space-y-3">
            <div><Label htmlFor="c-name">Your name</Label><Input id="c-name" className="h-12 rounded-xl" value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></div>
            <div>
              <Label htmlFor="c-phone">Mobile number</Label>
              <div className="flex gap-2">
                <span className="inline-flex items-center rounded-md border px-3 text-sm text-muted-foreground">+91</span>
                <Input id="c-phone" className="h-12 rounded-xl" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} placeholder="98400 12345" />
              </div>
            </div>
            <Button type="submit" className="w-full h-12 rounded-xl text-base" disabled={busy}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send OTP'}</Button>
            {GOOGLE_ENABLED && (
              <Button type="button" variant="outline" className="w-full h-12 rounded-xl text-base" onClick={() => db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/explore` } })}>
                Continue with Google
              </Button>
            )}
          </form>
        ) : (
          <form onSubmit={verify} className="p-5 space-y-3">
            <div><Label htmlFor="c-otp">6-digit OTP</Label><Input id="c-otp" aria-label="6-digit OTP" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} className="tracking-[0.5em] text-center text-lg" /></div>
            <Button type="submit" className="w-full h-12 rounded-xl text-base" disabled={busy || otp.length < 6}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & continue'}</Button>
            <button type="button" className="w-full min-h-11 text-sm text-muted-foreground" onClick={() => setStep('phone')}>Change number</button>
          </form>
        )}
      </SheetContent>
    </Sheet>
  )
}
