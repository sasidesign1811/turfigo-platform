import React from 'react'
import { motion } from 'motion/react'
import {
  LayoutDashboard,
  Calendar,
  IndianRupee,
  Users,
  UserCog,
  Trophy,
  Settings,
  LogOut,
  X,
  Link2
} from 'lucide-react'
import { Button } from '../ui/button'
import { userRoles } from '../../data/mockData'

interface SidebarProps {
  currentUser: {
    id: string
    name: string
    email: string
    role: string
    avatar?: string
    businessName?: string
    permissions?: string[]
  }
  activeSection: string
  onSectionChange: (section: string) => void
  onLogout: () => void
  collapsed?: boolean
  onToggleCollapse?: (collapsed: boolean) => void
  onCloseMobile?: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentUser, 
  activeSection, 
  onSectionChange, 
  onLogout,
  onCloseMobile
}) => {
  // Menu structure based on user role
  const getMenuItems = () => {
    const baseMenus = {
      [userRoles.TURF_OWNER]: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'calendar', label: 'Bookings & Calendar', icon: Calendar },
        { id: 'booking-links', label: 'Booking Links', icon: Link2 },
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'financial-reports', label: 'Financial Overview', icon: IndianRupee },
        { id: 'staff-management', label: 'Staff Overview', icon: UserCog },
        { id: 'events', label: 'Events Overview', icon: Trophy },
        { id: 'business-settings', label: 'Settings', icon: Settings }
      ],
      [userRoles.MANAGER]: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'calendar', label: 'Bookings & Calendar', icon: Calendar },
        { id: 'booking-links', label: 'Booking Links', icon: Link2 },
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'financial-reports', label: 'Financial Reports', icon: IndianRupee },
        { id: 'staff-management', label: 'Staff Management', icon: UserCog },
        { id: 'events', label: 'Events Management', icon: Trophy },
        { id: 'business-settings', label: 'Settings', icon: Settings }
      ],
      [userRoles.GROUND_STAFF]: [
        { id: 'schedule', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'calendar', label: 'Bookings & Calendar', icon: Calendar },
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'events', label: 'Events', icon: Trophy },
        { id: 'business-settings', label: 'Settings', icon: Settings }
      ]
    }

    return baseMenus[currentUser.role] || baseMenus[userRoles.TURF_OWNER]
  }

  const menuItems = getMenuItems()

  return (
    <div className="h-full bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col w-full">
      {/* Header with Logo, Business Info, and Mobile Close Button */}
      <div className="p-5 border-b border-sidebar-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-sm">
            <span className="text-primary-foreground font-bold text-lg">T</span>
          </div>
          <div>
            <h1 className="font-bold text-foreground text-lg leading-tight">Turfigo</h1>
            {currentUser.businessName && (
              <p className="text-xs text-muted-foreground truncate max-w-[140px]">{currentUser.businessName}</p>
            )}
          </div>
        </div>

        {onCloseMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onCloseMobile}
            className="lg:hidden text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
          >
            <X size={20} />
          </Button>
        )}
      </div>

      {/* Navigation Menu */}
      <div className="flex-1 py-4 overflow-y-auto">
        <nav className="space-y-1 px-3">
          {menuItems.map((item) => {
            const isActive = activeSection === item.id
            const Icon = item.icon

            return (
              <motion.div
                key={item.id}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="relative"
              >
                <Button
                  variant="ghost"
                  onClick={() => onSectionChange(item.id)}
                  className={`relative w-full justify-start gap-3.5 h-12 px-4 text-left font-medium rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25 font-semibold' 
                      : 'text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  }`}
                >
                  <Icon 
                    size={20} 
                    className={isActive ? 'text-primary-foreground' : 'text-sidebar-foreground/60'} 
                  />
                  <span className="text-sm">
                    {item.label}
                  </span>
                </Button>
              </motion.div>
            )
          })}
        </nav>
      </div>

      {/* Footer with Logout */}
      <div className="p-4 border-t border-sidebar-border">
        <Button 
          variant="ghost" 
          onClick={onLogout}
          className="w-full justify-start gap-3.5 h-11 px-4 text-destructive hover:bg-destructive/10 hover:text-destructive rounded-xl font-medium"
        >
          <LogOut size={18} />
          <span className="text-sm">Sign Out</span>
        </Button>
      </div>
    </div>
  )
}
