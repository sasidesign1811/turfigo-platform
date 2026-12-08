import React from 'react'
import { Clock, ShieldOff, XCircle } from 'lucide-react'
import { Button } from '../ui/button'
import type { OwnerGate } from '../../lib/auth'

const COPY = {
  pending: { icon: Clock, title: 'Application under review', body: 'Thanks for applying. Our team is reviewing your details. You will be able to use the owner app as soon as you are approved.', tone: 'text-amber-600' },
  rejected: { icon: XCircle, title: 'Application not approved', body: 'We could not approve this application.', tone: 'text-destructive' },
  suspended: { icon: ShieldOff, title: 'Account suspended', body: 'Your access has been paused.', tone: 'text-destructive' },
} as const

/** Shown after sign-in to an owner account that Master has not approved (or has suspended). */
export const OwnerGateScreen: React.FC<{ gate: OwnerGate; onSignOut: () => void; onRecheck: () => void }> = ({ gate, onSignOut, onRecheck }) => {
  const c = COPY[gate.status]
  const Icon = c.icon
  return (
    <div className="min-h-dvh bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-8 text-center" data-testid={`owner-gate-${gate.status}`}>
        <Icon className={`w-12 h-12 mx-auto mb-3 ${c.tone}`} />
        <h1 className="text-xl font-bold">{c.title}</h1>
        <p className="text-sm text-muted-foreground mt-1.5">{gate.businessName} · {gate.name}</p>
        <p className="text-sm mt-4">{c.body}</p>
        {gate.reason && gate.status !== 'pending' && <p className="text-sm mt-3 rounded-lg bg-muted p-3 text-left"><b>Reason:</b> {gate.reason}</p>}
        <div className="mt-6 flex flex-col gap-2">
          {gate.status === 'pending' && <Button onClick={onRecheck}>Check again</Button>}
          <Button variant="outline" onClick={onSignOut}>Sign out</Button>
        </div>
      </div>
    </div>
  )
}
