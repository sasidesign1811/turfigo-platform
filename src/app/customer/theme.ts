import { useCallback, useEffect, useState } from 'react'
import type { CoverTheme, Turf } from '../platform/types'
import { distanceKm } from '../platform/utils'

export const COVER: Record<CoverTheme, string> = {
  emerald: 'from-emerald-500 via-emerald-600 to-teal-800',
  royal: 'from-blue-500 via-indigo-600 to-blue-900',
  sunset: 'from-orange-400 via-rose-500 to-fuchsia-700',
  violet: 'from-violet-500 via-purple-600 to-indigo-900',
  ocean: 'from-cyan-400 via-sky-600 to-blue-900',
  crimson: 'from-rose-500 via-red-600 to-red-900',
}

export const SPORT_EMOJI: Record<string, string> = {
  Football: '⚽', Cricket: '🏏', Badminton: '🏸', Basketball: '🏀', Tennis: '🎾', Pickleball: '🏓',
  Volleyball: '🏐', Hockey: '🏑', Swimming: '🏊',
}
export const sportEmoji = (s: string) => SPORT_EMOJI[s] ?? '🏟️'
export const turfEmoji = (t: Turf) => sportEmoji(t.sports[0] ?? '')

export interface Coords { lat: number; lng: number }
const LOC_KEY = 'turfigo_user_loc'

/** "Near me": browser geolocation with a remembered result. Falls back gracefully when denied. */
export function useUserLocation() {
  const [coords, setCoords] = useState<Coords | null>(() => {
    try { return JSON.parse(localStorage.getItem(LOC_KEY) || 'null') } catch { return null }
  })
  const [status, setStatus] = useState<'idle' | 'asking' | 'denied' | 'unavailable'>('idle')

  const request = useCallback(() => {
    if (!('geolocation' in navigator)) { setStatus('unavailable'); return }
    setStatus('asking')
    navigator.geolocation.getCurrentPosition(
      pos => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setCoords(c)
        setStatus('idle')
        try { localStorage.setItem(LOC_KEY, JSON.stringify(c)) } catch { /* ignore */ }
      },
      () => setStatus('denied'),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 5 * 60 * 1000 },
    )
  }, [])

  const clear = useCallback(() => { setCoords(null); try { localStorage.removeItem(LOC_KEY) } catch { /* ignore */ } }, [])

  // Ask on first visit only if permission was already granted (never surprise-prompt)
  useEffect(() => {
    if (coords || !('permissions' in navigator)) return
    ;(navigator as any).permissions.query({ name: 'geolocation' }).then((p: PermissionStatus) => {
      if (p.state === 'granted') request()
    }).catch(() => { /* ignore */ })
  }, [coords, request])

  return { coords, status, request, clear }
}

export function turfDistance(t: Turf, c: Coords | null) {
  if (!c || t.lat === null || t.lng === null) return null
  return distanceKm(c.lat, c.lng, t.lat, t.lng)
}
