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

const RouteFallback = () => (
  <div className="min-h-dvh bg-background flex items-center justify-center">
    <div className="w-9 h-9 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
)
import { Toaster } from './components/ui/sonner'
import { supabase } from './lib/supabase'
import { signIn, signOut, getCurrentUser, convertProfileToUser } from './lib/auth'
import { userRoles } from './data/mockData'
import { platformSignIn, platformSignOut } from './platform/store'

function FullApp() {
  const location = useLocation()
  const [currentView, setCurrentView] = useState<'login' | 'dashboard'>('login')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState({
    id: '',
    name: 'Rajesh Patel',
    email: 'admin@gmail.com',
    role: userRoles.TURF_OWNER,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    businessName: 'Elite Sports Complex',
    businessId: 'elite-001',
    permissions: ['all']
  })

  // Check for existing session
  useEffect(() => {
    checkAuthState()
    
    let subscription: any
    try {
      const { data: { subscription: sub } } = supabase.auth.onAuthStateChange(async (event, session) => {
        try {
          if (event === 'SIGNED_IN' && session) {
            const profile = await getCurrentUser()
            if (profile) {
              const user = convertProfileToUser(profile)
              setCurrentUser(user)
              setIsAuthenticated(true)
              setCurrentView('dashboard')
            }
          } else if (event === 'SIGNED_OUT') {
            setIsAuthenticated(false)
            setCurrentView('login')
          }
        } catch (error) {
          console.error('Auth state change error:', error)
        }
        setIsLoading(false)
      })
      subscription = sub
    } catch (error) {
      console.error('Failed to set up auth listener:', error)
      setIsLoading(false)
    }

    return () => {
      if (subscription) {
        subscription.unsubscribe()
      }
    }
  }, [])

  const checkAuthState = async () => {
    try {
      // Check for mock user first for offline / demo speed
      const mockUser = localStorage.getItem('turfigo_mock_user')
      if (mockUser) {
        const profile = JSON.parse(mockUser)
        const user = convertProfileToUser(profile)
        setCurrentUser(user)
        setIsAuthenticated(true)
        setCurrentView('dashboard')
        setIsLoading(false)
        return
      }

      // Try Supabase session
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const profile = await getCurrentUser()
        if (profile) {
          const user = convertProfileToUser(profile)
          setCurrentUser(user)
          setIsAuthenticated(true)
          setCurrentView('dashboard')
          setIsLoading(false)
          return
        }
      }
    } catch (error) {
      console.error('Error checking auth state:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogin = async (credentials: { email: string; password: string; role?: string }) => {
    try {
      const result = await signIn(credentials)
      
      if (result.success && result.user) {
        const user = convertProfileToUser(result.user)
        setCurrentUser(user)
        setIsAuthenticated(true)
        setCurrentView('dashboard')
        localStorage.setItem('turfigo_current_user', JSON.stringify(result.user))
        void platformSignIn(credentials.email, credentials.password)
        return { success: true }
      } else {
        return { success: false, error: result.error || 'Login failed' }
      }
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred' }
    }
  }

  const handleLogout = async () => {
    try {
      await signOut()
      void platformSignOut()
      setIsAuthenticated(false)
      setCurrentView('login')
      localStorage.removeItem('turfigo_current_user')
      localStorage.removeItem('turfigo_mock_user')
    } catch (error) {
      console.error('Error logging out:', error)
    }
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
              {' · '}Own a turf? <a className="text-primary font-medium" href="/partner">List it on Turfigo</a>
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
