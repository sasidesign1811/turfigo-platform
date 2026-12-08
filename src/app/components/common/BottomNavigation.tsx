import React from 'react'
import { motion } from 'motion/react'
import { LayoutDashboard, Calendar, Users, IndianRupee, Menu, ClipboardList } from 'lucide-react'
import { userRoles } from '../../data/mockData'
import { haptic } from '../../lib/native'

interface BottomNavigationProps {
  activeSection: string
  onSectionChange: (section: string) => void
  onOpenMenu: () => void
  notificationsCount?: number
  currentUser?: {
    role: string
  }
}

interface NavTab {
  id: string
  icon: React.ElementType
  label: string
  action?: () => void
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeSection,
  onSectionChange,
  onOpenMenu,
  currentUser
}) => {
  const role = currentUser?.role || userRoles.TURF_OWNER

  const getTabs = (): NavTab[] => {
    if (role === userRoles.GROUND_STAFF) {
      return [
        { id: 'schedule', icon: LayoutDashboard, label: 'Dashboard' },
        { id: 'calendar', icon: Calendar, label: 'Bookings' },
        { id: 'customers', icon: Users, label: 'Customers' },
        { id: 'menu', icon: Menu, label: 'Menu', action: onOpenMenu }
      ]
    }

    // TURF_OWNER and MANAGER get the full set
    return [
      { id: 'overview', icon: LayoutDashboard, label: 'Dashboard' },
      { id: 'calendar', icon: Calendar, label: 'Bookings' },
      { id: 'customers', icon: Users, label: 'Customers' },
      { id: 'financial-reports', icon: IndianRupee, label: 'Finance' },
      { id: 'menu', icon: Menu, label: 'Menu', action: onOpenMenu }
    ]
  }

  const tabs = getTabs()

  // Map any sub-sections to active bottom tab
  const getIsActive = (tabId: string) => {
    if (tabId === 'overview' || tabId === 'schedule') {
      return activeSection === 'overview' || activeSection === 'dashboard' || activeSection === 'schedule'
    }
    if (tabId === 'calendar') {
      return activeSection === 'calendar' || activeSection === 'bookings' || activeSection === 'today-bookings' || activeSection === 'add-booking'
    }
    if (tabId === 'customers') {
      return activeSection === 'customers' || activeSection === 'customer-insights' || activeSection === 'customer-analytics'
    }
    if (tabId === 'financial-reports') {
      return activeSection === 'financial-reports' || activeSection === 'revenue-analytics' || activeSection === 'analytics'
    }
    return false
  }

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border shadow-[0_-4px_16px_rgba(0,0,0,0.06)] px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
    >
      <div className="flex items-center justify-around h-14">
        {tabs.map((tab) => {
          const isActive = getIsActive(tab.id)
          const Icon = tab.icon

          return (
            <motion.button
              key={tab.id}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                haptic()
                if (tab.action) {
                  tab.action()
                } else {
                  onSectionChange(tab.id)
                }
              }}
              className={`relative flex flex-col items-center justify-center flex-1 py-1 px-2 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'text-primary font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {/* Active subtle pill glow */}
              {isActive && (
                <motion.div
                  layoutId="activeTabPill"
                  className="absolute inset-0 bg-primary/10 rounded-xl -z-10"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}

              <Icon
                size={20}
                className={`transition-transform duration-200 ${isActive ? 'scale-110 text-primary' : ''}`}
              />
              <span className="text-[11px] leading-tight tracking-tight mt-1 truncate max-w-[64px]">
                {tab.label}
              </span>
            </motion.button>
          )
        })}
      </div>
    </nav>
  )
}
