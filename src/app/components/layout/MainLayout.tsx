import React, { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'motion/react'
import { Bell, Search, Settings, ChevronDown, Sun, Moon, Menu, ExternalLink, MapPin, Building2, CheckCircle2, Plus } from 'lucide-react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar'
import { Badge } from '../ui/badge'
import { Sheet, SheetContent, SheetTitle } from '../ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { Sidebar } from '../common/Sidebar'
import { PullToRefresh } from '../common/PullToRefresh'
import { InstallPrompt, OfflineBanner } from '../common/PwaChrome'
import { useNavHistory } from '../../lib/native'
import { BottomNavigation } from '../common/BottomNavigation'
import { AddGroundDialog } from '../common/AddGroundDialog'
import { ListingStatusBanner } from '../common/ListingStatusBanner'
import { PlatformBridge } from '../common/PlatformBridge'
import { useTurfigoStore } from '../../context/TurfigoStore'
import { DashboardOverview } from '../screens/DashboardOverview'
import { BookingCalendar } from '../screens/BookingCalendar'
import { CustomerManagement } from '../screens/CustomerManagement'
import { StaffManagementScreen } from '../screens/StaffManagementScreen'
import { FinancialReports } from '../screens/FinancialReports'
import { AnalyticsDashboard } from '../screens/AnalyticsDashboard'
import { BusinessSettings } from '../screens/BusinessSettings'
import { NotificationCenter } from '../screens/NotificationCenter'
import { EventsScreen } from '../screens/EventsScreen'
import { BillingSubscription } from '../screens/BillingSubscription'
import { AddGroundPage } from '../screens/AddGroundPage'
import { BookingLinkManager } from '../screens/BookingLinkManager'
import { ManagerDashboard } from '../screens/ManagerDashboard'
import { GroundStaffDashboard } from '../screens/GroundStaffDashboard'
import { userRoles } from '../../data/mockData'

interface MainLayoutProps {
  currentUser: {
    id: string
    name: string
    email: string
    role: string
    avatar?: string
    businessName?: string
    businessId?: string
    permissions?: string[]
  }
  onLogout: () => void
}

export const MainLayout: React.FC<MainLayoutProps> = ({ currentUser, onLogout }) => {
  const { 
    notifications: storeNotifications, 
    venue,
    locations,
    activeLocationId,
    setActiveLocationId,
    activeVenue
  } = useTurfigoStore()
  
  const unreadCount = storeNotifications.filter(n => !n.read).length
  const [activeSection, setActiveSection] = useState('overview')
  const [refreshKey, setRefreshKey] = useState(0)
  // System Back / swipe-back walks the in-app screen stack instead of leaving the app
  useNavHistory(activeSection, setActiveSection)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isAddGroundOpen, setIsAddGroundOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchExpanded, setIsSearchExpanded] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('turfigo_theme') === 'dark' ||
      (!('turfigo_theme' in localStorage) && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  })

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDarkMode])

  const handleThemeToggle = () => {
    setIsDarkMode(prev => {
      const next = !prev
      if (next) {
        document.documentElement.classList.add('dark')
        localStorage.setItem('turfigo_theme', 'dark')
      } else {
        document.documentElement.classList.remove('dark')
        localStorage.setItem('turfigo_theme', 'light')
      }
      return next
    })
  }

  // Content renderer based on active section
  const renderContent = () => {
    const baseProps = {
      currentUser,
      onNavigate: setActiveSection,
      searchQuery
    }

    switch (activeSection) {
      case 'overview':
        if (currentUser.role === userRoles.MANAGER) {
          return <ManagerDashboard {...baseProps} />
        }
        return <DashboardOverview {...baseProps} />

      case 'booking-links':
        return <BookingLinkManager section={activeSection} {...baseProps} />
      
      case 'calendar':
      case 'bookings':
      case 'today-bookings':
      case 'add-booking':
      case 'recurring-bookings':
        return <BookingCalendar section={activeSection} {...baseProps} />
      
      case 'customers':
      case 'customer-insights':
      case 'customer-analytics':
        return <CustomerManagement section={activeSection} {...baseProps} />
      
      case 'staff':
      case 'staff-management':
      case 'staff-schedules':
      case 'staff-performance':
      case 'staff-payroll':
      case 'staff-attendance':
      case 'staff-training':
        return <StaffManagementScreen section={activeSection} {...baseProps} />
      
      case 'financial-reports':
      case 'revenue-analytics':
      case 'expense-tracking':
      case 'profit-loss':
      case 'payment-reports':
      case 'financial-forecasting':
        return <FinancialReports section={activeSection} {...baseProps} />
      
      case 'analytics':
      case 'business-analytics':
      case 'occupancy-reports':
      case 'customer-trends':
        return <AnalyticsDashboard section={activeSection} {...baseProps} />
      
      case 'settings':
      case 'business-settings':
      case 'integrations':
      case 'security':
        return <BusinessSettings section={activeSection} {...baseProps} />
      
      case 'billing':
        return <BillingSubscription {...baseProps} />
      
      case 'notifications':
        return <NotificationCenter {...baseProps} />
      
      case 'events':
      case 'tournaments':
      case 'community-programs':
      case 'event-calendar':
      case 'event-analytics':
      case 'participant-management':
        return <EventsScreen section={activeSection} {...baseProps} />
      
      case 'add-ground':
        return (
          <AddGroundPage 
            onBack={() => setActiveSection('overview')}
            onComplete={(newLocationId) => {
              setActiveLocationId(newLocationId)
              setActiveSection('calendar')
            }}
          />
        )
      
      case 'schedule':
        return <GroundStaffDashboard {...baseProps} />
      
      default:
        return <DashboardOverview {...baseProps} />
    }
  }

  return (
    <div className="flex h-app bg-background overflow-hidden relative">
      <OfflineBanner />
      {/* Desktop Sidebar (Hidden on mobile) */}
      <aside className="hidden md:block w-64 flex-shrink-0 h-full border-r border-border">
        <Sidebar
          currentUser={currentUser}
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          onLogout={onLogout}
          collapsed={false}
          onToggleCollapse={() => {}}
        />
      </aside>

      {/* Mobile Drawer (Accessible via hamburger menu & bottom nav 'Menu' tab) */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent side="left" className="p-0 w-72 max-w-[85vw] border-r border-border bg-card">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <Sidebar
            currentUser={currentUser}
            activeSection={activeSection}
            onSectionChange={(section) => {
              setActiveSection(section)
              setIsMobileMenuOpen(false)
            }}
            onLogout={onLogout}
            collapsed={false}
            onToggleCollapse={() => {}}
            onCloseMobile={() => setIsMobileMenuOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="shrink-0 bg-card/90 backdrop-blur-xl border-b border-border z-20 pt-[env(safe-area-inset-top)] md:pt-0"><div className="h-14 sm:h-16 flex items-center justify-between px-3 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
            {/* Mobile Hamburger Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(true)}
              className="hidden flex-shrink-0 h-9 w-9 text-muted-foreground hover:text-foreground"
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </Button>

            {/* Mobile App Brand Badge */}
            <div 
              onClick={() => setActiveSection('overview')}
              className="hidden flex-shrink-0 cursor-pointer"
            >
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-primary-foreground text-sm shadow-sm">
                T
              </div>
              <span className="font-bold text-foreground text-base tracking-tight hidden xs:inline">Turfigo</span>
            </div>

            {/* Multi-Location Ground Switcher (Select individual grounds) */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-9 gap-1.5 px-2.5 sm:px-3 text-xs font-semibold bg-background border-border/70 hover:bg-muted/60 transition-all flex-shrink-0"
                  title="Switch between turf ground locations"
                >
                  <MapPin size={14} className="text-primary flex-shrink-0" />
                  <span className="max-w-[46vw] sm:max-w-[170px] md:max-w-[210px] truncate">
                    {activeVenue?.name || activeVenue?.shortName || 'Turfigo Arena Anna Nagar'}
                  </span>
                  <ChevronDown size={13} className="text-muted-foreground opacity-60 flex-shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-72">
                <DropdownMenuLabel className="text-xs text-muted-foreground font-medium flex items-center justify-between">
                  <span>Switch Ground</span>
                  <span className="text-[10px] text-muted-foreground">{(locations || []).length} Grounds</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {(locations || []).map(loc => (
                  <DropdownMenuItem 
                    key={loc.id} 
                    onClick={() => setActiveLocationId(loc.id)} 
                    className="flex items-center justify-between cursor-pointer py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-blue-600">
                        <MapPin size={14} />
                      </div>
                      <div>
                        <div className="font-medium text-xs text-foreground">{loc.name}</div>
                        <div className="text-[11px] text-muted-foreground">{loc.area} • {(loc.courts || []).length} Courts</div>
                      </div>
                    </div>
                    {activeLocationId === loc.id && (
                      <Badge className="text-[10px] h-4 px-1.5 bg-primary/20 text-primary border-0 font-semibold">Active</Badge>
                    )}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => setActiveSection('add-ground')}
                  className="flex items-center gap-2.5 cursor-pointer py-2.5 text-primary hover:text-primary font-medium text-xs focus:bg-primary/10 focus:text-primary"
                >
                  <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center text-primary">
                    <Plus size={14} />
                  </div>
                  <div>
                    <div className="font-semibold text-xs text-primary">Add New Ground</div>
                    <div className="text-[10px] text-muted-foreground">Setup new location, courts & rates</div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Search Input (Adaptive for mobile) */}
            <div className="relative flex-1 max-w-xs sm:max-w-md hidden md:block">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
              <Input
                placeholder="Search bookings, customers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-muted/40 border-0 h-9 text-sm rounded-lg focus-visible:ring-1 focus-visible:ring-primary"
              />
            </div>
            
            {/* Breadcrumb (Desktop only) */}
            <div className="text-xs sm:text-sm text-muted-foreground truncate hidden xl:block">
              {activeVenue.name} • {activeSection.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            {/* View Public Player Booking Link Button */}
            <a
              href="/book"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/30 bg-primary/10 hover:bg-primary/20 text-primary text-xs font-semibold transition-all shadow-xs"
              title="Open public player reservation link"
            >
              <ExternalLink size={13} />
              <span>Public Booking Link</span>
            </a>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleThemeToggle}
              className="hidden sm:inline-flex w-8 h-8 sm:w-9 sm:h-9 text-muted-foreground hover:text-foreground"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
            </Button>

            {/* Notifications */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setActiveSection('notifications')}
              className="relative w-8 h-8 sm:w-9 sm:h-9 text-muted-foreground hover:text-foreground"
              aria-label="Notifications"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 p-0 flex items-center justify-center text-[10px] sm:text-xs bg-primary text-primary-foreground font-bold">
                  {unreadCount}
                </Badge>
              )}
            </Button>

            {/* User Profile Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 h-auto p-1 sm:p-2 rounded-xl">
                  <Avatar className="w-7 h-7 sm:w-8 sm:h-8">
                    <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                    <AvatarFallback>{currentUser.name ? currentUser.name.charAt(0) : 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="text-left hidden lg:block">
                    <div className="text-sm font-medium leading-none">{currentUser.name}</div>
                    <div className="text-xs text-muted-foreground capitalize mt-1">
                      {currentUser.role.replace('_', ' ')}
                    </div>
                  </div>
                  <ChevronDown size={14} className="hidden sm:block text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 mt-1">
                <DropdownMenuLabel>
                  <p className="font-semibold text-sm">{currentUser.name}</p>
                  <p className="text-xs text-muted-foreground font-normal truncate">{currentUser.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setActiveSection('profile')}>
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setActiveSection('business-settings')}>
                  <Settings size={14} className="mr-2" />
                  Business Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setActiveSection('billing')}>
                  Billing & Subscription
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleThemeToggle} className="sm:hidden">
                  {isDarkMode ? <Sun size={14} className="mr-2" /> : <Moon size={14} className="mr-2" />}
                  {isDarkMode ? 'Light mode' : 'Dark mode'}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={onLogout}
                  className="text-destructive focus:text-destructive"
                >
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div></header>

        {/* Content Area with Bottom Padding on Mobile so bottom nav does not block content */}
        <main className="flex-1 min-h-0 overflow-hidden">
          <PullToRefresh
            scrollResetKey={activeSection}
            className="h-full pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-6"
            onRefresh={async () => {
              await new Promise(r => setTimeout(r, 700))
              setRefreshKey(k => k + 1)
              toast.success('Data refreshed')
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection + refreshKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.18 }}
                className="min-h-full"
              >
                <ListingStatusBanner showLive={activeSection === 'overview'} />
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </PullToRefresh>
        </main>

        {/* Mobile Bottom Navigation Bar (Visible only on mobile devices) */}
        <BottomNavigation
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          onOpenMenu={() => setIsMobileMenuOpen(true)}
          notificationsCount={unreadCount}
          currentUser={currentUser}
        />

        <PlatformBridge />
        <InstallPrompt />

        {/* Add New Turf Ground Location Dialog */}
        <AddGroundDialog 
          isOpen={isAddGroundOpen} 
          onClose={() => setIsAddGroundOpen(false)} 
        />
      </div>
    </div>
  )
}
