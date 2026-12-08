import React from 'react'
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import { useTurfigoStore } from '../../context/TurfigoStore'
import { usePlatform } from '../../platform/store'

/**
 * Tells the turf owner whether each of their grounds is visible to players in the Turfigo app.
 * The decision is made by the Master console (approve / reject / deactivate).
 */
export const ListingStatusBanner: React.FC<{ showLive?: boolean }> = ({ showLive = false }) => {
  const { locations } = useTurfigoStore()
  const { turfs } = usePlatform()
  const linked = locations
    .map(l => ({ loc: l, turf: turfs.find(t => t.locationId === l.id) }))
    .filter((x): x is { loc: typeof locations[number]; turf: typeof turfs[number] } => !!x.turf)

  const notLive = linked.filter(x => x.turf.status !== 'approved')
  if (linked.length === 0) return null

  if (notLive.length === 0) {
    if (!showLive) return null
    return (
      <div className="mx-4 mt-4 md:mx-6 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm" data-testid="listing-live">
        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
        <span>{linked.length === 1 ? 'Your ground is' : `All ${linked.length} grounds are`} live on the Turfigo player app.</span>
      </div>
    )
  }

  return (
    <div className="px-4 pt-4 md:px-6 space-y-2" data-testid="listing-alerts">
      {notLive.map(({ loc, turf }) => {
        const pending = turf.status === 'pending'
        return (
          <div key={loc.id} className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${pending ? 'border-amber-500/30 bg-amber-500/10' : 'border-red-500/30 bg-red-500/10'}`}>
            {pending ? <Clock className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />}
            <div className="min-w-0">
              <p className="font-medium">
                {loc.name}: {pending ? 'waiting for Turfigo approval' : turf.status === 'rejected' ? 'application rejected' : 'paused on the player app'}
              </p>
              <p className="text-muted-foreground text-xs mt-0.5">
                {pending
                  ? 'Players can’t see it yet. We usually review within 1–2 working days.'
                  : turf.statusReason ?? 'Contact Turfigo support to get it live again.'}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
