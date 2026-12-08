import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { CheckCircle2, Eye, EyeOff, Loader2, ShieldAlert } from 'lucide-react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Textarea } from '../ui/textarea'
import { checkInvite, submitOwnerApplication } from '../../lib/auth'

/** Public page opened from a Master-issued invite link: /join/<code>. Creates an owner account that waits for approval. */
export const OwnerJoin: React.FC = () => {
  const { pathname } = useLocation()
  const code = decodeURIComponent(pathname.replace(/^\/join\/?/, '')).trim()
  const [state, setState] = useState<'checking' | 'invalid' | 'form' | 'done'>('checking')
  const [linkError, setLinkError] = useState('')
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', businessName: '', city: '', notes: '' })
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    checkInvite(code).then(r => { if (!live) return; if (r.ok) setState('form'); else { setLinkError(r.error ?? ''); setState('invalid') } })
    return () => { live = false }
  }, [code])

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 10) return setError('Password must be at least 10 characters')
    setBusy(true)
    const r = await submitOwnerApplication({ code, ...form })
    setBusy(false)
    if (r.ok) setState('done'); else setError(r.error ?? 'Something went wrong')
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-start sm:items-center justify-center p-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-6 sm:p-8 my-4" data-testid="owner-join">
        <h1 className="text-2xl font-bold">Join Turfigo</h1>

        {state === 'checking' && <div className="py-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>}

        {state === 'invalid' && (
          <div className="mt-4 text-center py-6" data-testid="join-invalid">
            <ShieldAlert className="w-10 h-10 mx-auto text-destructive mb-3" />
            <p className="font-medium">{linkError || 'This invite link is not valid.'}</p>
            <p className="text-sm text-muted-foreground mt-2">Invite links are personal and can be used only as many times as Turfigo allows.</p>
          </div>
        )}

        {state === 'form' && (
          <form onSubmit={submit} className="mt-1 space-y-4">
            <p className="text-sm text-muted-foreground">Tell us about you and your turf. Our team reviews every application before you can use the owner app.</p>
            <div><Label htmlFor="j-name">Your full name</Label><Input id="j-name" required value={form.name} onChange={set('name')} autoComplete="name" /></div>
            <div><Label htmlFor="j-biz">Turf / business name</Label><Input id="j-biz" required value={form.businessName} onChange={set('businessName')} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label htmlFor="j-phone">Mobile number</Label><Input id="j-phone" required inputMode="numeric" maxLength={14} value={form.phone} onChange={set('phone')} autoComplete="tel" /></div>
              <div><Label htmlFor="j-city">City</Label><Input id="j-city" value={form.city} onChange={set('city')} /></div>
            </div>
            <div><Label htmlFor="j-email">Email (your login)</Label><Input id="j-email" type="email" required value={form.email} onChange={set('email')} autoComplete="username" /></div>
            <div>
              <Label htmlFor="j-pw">Create a password</Label>
              <div className="relative">
                <Input id="j-pw" type={show ? 'text' : 'password'} required minLength={10} value={form.password} onChange={set('password')} autoComplete="new-password" className="pr-10" />
                <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">At least 10 characters.</p>
            </div>
            <div><Label htmlFor="j-notes">Anything we should know? (optional)</Label><Textarea id="j-notes" rows={2} maxLength={500} value={form.notes} onChange={set('notes')} /></div>
            {error && <p role="alert" className="text-sm text-destructive" data-testid="join-error">{error}</p>}
            <Button type="submit" className="w-full h-12" disabled={busy}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit application'}</Button>
          </form>
        )}

        {state === 'done' && (
          <div className="mt-4 text-center py-4" data-testid="join-done">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600 mb-3" />
            <p className="font-semibold text-lg">Application received</p>
            <p className="text-sm text-muted-foreground mt-2">We will review it shortly. After approval, sign in with the email and password you just created.</p>
            <Button className="mt-5" onClick={() => { location.href = '/' }}>Go to sign in</Button>
          </div>
        )}
      </div>
    </div>
  )
}
