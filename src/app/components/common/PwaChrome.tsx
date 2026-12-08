import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Download, Share, PlusSquare, WifiOff, X } from 'lucide-react'
import { isIOS, isStandalone, useOnlineStatus } from '../../lib/native'

const DISMISS_KEY = 'turfigo_install_dismissed_at'
const DISMISS_DAYS = 7

function recentlyDismissed() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0)
    return at && Date.now() - at < DISMISS_DAYS * 86400000
  } catch {
    return false
  }
}

/** Shows a native "Install app" banner (Android/desktop Chrome) or Add-to-Home-Screen steps (iOS). */
export const InstallPrompt: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [deferred, setDeferred] = useState<any>(null)
  const [show, setShow] = useState(false)
  const ios = isIOS()

  useEffect(() => {
    if (isStandalone() || recentlyDismissed()) return

    const onPrompt = (e: Event) => {
      e.preventDefault()
      setDeferred(e)
      setShow(true)
    }
    const onInstalled = () => setShow(false)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)

    // iOS never fires beforeinstallprompt; show instructions after a short delay
    let t: ReturnType<typeof setTimeout> | undefined
    if (ios) t = setTimeout(() => setShow(true), 4000)

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
      if (t) clearTimeout(t)
    }
  }, [ios])

  const dismiss = () => {
    setShow(false)
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {
      /* ignore */
    }
  }

  const install = async () => {
    if (!deferred) return
    deferred.prompt()
    await deferred.userChoice.catch(() => undefined)
    setDeferred(null)
    setShow(false)
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          role="dialog"
          aria-label="Install Turfigo"
          className={`fixed inset-x-3 z-[60] rounded-2xl border border-border bg-card p-3.5 shadow-2xl bottom-[calc(5.25rem+env(safe-area-inset-bottom))] lg:bottom-6 lg:left-auto lg:right-6 lg:w-96 ${className}`}
        >
          <div className="flex items-start gap-3">
            <img src="/icons/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-tight">Install Turfigo</p>
              {ios ? (
                <p className="mt-1 text-xs leading-snug text-muted-foreground">
                  Tap <Share className="inline h-3.5 w-3.5 -mt-0.5" /> Share, then{' '}
                  <PlusSquare className="inline h-3.5 w-3.5 -mt-0.5" /> <b>Add to Home Screen</b> for the full-screen app.
                </p>
              ) : (
                <p className="mt-1 text-xs leading-snug text-muted-foreground">
                  Full-screen app, faster launch and works offline.
                </p>
              )}
            </div>
            <button
              onClick={dismiss}
              aria-label="Dismiss"
              className="-m-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground active:bg-muted"
            >
              <X size={16} />
            </button>
          </div>
          {!ios && (
            <button
              onClick={install}
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground active:scale-[0.98]"
            >
              <Download size={16} /> Install app
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Slim status banner shown while the device is offline. */
export const OfflineBanner: React.FC = () => {
  const online = useOnlineStatus()
  return (
    <AnimatePresence>
      {!online && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          role="status"
          className="fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-2 bg-amber-500 px-3 pb-1.5 pt-[calc(0.375rem+env(safe-area-inset-top))] text-xs font-semibold text-black"
        >
          <WifiOff size={13} /> You're offline. Showing saved data.
        </motion.div>
      )}
    </AnimatePresence>
  )
}
