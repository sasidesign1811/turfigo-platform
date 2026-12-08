import React, { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Activity, AlertCircle, Building2, CalendarCheck, ClipboardCheck, Eye, EyeOff, Gauge, Grid2X2, IndianRupee, Loader2, LogOut, ShieldCheck, UserCheck, Users
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '../components/ui/sheet'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog'
import { PullToRefresh } from '../components/common/PullToRefresh'
import { InstallPrompt, OfflineBanner } from '../components/common/PwaChrome'
import { cn } from '../components/ui/utils'
import { haptic, useNavHistory } from '../lib/native'
import type { MasterUser } from '../platform/types'
import {
  canAccess, changeOwnPassword, currentMasterUser, masterLogin, masterLogout, platformMetrics, ROLE_LABEL, refreshFromStorage, usePlatform, verifyMasterSession,
  type MasterSection,
} from '../platform/store'
import { OverviewScreen } from './OverviewScreen'
import { OwnersScreen } from './OwnersScreen'
import { ApprovalsScreen } from './ApprovalsScreen'
import { fetchOwners } from '../platform/owners'
import { OwnerDetail } from './OwnerDetail'
import { TurfsScreen } from './TurfsScreen'
import { FinanceScreen } from './FinanceScreen'
import { BookingsScreen } from './BookingsScreen'
import { TeamScreen } from './TeamScreen'
import { ActivityScreen } from './ActivityScreen'


const NAV: { id: MasterSection; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Overview', icon: Gauge },
  { id: 'approvals', label: 'Approvals', icon: ClipboardCheck },
  { id: 'owners', label: 'Owners', icon: UserCheck },
  { id: 'turfs', label: 'Turfs', icon: Building2 },
  { id: 'finance', label: 'Finance', icon: IndianRupee },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'activity', label: 'Activity', icon: Activity },
]

export const MasterApp: React.FC = () => {
  const [user, setUser] = useState<MasterUser | null>(() => currentMasterUser())
  const loaded = usePlatform().loaded
  // Confirm the saved session is still valid and the role is current; the database enforces access either way
  useEffect(() => { if (currentMasterUser()) verifyMasterSession().then(u => setUser(u)) }, [])
  if (!user) return <MasterLogin onLogin={setUser} />
  if (!loaded) return <div className="min-h-dvh flex items-center justify-center"><div className="w-9 h-9 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
  return <MasterShell user={user} onLogout={() => { masterLogout(); setUser(null) }} />
}

const MasterLogin: React.FC<{ onLogin: (u: MasterUser) => void }> = ({ onLogin }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const r = await masterLogin(email, password)
    setLoading(false)
    if (r.ok) onLogin(r.user!)
    else setError(r.error ?? 'Sign-in failed')
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4 pt-[max(1rem,env(safe-area-inset-top))]">
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/10 p-6 text-white shadow-2xl"
      >
        <div className="w-12 h-12 rounded-xl bg-[#104DE8] flex items-center justify-center mb-4"><ShieldCheck className="w-6 h-6" /></div>
        <h1 className="text-2xl font-bold">Turfigo Master</h1>
        <p className="text-sm text-white/60 mt-1 mb-5">Internal access only. All activity is logged.</p>

        <div className="space-y-3">
          <div>
            <Label htmlFor="mail" className="text-white/80">Email</Label>
            <Input id="mail" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className="bg-white/10 border-white/15 text-white placeholder:text-white/40" placeholder="you@company.com" required />
          </div>
          <div>
            <Label htmlFor="pw" className="text-white/80">Password</Label>
            <div className="relative">
              <Input id="pw" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="bg-white/10 border-white/15 text-white pr-10" required />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60">
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {error && <p role="alert" className="flex items-center gap-2 text-sm text-red-300"><AlertCircle className="w-4 h-4 shrink-0" />{error}</p>}
          <Button type="submit" disabled={loading} className="w-full bg-[#104DE8] hover:bg-[#0A2FB4] text-white h-11">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign in'}
          </Button>
        </div>

      </motion.form>
    </div>
  )
}

interface Nav { section: MasterSection; filter?: string }

const MasterShell: React.FC<{ user: MasterUser; onLogout: () => void }> = ({ user, onLogout }) => {
  const s = usePlatform()
  const allowed = NAV.filter(n => canAccess(user.role, n.id))
  const [nav, setNav] = useState<Nav>({ section: 'overview' })
  const [moreOpen, setMoreOpen] = useState(false)
  const [pwOpen, setPwOpen] = useState(false)
  useNavHistory(nav, setNav)

  const go = useCallback((section: MasterSection, filter?: string) => {
    haptic()
    setNav({ section, filter })
    setMoreOpen(false)
  }, [])

  const pending = platformMetrics(s).pending
  // Owner applications live outside the turf store, so the Approvals badge counts them separately
  const [pendingOwners, setPendingOwners] = useState(0)
  const section = canAccess(user.role, nav.section) ? nav.section : 'overview'
  useEffect(() => {
    if (!canAccess(user.role, 'approvals')) return
    let live = true
    fetchOwners().then(r => { if (live && !r.error) setPendingOwners(r.owners.filter(o => o.status === 'pending').length) })
    return () => { live = false }
  }, [user.role, section])
  const badge = (id: MasterSection) =>
    id === 'turfs' && canAccess(user.role, 'turfs') ? pending
    : id === 'approvals' && canAccess(user.role, 'approvals') ? pending + pendingOwners
    : 0
  const title = NAV.find(n => n.id === section)?.label ?? ''

  // Phone tab bar: up to 4 primary tabs + More
  const primary = allowed.slice(0, allowed.length > 5 ? 4 : allowed.length)
  const overflow = allowed.slice(primary.length)

  const content = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={section + (nav.filter ?? '')} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
        {section === 'overview' && <OverviewScreen user={user} go={go} />}
        {section === 'approvals' && <ApprovalsScreen user={user} go={go} />}
        {section === 'owners' && (nav.filter
          ? <OwnerDetail user={user} ownerId={nav.filter} onBack={() => go('owners')} onOpenTurf={id => go('turfs', id)} />
          : <OwnersScreen user={user} onOpen={id => go('owners', id)} />)}
        {section === 'turfs' && <TurfsScreen user={user} initialFilter={nav.filter} />}
        {section === 'finance' && <FinanceScreen user={user} initialFilter={nav.filter} />}
        {section === 'bookings' && <BookingsScreen user={user} />}
        {section === 'team' && <TeamScreen user={user} />}
        {section === 'activity' && <ActivityScreen user={user} />}
      </motion.div>
    </AnimatePresence>
  )

  return (
    <div className="flex h-app bg-background overflow-hidden">
      <OfflineBanner />
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r bg-card">
        <div className="px-5 py-5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#104DE8] text-white flex items-center justify-center"><ShieldCheck className="w-5 h-5" /></div>
          <div><p className="font-bold leading-tight">Turfigo Master</p><p className="text-xs text-muted-foreground">Control tower</p></div>
        </div>
        <nav className="px-3 space-y-1 flex-1" aria-label="Master navigation">
          {allowed.map(n => (
            <button key={n.id} onClick={() => go(n.id)} className={cn('w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition', section === n.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground')}>
              <n.icon className="w-4.5 h-4.5" />
              <span className="flex-1 text-left">{n.label}</span>
              {badge(n.id) > 0 && <span className="text-[11px] font-bold rounded-full bg-amber-500 text-white px-1.5 min-w-5 text-center">{badge(n.id)}</span>}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t space-y-2">
          <div className="text-sm"><p className="font-semibold truncate">{user.name}</p><p className="text-xs text-muted-foreground truncate">{ROLE_LABEL[user.role]}</p></div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={() => setPwOpen(true)}>Password</Button>
            <Button variant="outline" size="sm" className="flex-1" onClick={onLogout}><LogOut className="w-4 h-4" />Sign out</Button>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="shrink-0 border-b bg-card/85 backdrop-blur-xl pt-[env(safe-area-inset-top)] lg:hidden">
          <div className="h-14 px-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5"><div className="w-8 h-8 rounded-lg bg-[#104DE8] text-white flex items-center justify-center"><ShieldCheck className="w-4 h-4" /></div><h1 className="font-bold text-lg">{title}</h1></div>
            <span className="text-xs text-muted-foreground">{user.name}</span>
          </div>
        </header>

        <PullToRefresh
          onRefresh={async () => { await refreshFromStorage(); toast.success('Up to date') }}
          scrollResetKey={section}
          className="flex-1 min-h-0 pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-0"
        >
          <main className="w-full p-4 sm:p-6 lg:p-8 2xl:px-12">{content}</main>
        </PullToRefresh>
      </div>

      {/* Phone tab bar */}
      <nav className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]" aria-label="Master tabs">
        <div className="flex">
          {primary.map(n => (
            <button key={n.id} onClick={() => go(n.id)} className={cn('relative flex-1 flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium', section === n.id ? 'text-primary' : 'text-muted-foreground')}>
              <n.icon className="w-5 h-5" />{n.label}
              {badge(n.id) > 0 && <span className="absolute top-1 left-1/2 ml-2 text-[10px] font-bold rounded-full bg-amber-500 text-white px-1.5">{badge(n.id)}</span>}
            </button>
          ))}
          <button onClick={() => { haptic(); setMoreOpen(true) }} className={cn('flex-1 flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium', overflow.some(o => o.id === section) ? 'text-primary' : 'text-muted-foreground')}>
            <Grid2X2 className="w-5 h-5" />More
          </button>
        </div>
      </nav>
      <InstallPrompt />

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl pb-[env(safe-area-inset-bottom)]">
          <SheetTitle className="px-5 pt-5">More</SheetTitle>
          <SheetDescription className="sr-only">Other sections and account actions</SheetDescription>
          <div className="p-3 space-y-1">
            {overflow.map(n => (
              <button key={n.id} onClick={() => go(n.id)} className="w-full flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent"><n.icon className="w-5 h-5" />{n.label}</button>
            ))}
            <button onClick={() => { setMoreOpen(false); setPwOpen(true) }} className="w-full flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-accent"><ShieldCheck className="w-5 h-5" />Change password</button>
            <button onClick={onLogout} className="w-full flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-500 hover:bg-accent"><LogOut className="w-5 h-5" />Sign out ({user.name})</button>
          </div>
        </SheetContent>
      </Sheet>

      <PasswordDialog user={user} open={pwOpen} onOpenChange={setPwOpen} />
    </div>
  )
}

const PasswordDialog: React.FC<{ user: MasterUser; open: boolean; onOpenChange: (o: boolean) => void }> = ({ user, open, onOpenChange }) => {
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  useEffect(() => { if (!open) { setCur(''); setNext('') } }, [open])
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader><DialogTitle>Change password</DialogTitle><DialogDescription>Use at least 8 characters.</DialogDescription></DialogHeader>
        <div className="space-y-3">
          <div><Label htmlFor="cp-cur">Current password</Label><Input id="cp-cur" type="password" autoComplete="current-password" value={cur} onChange={e => setCur(e.target.value)} /></div>
          <div><Label htmlFor="cp-new">New password</Label><Input id="cp-new" type="password" autoComplete="new-password" value={next} onChange={e => setNext(e.target.value)} /></div>
          <Button className="w-full" onClick={async () => {
            const r = await changeOwnPassword(user.id, cur, next)
            if (r.ok) { toast.success('Password changed'); onOpenChange(false) } else toast.error(r.error)
          }}>Update password</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

