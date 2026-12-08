import React from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router'
import { Bookmark, Home, Ticket, User } from 'lucide-react'
import { InstallPrompt, OfflineBanner } from '../components/common/PwaChrome'
import { cn } from '../components/ui/utils'
import { haptic } from '../lib/native'
import { HomeScreen } from './HomeScreen'
import { TurfScreen } from './TurfScreen'
import { SavedScreen } from './SavedScreen'
import { BookingsScreen, PolicyScreen, ProfileScreen } from './AccountScreens'
import { Splash, usePlayerTheme } from './BrandMark'
import { usePlatform } from '../platform/store'

const TABS = [
  { to: '/explore', label: 'Home', icon: Home, match: (p: string) => p === '/explore' || p === '/explore/' },
  { to: '/explore/bookings', label: 'Bookings', icon: Ticket, match: (p: string) => p.startsWith('/explore/bookings') },
  { to: '/explore/saved', label: 'Saved', icon: Bookmark, match: (p: string) => p.startsWith('/explore/saved') },
  { to: '/explore/me', label: 'Profile', icon: User, match: (p: string) => p.startsWith('/explore/me') || p.startsWith('/explore/policy') },
]

export const CustomerApp: React.FC = () => {
  usePlayerTheme()
  const { pathname } = useLocation()
  const nav = useNavigate()
  const onTurf = pathname.startsWith('/explore/t/')
  const loaded = usePlatform().loaded
  if (!loaded) return <Splash />

  return (
    <div className="min-h-dvh bg-background">
      <OfflineBanner />
      <div className="mx-auto max-w-2xl min-h-dvh">
        <Routes>
          <Route path="/explore" element={<HomeScreen />} />
          <Route path="/explore/t/:slug" element={<TurfScreen />} />
          <Route path="/explore/bookings" element={<BookingsScreen />} />
          <Route path="/explore/saved" element={<SavedScreen />} />
          <Route path="/explore/me" element={<ProfileScreen />} />
          <Route path="/explore/policy" element={<PolicyScreen />} />
          <Route path="*" element={<Navigate to="/explore" replace />} />
        </Routes>
        {!onTurf && <div className="h-[calc(5rem+env(safe-area-inset-bottom))]" />}
      </div>

      {!onTurf && (
        <nav className="fixed inset-x-0 bottom-0 z-40 bg-primary text-primary-foreground pb-[env(safe-area-inset-bottom)]" aria-label="Customer tabs">
          <div className="mx-auto max-w-2xl flex">
            {TABS.map(t => {
              const active = t.match(pathname)
              return (
                <button key={t.to} onClick={() => { haptic(); nav(t.to) }} className={cn('relative flex-1 flex flex-col items-center justify-center gap-1 min-h-[64px] text-[11px] font-medium', active ? 'text-white' : 'text-white/75')} aria-current={active ? 'page' : undefined}>
                  {active && <span className="absolute top-0 h-[3px] w-9 rounded-b-full bg-white" aria-hidden />}
                  <t.icon className={cn('w-[22px] h-[22px]', active && t.to.endsWith('saved') && 'fill-white')} />{t.label}
                </button>
              )
            })}
          </div>
        </nav>
      )}
      {!onTurf && <InstallPrompt />}
    </div>
  )
}
