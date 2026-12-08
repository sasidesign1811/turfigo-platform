import React, { useState } from 'react'
import { motion } from 'motion/react'
import {
  Clock,
  User,
  Phone,
  IndianRupee,
  CheckCircle,
  AlertCircle,
  QrCode,
  CreditCard,
  Settings,
  LogOut,
  Calendar
} from 'lucide-react'
import { Button } from '../ui/button'
import { Card, CardContent } from '../ui/card'
import { Badge } from '../ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog'
import { useTurfigoStore } from '../../context/TurfigoStore'
import { isToday } from 'date-fns'

interface GroundStaffDashboardProps {
  currentUser: {
    id: string
    name: string
    email: string
    role: string
    avatar?: string
    businessName?: string
    permissions?: string[]
  }
  section?: string
  onNavigate?: (section: string) => void
  searchQuery?: string
}

export const GroundStaffDashboard: React.FC<GroundStaffDashboardProps> = ({
  currentUser,
  onNavigate
}) => {
  const { locationBookings, markBookingPaid, activeVenue } = useTurfigoStore()
  const [selectedBooking, setSelectedBooking] = useState<any>(null)
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)

  // Filter today's bookings from the REAL store
  const todaysBookings = locationBookings.filter(b => {
    try {
      return isToday(new Date(b.date))
    } catch {
      return false
    }
  })

  const handleCheckIn = (booking: any) => {
    setSelectedBooking(booking)
    const status = booking.status?.toLowerCase()
    if (status === 'pending' || status === 'confirmed' || status === 'booked') {
      setShowPaymentDialog(true)
    }
  }

  const handlePaymentConfirmation = (paymentMethod: string) => {
    if (selectedBooking) {
      // Use TurfigoStore's markBookingPaid to sync across dashboards
      if (typeof markBookingPaid === 'function') {
        markBookingPaid(selectedBooking.id, paymentMethod)
      }

      setTimeout(() => {
        setShowPaymentDialog(false)
        setSelectedBooking(null)
      }, 500)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'completed': return 'bg-green-500 text-white'
      case 'confirmed':
      case 'booked': return 'bg-blue-500 text-white'
      case 'pending': return 'bg-orange-500 text-white'
      case 'cancelled': return 'bg-red-500 text-white'
      default: return 'bg-gray-500 text-white'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'completed': return <CheckCircle size={16} />
      case 'pending': return <AlertCircle size={16} />
      default: return <Clock size={16} />
    }
  }

  const isPaid = (status: string) => {
    const s = status?.toLowerCase()
    return s === 'paid' || s === 'completed'
  }

  const completedBookings = todaysBookings.filter(b => isPaid(b.status)).length
  const pendingBookings = todaysBookings.filter(b => !isPaid(b.status)).length
  const totalRevenue = todaysBookings
    .filter(b => isPaid(b.status))
    .reduce((sum, b) => sum + (b.amount || 0), 0)

  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-[#104DE8] text-white p-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={currentUser.avatar} />
              <AvatarFallback>{currentUser.name?.charAt(0) || 'S'}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-lg">Hello, {currentUser.name}</h2>
              <p className="text-blue-100 text-sm">{currentTime} • Ground Staff</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="text-white" onClick={() => onNavigate?.('business-settings')}>
            <Settings size={20} />
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white/20 rounded-xl p-3 text-center backdrop-blur-sm">
            <div className="text-xl mb-1">{completedBookings}</div>
            <div className="text-xs text-blue-100">Completed</div>
          </div>
          <div className="bg-white/20 rounded-xl p-3 text-center backdrop-blur-sm">
            <div className="text-xl mb-1">{pendingBookings}</div>
            <div className="text-xs text-blue-100">Pending</div>
          </div>
          <div className="bg-white/20 rounded-xl p-3 text-center backdrop-blur-sm">
            <div className="flex items-center justify-center gap-1 text-xl mb-1">
              <IndianRupee size={16} />
              <span>{totalRevenue.toLocaleString()}</span>
            </div>
            <div className="text-xs text-blue-100">Revenue</div>
          </div>
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="p-6">
        <h3 className="text-xl mb-4 font-semibold">Today's Schedule</h3>

        {todaysBookings.length === 0 ? (
          <Card className="border-0 shadow-md">
            <CardContent className="p-8 text-center">
              <Calendar size={48} className="mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground">No bookings scheduled for today</p>
              <p className="text-sm text-muted-foreground mt-1">New bookings will appear here automatically</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {todaysBookings.map((booking, idx) => {
              const bookingIsPaid = isPaid(booking.status)

              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                >
                  <Card className={`border-0 shadow-lg ${bookingIsPaid ? 'bg-green-50 dark:bg-green-950/20' : ''}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="text-center">
                            <div className="text-sm text-muted-foreground">Time</div>
                            <div className="text-sm font-medium">{booking.timeSlot || booking.time}</div>
                          </div>
                          <div className="w-px h-12 bg-border"></div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{booking.customerName}</h4>
                              {booking.sport && (
                                <Badge className="text-xs bg-muted text-muted-foreground">
                                  {booking.sport}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>{booking.courtName || booking.court}</span>
                              <div className="flex items-center gap-1">
                                <IndianRupee size={12} />
                                <span>{booking.amount?.toLocaleString()}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <Badge className={`mb-2 ${getStatusColor(booking.status)}`}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(booking.status)}
                              <span className="capitalize">{booking.status}</span>
                            </div>
                          </Badge>
                          {booking.bookedVia && (
                            <div className="text-xs text-muted-foreground">
                              {booking.bookedVia === 'public_link' ? 'Online' : booking.bookedVia === 'staff_counter' ? 'Counter' : 'Phone'}
                            </div>
                          )}
                        </div>
                      </div>

                      {!bookingIsPaid && (
                        <div className="flex gap-2 pt-3 border-t">
                          {booking.phone && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1"
                              onClick={() => window.open(`tel:${booking.phone}`)}
                            >
                              <Phone size={14} className="mr-1" />
                              Call Customer
                            </Button>
                          )}
                          <Button
                            size="sm"
                            className="flex-1 bg-[#104DE8] hover:bg-[#0A2FB4]"
                            onClick={() => handleCheckIn(booking)}
                          >
                            <CheckCircle size={14} className="mr-1" />
                            Check-in & Pay
                          </Button>
                        </div>
                      )}

                      {bookingIsPaid && (
                        <div className="pt-3 border-t">
                          <div className="flex items-center justify-center gap-2 text-green-600 text-sm">
                            <CheckCircle size={16} />
                            <span>Payment confirmed and customer checked in</span>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      {/* Payment Confirmation Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Payment</DialogTitle>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <div className="flex justify-between mb-2">
                  <span className="text-muted-foreground">Customer:</span>
                  <span className="font-medium">{selectedBooking.customerName}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-muted-foreground">Time:</span>
                  <span>{selectedBooking.timeSlot || selectedBooking.time}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-muted-foreground">Court:</span>
                  <span>{selectedBooking.courtName || selectedBooking.court}</span>
                </div>
                <div className="flex justify-between text-lg">
                  <span className="text-muted-foreground">Amount:</span>
                  <div className="flex items-center gap-1 font-medium">
                    <IndianRupee size={16} />
                    <span>{selectedBooking.amount?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  How was the payment made?
                </p>

                <Button
                  className="w-full bg-green-500 hover:bg-green-600 py-3"
                  onClick={() => handlePaymentConfirmation('Cash')}
                >
                  <CreditCard size={16} className="mr-2" />
                  Confirm Cash Payment
                </Button>

                <Button
                  className="w-full bg-[#104DE8] hover:bg-[#0A2FB4] py-3"
                  onClick={() => handlePaymentConfirmation('UPI')}
                >
                  <CheckCircle size={16} className="mr-2" />
                  Confirm UPI Payment
                </Button>

                <Button
                  variant="outline"
                  className="w-full py-3"
                  onClick={() => handlePaymentConfirmation('Card')}
                >
                  <CreditCard size={16} className="mr-2" />
                  Confirm Card Payment
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
