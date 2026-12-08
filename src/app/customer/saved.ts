import { useCallback, useEffect, useState } from 'react'

const KEY = 'turfigo_saved_turfs'
const read = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : [] } catch { return [] } }
const listeners = new Set<() => void>()

/** Bookmarked turfs. Stored on this device for now (a `saved_turfs` table would sync them across devices). */
export function useSaved() {
  const [ids, setIds] = useState<string[]>(read)
  useEffect(() => {
    const f = () => setIds(read())
    listeners.add(f)
    window.addEventListener('storage', f)
    return () => { listeners.delete(f); window.removeEventListener('storage', f) }
  }, [])
  const toggle = useCallback((id: string) => {
    const cur = read()
    const next = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* ignore */ }
    listeners.forEach(l => l())
  }, [])
  return { ids, has: (id: string) => ids.includes(id), toggle }
}
