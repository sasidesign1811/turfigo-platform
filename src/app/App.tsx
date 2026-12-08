'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Navigate, useLocation } from 'react-router'
import { MainLayout } from './components/layout/MainLayout'
import { LoginScreen } from './components/screens/LoginScreen'
import { InstallPrompt } from './components/common/PwaChrome'

// Route-level code splitting: phones only download what the current screen needs
const PublicBookingPage = React.lazy(() =>
  import('./components/public/PublicBookingPage').then(m => ({ default: m.PublicBookingPage }))
)
const MasterApp = React.lazy(() => import('./master/MasterApp').then(m => ({ default: m.MasterApp })))
const CustomerApp = React.lazy(() => import('./customer/CustomerApp').then(m => ({ default: m.CustomerApp })))
const PartnerApply = React.lazy(() => import('./customer/PartnerApply').then(m => ({ default: m.PartnerApply })))
const OwnerJoin = React.lazy(() => import('./components/screens/OwnerJoin').then(m => ({ default: m.OwnerJoin })))

const RouteFallback = () => (
  <div className="min-h-dvh bg-background flex items-center justify-center">
    <div className="w-9 h-9 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
)
import { Toaster } from './components/ui/sonner'
import { signIn, signOut, getCurrentUser, convertProfileToUser, type AuthResponse, type OwnerGate } from './lib/auth'
import { userRoles } from './data/mockData'
import { hydrate } from './platform/store'
import { db } from './platform/db'
import { OwnerGateScreen } from './components/screens/OwnerGateScreen'

function FullApp() {
  const location = useLocation()
  const [currentView, setCurrentView] = useState<'login' | 'dashboard'>('login')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [gate, setGate] = useState<OwnerGate | null>(null)
  const [currentUser, setCurrentUser] = useState({
    id: '',
    name: '',
    email: '',
    role: userRoles.TURF_OWNER,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    businessName: '',
    businessId: '',
    permissions: ['all']
  })

  const applyAuth = (r: AuthResponse | null) => {
    if (r?.success && r.user) {
      setCurrentUser(convertProfileToUser(r.user))
      setGate(null)
      setIsAuthenticated(true)
      setCurrentView('dashboard')
      void hydrate()
    } else {
      setGate(r?.success && r.gate ? r.gate : null)
      setIsAuthenticated(false)
      setCurrentView('login')
    }
  }

  const restore = async () => {
    try { applyAuth(await getCurrentUser()) }
    catch (error) { console.error('Error checking auth state:', error) }
    finally { setIsLoading(false) }
  }

  // Restore a saved session; drop back to sign-in if it ends (sign-out, expiry)
  useEffect(() => {
    void restore()
    const { data: { subscription } } = db.auth.onAuthStateChange(event => { if (event === 'SIGNED_OUT') applyAuth(null) })
    return () => subscription.unsubscribe()
  }, [])

  const handleLogin = async (credentials: { email: string; password: string }) => {
    try {
      const result = await signIn(credentials)
      if (!result.success) return { success: false, error: result.error || 'Login failed' }
      applyAuth(result)
      return { success: true }
    } catch {
      return { success: false, error: 'An unexpected error occurred' }
    }
  }

  const handleLogout = async () => {
    await signOut()
    void hydrate()
    applyAuth(null)
  }

  // Turf owners open their personal invite link here (created in the Master console)
  if (location.pathname.startsWith('/join')) {
    return (
      <div className="min-h-dvh bg-background">
        <React.Suspense fallback={<RouteFallback />}>
          <OwnerJoin />
        </React.Suspense>
        <Toaster position="top-center" richColors closeButton />
      </div>
    )
  }

  // Master console (internal: Sasi + staff). /superadmin is kept as an alias.
  if (location.pathname.startsWith('/superadmin')) {
    return <Navigate to="/master" replace />
  }
  if (location.pathname.startsWith('/master')) {
    return (
      <div className="min-h-dvh bg-background">
        <React.Suspense fallback={<RouteFallback />}>
          <MasterApp />
        </React.Suspense>
        <Toaster position="top-center" richColors closeButton />
      </div>
    )
  }

  // Customer app: find turfs near you and book (movie-ticket style)
  if (location.pathname.startsWith('/explore')) {
    return (
      <div className="min-h-dvh bg-background">
        <React.Suspense fallback={<RouteFallback />}>
          <CustomerApp />
        </React.Suspense>
        <Toaster position="top-center" richColors closeButton />
      </div>
    )
  }

  // Turf owners apply to list their turf (lands in the Master approval queue)
  if (location.pathname.startsWith('/partner')) {
    return (
      <div className="min-h-dvh bg-background">
        <React.Suspense fallback={<RouteFallback />}>
          <PartnerApply />
        </React.Suspense>
        <Toaster position="top-center" richColors closeButton />
      </div>
    )
  }

  // Public Booking Route (Flow A): matches /book or /book/* or /public
  if (location.pathname.startsWith('/book') || location.pathname.startsWith('/public')) {
    return (
      <div className="min-h-dvh bg-background">
        <React.Suspense fallback={<RouteFallback />}>
          <PublicBookingPage />
        </React.Suspense>
        <Toaster position="top-right" richColors closeButton />
      </div>
    )
  }

  // Show loading spinner
  if (isLoading) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-9 h-9 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-muted-foreground text-sm font-medium">Launching Turfigo OS...</p>
        </div>
      </div>
    )
  }

  if (gate) {
    return <OwnerGateScreen gate={gate} onSignOut={handleLogout} onRecheck={() => void restore()} />
  }

  return (
    <div className="min-h-dvh bg-background">
      <AnimatePresence mode="wait">
        {(!isAuthenticated || currentView === 'login') ? (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
          >
            <LoginScreen onLogin={handleLogin} />
            <p className="text-center text-xs text-muted-foreground pb-6 -mt-2">
              Looking to book a turf? <a className="text-primary font-medium" href="/explore">Open the player app</a>
              {' · '}New turf owner? Ask Turfigo for your personal invite link.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            <MainLayout 
              currentUser={currentUser}
              onLogout={handleLogout}
            />
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Global Toast Notifications */}
      <Toaster 
        position="top-right"
        expand={false}
        richColors
        closeButton
      />
    </div>
  )
}

/**
 * One codebase, three deployments. Set VITE_SURFACE in the Vercel project:
 *   customer -> player app only (opens /explore, plus /partner for turf owners applying)
 *   master   -> Master console only (opens /master)
 *   (unset)  -> everything, the owner app at / (default)
 */
const SURFACE = import.meta.env.VITE_SURFACE as 'customer' | 'master' | undefined

function SurfaceApp() {
  const { pathname } = useLocation()
  if (SURFACE === 'master') {
    if (!pathname.startsWith('/master')) return <Navigate to="/master" replace />
    return (
      <div className="min-h-dvh bg-background">
        <React.Suspense fallback={<RouteFallback />}><MasterApp /></React.Suspense>
        <Toaster position="top-center" richColors closeButton />
      </div>
    )
  }
  const isPartner = pathname.startsWith('/partner')
  if (!pathname.startsWith('/explore') && !isPartner) return <Navigate to="/explore" replace />
  return (
    <div className="min-h-dvh bg-background">
      <React.Suspense fallback={<RouteFallback />}>{isPartner ? <PartnerApply /> : <CustomerApp />}</React.Suspense>
      <Toaster position="top-center" richColors closeButton />
    </div>
  )
}

export default function App() {
  return SURFACE === 'customer' || SURFACE === 'master' ? <SurfaceApp /> : <FullApp />
}
