import { useEffect, useRef, useState } from 'react'

/** Light haptic tick on supporting devices (Android Chrome; no-op elsewhere). */
export function haptic(ms: number | number[] = 8) {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(ms)
  } catch {
    /* ignore */
  }
}

/** True when launched from the home screen as an installed app. */
export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true
  )
}

export function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

/** Register the service worker (production only) and surface updates. */
export function registerServiceWorker(onUpdate?: (apply: () => void) => void) {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return
  if (!import.meta.env.PROD) return

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        const announce = (worker: ServiceWorker | null) => {
          if (worker && navigator.serviceWorker.controller) {
            onUpdate?.(() => worker.postMessage('SKIP_WAITING'))
          }
        }
        if (reg.waiting) announce(reg.waiting)
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing
          nw?.addEventListener('statechange', () => {
            if (nw.state === 'installed') announce(nw)
          })
        })
      })
      .catch((err) => console.warn('Service worker registration failed', err))

    let reloaded = false
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded) return
      reloaded = true
      window.location.reload()
    })
  })
}

export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

/**
 * Makes in-app navigation behave like a native back stack: every section change
 * pushes a history entry, and the system/browser Back button (or swipe-back)
 * pops to the previous screen instead of leaving the app.
 */
export function useNavHistory<T>(value: T, setValue: (v: T) => void) {
  const current = useRef(JSON.stringify(value))
  const fromPop = useRef(false)
  const first = useRef(true)
  const key = JSON.stringify(value)
  current.current = key

  useEffect(() => {
    const st = window.history.state ?? {}
    if (first.current) {
      first.current = false
      window.history.replaceState({ ...st, __nav: value }, '')
      return
    }
    if (fromPop.current) {
      fromPop.current = false
      return
    }
    if (JSON.stringify(st.__nav) === key) return
    window.history.pushState({ ...st, __nav: value }, '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const nav = e.state?.__nav
      if (nav === undefined) return
      if (JSON.stringify(nav) === current.current) return
      fromPop.current = true
      setValue(nav as T)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
