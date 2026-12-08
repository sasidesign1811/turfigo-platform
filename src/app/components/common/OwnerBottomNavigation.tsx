import React from 'react'
import { motion } from 'motion/react'
import { BarChart3, Calendar, Users, TrendingUp, User } from 'lucide-react'

interface OwnerBottomNavigationProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

const ownerTabs = [
  { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
  { id: 'bookings', icon: Calendar, label: 'Bookings' },
  { id: 'staff', icon: Users, label: 'Staff' },
  { id: 'analytics', icon: TrendingUp, label: 'Analytics' },
  { id: 'profile', icon: User, label: 'Profile' }
]

export const OwnerBottomNavigation: React.FC<OwnerBottomNavigationProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4">
      <div className="flex items-center justify-around">
        {ownerTabs.map((tab) => (
          <motion.button
            key={tab.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center gap-1 p-2 rounded-lg ${
              activeTab === tab.id ? 'text-[#104DE8]' : 'text-gray-500'
            }`}
          >
            <tab.icon size={20} />
            <span className="text-xs">{tab.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  )
}