import React from 'react'
import { motion } from 'motion/react'
import { Bell, CheckCircle, AlertCircle, Info, Clock, Check } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { useTurfigoStore } from '../../context/TurfigoStore'

interface NotificationCenterProps {
  currentUser: {
    role: string
    businessName?: string
  }
  onNavigate?: (section: string) => void
  searchQuery?: string
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ 
  currentUser, 
  onNavigate 
}) => {
  const { notifications, markAllNotificationsRead, markNotificationRead } = useTurfigoStore()
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'booking': return <Bell className="w-5 h-5 text-blue-500" />
      case 'payment': return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'maintenance': return <AlertCircle className="w-5 h-5 text-red-500" />
      case 'staff': return <Info className="w-5 h-5 text-purple-500" />
      case 'achievement': return <CheckCircle className="w-5 h-5 text-green-500" />
      default: return <Bell className="w-5 h-5 text-gray-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500'
      case 'normal': return 'bg-blue-500'
      case 'low': return 'bg-gray-500'
      default: return 'bg-gray-500'
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground mt-1">Stay updated with your facility activities</p>
        </div>
        <Button 
          variant="outline"
          onClick={() => {
            markAllNotificationsRead()
            toast.success('All notifications marked as read')
          }}
          className="gap-2"
        >
          <Check size={16} />
          Mark All as Read
        </Button>
      </div>

      {/* Notification List */}
      <div className="space-y-4">
        {notifications.map((notification, index) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card 
              onClick={() => {
                markNotificationRead(notification.id)
                if (notification.actionUrl) {
                  onNavigate?.(notification.actionUrl)
                  toast.info(`Viewing ${notification.actionUrl}`)
                } else if (notification.type === 'booking' || notification.type === 'payment') {
                  onNavigate?.('bookings')
                  toast.info('Viewing Bookings & Calendar')
                } else if (notification.type === 'maintenance') {
                  onNavigate?.('financial-reports')
                  toast.info('Viewing Financials & Expenses')
                } else if (notification.type === 'staff') {
                  onNavigate?.('staff')
                  toast.info('Viewing Staff Operations')
                }
              }}
              className={`transition-all duration-200 hover:shadow-md cursor-pointer group ${
                !notification.read ? 'border-blue-200 bg-blue-50/30 dark:bg-blue-950/20' : 'hover:bg-muted/30'
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">
                    {getNotificationIcon(notification.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                            {notification.title}
                          </h3>
                          <span className="text-[11px] text-primary opacity-0 group-hover:opacity-100 transition-opacity font-medium hidden sm:inline">
                            View Record →
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTimestamp(notification.timestamp)}
                          </div>
                          <Badge
                            variant="outline"
                            className={`w-2 h-2 p-0 rounded-full ${getPriorityColor(notification.priority)}`}
                          />
                          <span className="capitalize">{notification.priority} priority</span>
                        </div>
                      </div>
                      
                      {!notification.read ? (
                        <div className="w-2.5 h-2.5 bg-blue-500 rounded-full flex-shrink-0 mt-2" title="Unread" />
                      ) : (
                        <span className="text-[10px] text-muted-foreground flex-shrink-0 mt-2">Read</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {notifications.length === 0 && (
        <div className="text-center py-12">
          <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No notifications</h3>
          <p className="text-muted-foreground">You're all caught up!</p>
        </div>
      )}
    </div>
  )
}