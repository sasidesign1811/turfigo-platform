import React, { useState } from 'react'
import { toast } from 'sonner'
import { Check } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { decideOwner, type OwnerApplication } from '../platform/owners'

/** Approve / reject / suspend buttons for one owner, with the "give a reason" dialog. Shared by the list and the detail page. */
export const OwnerActions: React.FC<{ o: OwnerApplication; manage: boolean; onDone: () => void }> = ({ o, manage, onDone }) => {
  const [decide, setDecide] = useState<{ status: 'rejected' | 'suspended'; reason: string } | null>(null)
  if (!manage) return null

  const approve = async () => {
    const r = await decideOwner(o.userId, 'approved'); if (!r.ok) return toast.error(r.error)
    toast.success(o.status === 'suspended' ? `${o.name} reinstated` : `${o.name} approved`); onDone()
  }
  const confirm = async () => {
    if (!decide) return
    const r = await decideOwner(o.userId, decide.status, decide.reason)
    if (!r.ok) return toast.error(r.error)
    toast.success(decide.status === 'rejected' ? 'Application rejected' : 'Owner suspended'); setDecide(null); onDone()
  }

  return (
    <>
      <div className="flex gap-2">
        {o.status !== 'approved' && <Button size="sm" onClick={approve}><Check className="w-4 h-4" />{o.status === 'suspended' ? 'Reinstate' : 'Approve'}</Button>}
        {o.status === 'pending' && <Button size="sm" variant="outline" onClick={() => setDecide({ status: 'rejected', reason: '' })}>Reject</Button>}
        {o.status === 'approved' && <Button size="sm" variant="outline" onClick={() => setDecide({ status: 'suspended', reason: '' })}>Suspend</Button>}
      </div>
      <Dialog open={!!decide} onOpenChange={v => { if (!v) setDecide(null) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{decide?.status === 'rejected' ? 'Reject application' : 'Suspend owner'}</DialogTitle>
            <DialogDescription>{o.businessName || o.name}. The owner will see this reason.</DialogDescription>
          </DialogHeader>
          <Input aria-label="Reason" placeholder="Reason" value={decide?.reason ?? ''} onChange={e => setDecide(d => d && { ...d, reason: e.target.value })} />
          <Button variant="destructive" disabled={!decide?.reason.trim()} onClick={confirm}>{decide?.status === 'rejected' ? 'Reject' : 'Suspend'}</Button>
        </DialogContent>
      </Dialog>
    </>
  )
}
