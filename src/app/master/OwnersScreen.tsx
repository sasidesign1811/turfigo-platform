import React, { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Check, ChevronRight, Copy, Link2, Loader2, Plus } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Badge } from '../components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { cn } from '../components/ui/utils'
import type { MasterUser } from '../platform/types'
import { can } from '../platform/store'
import {
  createOwnerInvite, fetchOwners, inviteLink, inviteState, revokeOwnerInvite,
  type OwnerApplication, type OwnerInvite, type OwnerStatus,
} from '../platform/owners'
import { SectionHeader, fmtDateTime } from './ui'
import { OwnerActions } from './OwnerActions'
import { OWNER_STATUS as STATUS } from './ownerUi'

const INVITE_STATE = {
  active: { label: 'Active', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  used: { label: 'Used up', cls: 'bg-slate-100 text-slate-700 border-slate-300' },
  expired: { label: 'Expired', cls: 'bg-slate-100 text-slate-700 border-slate-300' },
  revoked: { label: 'Revoked', cls: 'bg-red-50 text-red-700 border-red-200' },
}

export const OwnersScreen: React.FC<{ user: MasterUser; onOpen: (userId: string) => void }> = ({ user, onOpen }) => {
  const manage = can.approveTurfs(user.role)
  const [owners, setOwners] = useState<OwnerApplication[]>([])
  const [invites, setInvites] = useState<OwnerInvite[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ label: '', kind: 'one' as 'one' | 'common', days: '7' })
  const [made, setMade] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const load = useCallback(async () => {
    const r = await fetchOwners()
    setError(r.error ?? ''); setOwners(r.owners); setInvites(r.invites); setLoading(false)
  }, [])
  useEffect(() => { void load() }, [load])

  const create = async () => {
    const r = await createOwnerInvite(form.label.trim(), form.kind === 'one' ? 1 : null, form.days === 'none' ? null : Number(form.days))
    if (!r.ok) return toast.error(r.error)
    setCreating(false); setMade(inviteLink(r.code!)); setCopied(false)
    setForm({ label: '', kind: 'one', days: '7' })
    void load()
  }
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(true); toast.success('Link copied') } catch { toast.error('Copy failed. Select the link and copy it.') }
  }
  const revoke = async (i: OwnerInvite) => {
    const r = await revokeOwnerInvite(i.id); if (!r.ok) return toast.error(r.error)
    toast.success('Invite revoked'); void load()
  }

  const pending = owners.filter(o => o.status === 'pending').length

  return (
    <div>
      <SectionHeader
        title="Owners"
        sub={pending ? `${pending} application${pending > 1 ? 's' : ''} waiting for your decision` : 'Invite turf owners and approve their access'}
        actions={manage && <Button onClick={() => setCreating(true)} data-testid="new-invite"><Plus className="w-4 h-4" />New invite</Button>}
      />
      {error && <p className="text-sm rounded-lg bg-red-50 text-red-700 px-3 py-2 mb-4">{error}</p>}
      {loading && <div className="py-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>}

      {!loading && (
        <>
          <h3 className="font-semibold mb-2">Applications</h3>
          {owners.length === 0 && <p className="text-sm text-muted-foreground rounded-lg bg-muted px-3 py-3 mb-6">No owner applications yet. Create an invite and share the link.</p>}
          <ul className="space-y-2.5 mb-8">
            {[...owners].sort((a, b) => (a.status === 'pending' ? -1 : 0) - (b.status === 'pending' ? -1 : 0)).map(o => (
              <li key={o.userId} className="rounded-xl border bg-card p-4 flex flex-wrap items-center gap-x-4 gap-y-3" data-testid={`owner-${o.email}`}>
                <div className="min-w-0 flex-1 basis-56">
                  <p className="font-semibold truncate">{o.businessName || o.name} <Badge variant="outline" className={cn('ml-1 font-medium', STATUS[o.status].cls)}>{STATUS[o.status].label}</Badge></p>
                  <p className="text-xs text-muted-foreground truncate">{o.name} · {o.phone || 'no phone'} · {o.email}{o.city ? ` · ${o.city}` : ''}</p>
                  <p className="text-xs text-muted-foreground">Applied {fmtDateTime(o.createdAt)}{o.decidedBy ? ` · ${STATUS[o.status].label.toLowerCase()} by ${o.decidedBy}` : ''}</p>
                  {o.notes && <p className="text-xs mt-1">“{o.notes}”</p>}
                  {o.statusReason && <p className="text-xs mt-1 text-muted-foreground">Reason: {o.statusReason}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <OwnerActions o={o} manage={manage} onDone={load} />
                  <Button size="sm" variant="secondary" onClick={() => onOpen(o.userId)} data-testid={`view-${o.email}`}>View more<ChevronRight className="w-4 h-4" /></Button>
                </div>
              </li>
            ))}
          </ul>

          <h3 className="font-semibold mb-2">Invite links</h3>
          {invites.length === 0 && <p className="text-sm text-muted-foreground rounded-lg bg-muted px-3 py-3">No invites yet.</p>}
          <ul className="space-y-2.5">
            {invites.map(i => {
              const st = inviteState(i)
              return (
                <li key={i.id} className="rounded-xl border bg-card p-4 flex flex-wrap items-center gap-x-4 gap-y-2" data-testid={`invite-${i.label || i.id}`}>
                  <Link2 className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="font-medium truncate">{i.label || 'Untitled invite'} <Badge variant="outline" className={cn('ml-1 font-medium', INVITE_STATE[st].cls)}>{INVITE_STATE[st].label}</Badge></p>
                    <p className="text-xs text-muted-foreground">{i.maxUses === null ? 'Common link' : 'One-time link'} · used {i.uses}{i.maxUses !== null ? `/${i.maxUses}` : ''} · {i.expiresAt ? `expires ${fmtDateTime(i.expiresAt)}` : 'no expiry'} · by {i.createdBy}</p>
                  </div>
                  {manage && st === 'active' && <Button size="sm" variant="outline" onClick={() => revoke(i)}>Revoke</Button>}
                </li>
              )
            })}
          </ul>
        </>
      )}

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader><DialogTitle>New owner invite</DialogTitle><DialogDescription>Create a link a turf owner opens to apply. You approve them before they can use the app.</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div><Label htmlFor="inv-label">Who is it for?</Label><Input id="inv-label" placeholder="e.g. Ravi, Arena Velachery" value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} /></div>
            <div>
              <Label>Link type</Label>
              <Select value={form.kind} onValueChange={v => setForm(f => ({ ...f, kind: v as 'one' | 'common' }))}>
                <SelectTrigger aria-label="Link type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="one">One-time link (one owner)</SelectItem>
                  <SelectItem value="common">Common link (anyone with it can apply)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Expires</Label>
              <Select value={form.days} onValueChange={v => setForm(f => ({ ...f, days: v }))}>
                <SelectTrigger aria-label="Expiry"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">In 3 days</SelectItem><SelectItem value="7">In 7 days</SelectItem><SelectItem value="30">In 30 days</SelectItem><SelectItem value="none">Never</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={create} data-testid="create-invite">Create link</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!made} onOpenChange={o => { if (!o) setMade(null) }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Invite link ready</DialogTitle><DialogDescription>Copy it now and send it to the owner. For security it is shown only once.</DialogDescription></DialogHeader>
          <Input readOnly value={made ?? ''} onFocus={e => e.currentTarget.select()} aria-label="Invite link" data-testid="invite-link" />
          <Button onClick={() => made && copy(made)}>{copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}{copied ? 'Copied' : 'Copy link'}</Button>
        </DialogContent>
      </Dialog>
    </div>
  )
}
