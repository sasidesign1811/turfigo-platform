import React, { useState } from 'react'
import { motion } from 'motion/react'
import {
  Calendar,
  Users,
  IndianRupee,
  Plus,
  Search,
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
  Phone,
  Mail,
  Settings,
  BarChart3
} from 'lucide-react'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Input } from '../ui/input'
import { Badge } from '../ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar'
import { useTurfigoStore } from '../../context/TurfigoStore'
import { format, isToday } from 'date-fns'

interface ManagerDashboardProps {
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

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({
  currentUser,
  onNavigate
}) => {
  const { bookings, customers, activeVenue, locationBookings } = useTurfigoStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  // Filter today's bookings from the store (location-aware)
  const todaysBookings = locationBookings.filter(b => {
    try {
      return isToday(new Date(b.date))
    } catch {
      return false
    }
  })

  // Calculate stats from REAL store data
  const todayBookingsCount = todaysBookings.length
  const completedToday = todaysBookings.filter(b => b.status === 'completed' || b.status === 'paid').length
  const pendingToday = todayBookingsCount - completedToday
  const todayRevenue = todaysBookings
    .filter(b => b.status === 'completed' || b.status === 'paid')
    .reduce((sum, b) => sum + (b.amount || 0), 0)

  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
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
    switch (status.toLowerCase()) {
      case 'paid':
      case 'completed': return <CheckCircle size={14} />
      case 'pending': return <AlertCircle size={14} />
      default: return <Clock size={14} />
    }
  }

  // Filter customers by search
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 10)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-[#104DE8] text-white p-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={currentUser.avatar} />
              <AvatarFallback>{currentUser.name?.charAt(0) || 'M'}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-lg">Welcome, {currentUser.name}</h2>
              <p className="text-blue-100 text-sm">{currentTime} • Manager</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="text-white" onClick={() => onNavigate?.('analytics')}>
              <BarChart3 size={20} />
            </Button>
            <Button variant="ghost" size="sm" className="text-white" onClick={() => onNavigate?.('business-settings')}>
              <Settings size={20} />
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-3">
          <div className="bg-white/20 rounded-xl p-3 text-center backdrop-blur-sm">
            <div className="text-xl mb-1">{todayBookingsCount}</div>
            <div className="text-xs text-blue-100">Today's Bookings</div>
          </div>
          <div className="bg-white/20 rounded-xl p-3 text-center backdrop-blur-sm">
            <div className="text-xl mb-1">{completedToday}</div>
            <div className="text-xs text-blue-100">Completed</div>
          </div>
          <div className="bg-white/20 rounded-xl p-3 text-center backdrop-blur-sm">
            <div className="text-xl mb-1">{pendingToday}</div>
            <div className="text-xs text-blue-100">Pending</div>
          </div>
          <div className="bg-white/20 rounded-xl p-3 text-center backdrop-blur-sm">
            <div className="flex items-center justify-center gap-1 text-lg mb-1">
              <IndianRupee size={14} />
              <span>{todayRevenue.toLocaleString()}</span>
            </div>
            <div className="text-xs text-blue-100">Revenue</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs defaultValue="bookings" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="bookings">Today's Bookings</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Today's Schedule</h3>
              <Button size="sm" className="bg-[#104DE8] hover:bg-[#0A2FB4]" onClick={() => onNavigate?.('add-booking')}>
                <Plus size={16} className="mr-1" />
                Add Booking
              </Button>
            </div>

            {todaysBookings.length === 0 ? (
              <Card className="border-0 shadow-md">
                <CardContent className="p-8 text-center">
                  <Calendar size={48} className="mx-auto mb-3 text-muted-foreground" />
                  <p className="text-muted-foreground">No bookings scheduled for today</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {todaysBookings.map((booking) => (
                  <Card key={booking.id} className="border-0 shadow-md">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <div className="text-xs text-muted-foreground">Time</div>
                            <div className="text-sm font-medium">{booking.timeSlot || booking.time}</div>
                          </div>
                          <div className="w-px h-10 bg-border"></div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{booking.customerName}</h4>
                              {booking.sport && (
                                <Badge variant="outline" className="text-xs">
                                  {booking.sport}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                              <span>{booking.courtName || booking.court}</span>
                              <div className="flex items-center gap-1">
                                <IndianRupee size={12} />
                                <span>{booking.amount?.toLocaleString()}</span>
                              </div>
                              {booking.bookedVia && (
                                <Badge variant="outline" className="text-[10px]">
                                  {booking.bookedVia === 'public_link' ? 'Online' : booking.bookedVia === 'staff_counter' ? 'Counter' : 'Phone'}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(booking.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(booking.status)}
                              <span className="text-xs capitalize">{booking.status}</span>
                            </div>
                          </Badge>
                          {booking.phone && (
                            <Button variant="outline" size="sm" onClick={() => window.open(`tel:${booking.phone}`)}>
                              <Phone size={14} />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Calendar Tab */}
          <TabsContent value="calendar" className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="text-sm text-muted-foreground mb-2 block">Select Date</label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full"
                />
              </div>
              <Button className="bg-[#104DE8] hover:bg-[#0A2FB4] mt-6" onClick={() => onNavigate?.('calendar')}>
                <Calendar size={16} className="mr-1" />
                Full Calendar
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Booking Calendar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-6">
                  <Button onClick={() => onNavigate?.('calendar')} className="bg-[#104DE8] hover:bg-[#0A2FB4]">
                    Open Full Calendar View
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Customers Tab */}
          <TabsContent value="customers" className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
                <Input
                  placeholder="Search customers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" size="sm">
                <Filter size={16} />
              </Button>
            </div>

            <div className="space-y-3">
              {filteredCustomers.map((customer) => (
                <Card key={customer.id} className="border-0 shadow-md">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={customer.avatar} alt={customer.name} />
                          <AvatarFallback>{customer.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-medium">{customer.name}</h4>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            {customer.phone && (
                              <div className="flex items-center gap-1">
                                <Phone size={12} />
                                <span>{customer.phone}</span>
                              </div>
                            )}
                            {customer.email && (
                              <div className="flex items-center gap-1">
                                <Mail size={12} />
                                <span className="truncate max-w-[150px]">{customer.email}</span>
                              </div>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {customer.totalBookings || 0} bookings • {customer.preferredSport || 'Multi-sport'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => onNavigate?.('customers')}>
                          View
                        </Button>
                        {customer.phone && (
                          <Button size="sm" className="bg-[#104DE8] hover:bg-[#0A2FB4]" onClick={() => window.open(`tel:${customer.phone}`)}>
                            <Phone size={14} />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
