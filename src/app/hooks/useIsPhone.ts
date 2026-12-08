import { useEffect, useState } from 'react'

const QUERY = '(max-width: 639px)'

/** True on phone-width screens (<640px). Charts use it to drop dots, rotated labels and wide margins. */
export function useIsPhone(): boolean {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(QUERY).matches)
  useEffect(() => {
    const m = window.matchMedia(QUERY)
    const on = () => setPhone(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return phone
}
