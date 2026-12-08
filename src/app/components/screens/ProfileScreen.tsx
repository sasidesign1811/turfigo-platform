import React from 'react'
import { Trophy, Calendar, Settings, ChevronRight, CreditCard, Bell, MessageCircle, IndianRupee } from 'lucide-react'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar'
import { recentActivities, profileMenuItems } from '../../data/mockData'

export const ProfileScreen: React.FC = () => {
  return (
    <div className="pb-20">
      <div className="bg-[#104DE8] text-white p-6 rounded-b-3xl">
        <div className="flex items-center gap-4 mb-6">
          <Avatar className="w-20 h-20">
            <AvatarImage src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face" />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="text-xl mb-1">John Doe</h2>
            <p className="text-blue-100 mb-2">john.doe@email.com</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Trophy size={14} />
                <span>1,250 pts</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar size={14} />
                <span>24 bookings</span>
              </div>
            </div>
          </div>
          <Button size="sm" variant="ghost" className="text-white">
            <Settings size={20} />
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white/20 rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">15</div>
            <div className="text-sm text-blue-100">Games Played</div>
          </div>
          <div className="bg-white/20 rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">8</div>
            <div className="text-sm text-blue-100">Events Joined</div>
          </div>
          <div className="bg-white/20 rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">4.8</div>
            <div className="text-sm text-blue-100">Rating</div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div>
          <h3 className="text-lg mb-4 text-gray-900">Recent Activity</h3>
          <div className="space-y-3">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <h4 className="text-sm">{activity.title}</h4>
                  <p className="text-xs text-gray-600">{activity.date}</p>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <IndianRupee size={14} />
                  <span>{activity.amount}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-lg mb-4 text-gray-900">Sports Preferences</h3>
          <div className="flex gap-2 flex-wrap">
            {['Football', 'Basketball', 'Badminton'].map((sport) => (
              <Badge key={sport} className="bg-[#104DE8] text-white px-4 py-2">
                {sport}
              </Badge>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {[
            { label: "Payment Methods", icon: CreditCard },
            { label: "Booking History", icon: Calendar },
            { label: "Notifications", icon: Bell },
            { label: "Help & Support", icon: MessageCircle },
            { label: "Privacy Policy", icon: Settings }
          ].map((item) => (
            <Button
              key={item.label}
              variant="ghost"
              className="w-full justify-between text-left p-4 h-auto"
            >
              <div className="flex items-center gap-3">
                <item.icon size={20} className="text-gray-600" />
                <span>{item.label}</span>
              </div>
              <ChevronRight size={20} className="text-gray-400" />
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}