import React, { useState } from 'react'
import { toast } from 'sonner'
import { Plus, KeyRound } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Switch } from '../components/ui/switch'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import type { MasterRole, MasterUser } from '../platform/types'
import { addStaff, can, resetStaffPassword, ROLE_LABEL, setStaffActive, setStaffRole, usePlatform } from '../platform/store'
import { SectionHeader, fmtDateTime } from './ui'

const ROLE_INFO: Record<MasterRole, string> = {
  owner: 'Everything, including team and money',
  finance: 'Finance, bookings (view). Records payments and payouts',
  support: 'Turfs (activate/deactivate), bookings, cancellations',
  onboarding: 'Approves, rejects and edits turf applications',
}

const genPassword = () => `Tf@${Math.random().toString(36).slice(2, 8)}${Math.floor(10 + Math.random() * 89)}`

export const TeamScreen: React.FC<{ user: MasterUser }> = ({ user }) => {
  const s = usePlatform()
  const manage = can.manageTeam(user.role)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', role: 'support' as MasterRole })
  const [created, setCreated] = useState<{ email: string; password: string } | null>(null)
  const [reset, setReset] = useState<{ id: string; name: string; password: string } | null>(null)

  const submit = async () => {
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) return toast.error('Enter a name and a valid email')
    const password = genPassword()
    const r = await addStaff({ ...form, password }, user.name)
    if (!r.ok) return toast.error(r.error)
    setAdding(false)
    setCreated({ email: form.email.trim().toLowerCase(), password })
    setForm({ name: '', email: '', role: 'support' })
  }

  return (
    <div>
      <SectionHeader
        title="Team"
        sub="Internal staff who can sign in to the Master console"
        actions={manage && <Button onClick={() => setAdding(true)}><Plus className="w-4 h-4" />Add member</Button>}
      />
      {!manage && <p className="text-sm rounded-lg bg-muted px-3 py-2 mb-4">Only the Owner can add or change team members.</p>}
      <ul className="space-y-2.5">
        {s.staff.map(u => (
          <li key={u.id} className="rounded-xl border bg-card p-4 flex flex-wrap items-center gap-x-4 gap-y-3" data-testid={`staff-${u.email}`}>
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">{u.name.slice(0, 1)}</div>
            <div className="min-w-0 flex-1 basis-48">
              <p className="font-semibold truncate">{u.name}{u.id === user.id && <span className="text-xs text-muted-foreground font-normal"> (you)</span>}</p>
              <p className="text-xs text-muted-foreground truncate">{u.email} · last sign-in {fmtDateTime(u.lastLoginAt)}</p>
            </div>
            <div className="w-44">
              {manage && u.role !== 'owner' ? (
                <Select value={u.role} onValueChange={v => { setStaffRole(u.id, v as MasterRole, user.name); toast.success('Role updated') }}>
                  <SelectTrigger aria-label={`Role for ${u.name}`}><SelectValue /></SelectTrigger>
                  <SelectContent>{(['finance', 'support', 'onboarding'] as MasterRole[]).map(r => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}</SelectContent>
                </Select>
              ) : <span className="text-sm font-medium">{ROLE_LABEL[u.role]}</span>}
            </div>
            {manage && u.role !== 'owner' && (
              <div className="flex items-center gap-3">
                <Button size="sm" variant="ghost" onClick={() => setReset({ id: u.id, name: u.name, password: genPassword() })}><KeyRound className="w-4 h-4" />Reset</Button>
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={u.active} onCheckedChange={v => { setStaffActive(u.id, v, user.name); toast.success(v ? 'Activated' : 'Deactivated') }} aria-label={`Active ${u.name}`} />
                  {u.active ? 'Active' : 'Off'}
                </label>
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-xl border bg-card p-4">
        <h2 className="font-semibold text-sm mb-2">What each role can do</h2>
        <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
          {(Object.keys(ROLE_INFO) as MasterRole[]).map(r => (
            <div key={r}><dt className="font-medium">{ROLE_LABEL[r]}</dt><dd className="text-muted-foreground text-xs">{ROLE_INFO[r]}</dd></div>
          ))}
        </dl>
      </div>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Add team member</DialogTitle><DialogDescription>A temporary password is generated. Share it securely.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div><Label htmlFor="m-name">Name</Label><Input id="m-name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div><Label htmlFor="m-email">Email</Label><Input id="m-email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
            <div>
              <Label>Role</Label>
              <Select value={form.role} onValueChange={v => setForm({ ...form, role: v as MasterRole })}>
                <SelectTrigger aria-label="Role"><SelectValue /></SelectTrigger>
                <SelectContent>{(['finance', 'support', 'onboarding'] as MasterRole[]).map(r => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}</SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">{ROLE_INFO[form.role]}</p>
            </div>
            <Button className="w-full" onClick={submit}>Create member</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!created} onOpenChange={o => !o && setCreated(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Member created</DialogTitle><DialogDescription>Shown once. Copy it now.</DialogDescription></DialogHeader>
          <div className="rounded-lg bg-muted p-3 text-sm font-mono break-all" data-testid="temp-credentials">{created?.email}<br />{created?.password}</div>
          <Button onClick={() => { navigator.clipboard?.writeText(`${created?.email} / ${created?.password}`); toast.success('Copied') }}>Copy</Button>
        </DialogContent>
      </Dialog>

      <Dialog open={!!reset} onOpenChange={o => !o && setReset(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Reset password for {reset?.name}</DialogTitle><DialogDescription>The old password stops working immediately.</DialogDescription></DialogHeader>
          <div className="rounded-lg bg-muted p-3 text-sm font-mono break-all">{reset?.password}</div>
          <Button onClick={async () => { await resetStaffPassword(reset!.id, reset!.password, user.name); navigator.clipboard?.writeText(reset!.password); toast.success('Password reset and copied'); setReset(null) }}>Apply &amp; copy</Button>
        </DialogContent>
      </Dialog>
    </div>
  )
}
