import React, { useState } from 'react'
import { Input } from '../components/ui/input'
import type { MasterUser } from '../platform/types'
import { usePlatform } from '../platform/store'
import { Empty, SectionHeader, fmtDateTime } from './ui'

export const ActivityScreen: React.FC<{ user: MasterUser }> = ({ user }) => {
  const s = usePlatform()
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const rows = s.activity.filter(a => !needle || `${a.actor} ${a.action} ${a.target ?? ''} ${a.detail ?? ''}`.toLowerCase().includes(needle))
  return (
    <div>
      <SectionHeader title="Activity log" sub="Every approval, payment and change, with who did it" />
      <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Filter by person, action or turf…" className="mb-4" aria-label="Filter activity" />
      {rows.length === 0 ? <Empty title="Nothing logged yet" /> : (
        <ul className="rounded-xl border bg-card divide-y">
          {rows.slice(0, 120).map(a => (
            <li key={a.id} className="px-4 py-3 text-sm flex flex-wrap gap-x-3 gap-y-0.5">
              <span className="font-medium">{a.actor}</span>
              <span>{a.action}{a.target ? <> · <b>{a.target}</b></> : null}</span>
              {a.detail && <span className="text-muted-foreground">{a.detail}</span>}
              <span className="ml-auto text-xs text-muted-foreground">{fmtDateTime(a.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
