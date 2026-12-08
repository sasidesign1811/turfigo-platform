import React, { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Calendar, 
  DollarSign, 
  Clock,
  Activity,
  AlertCircle,
  CheckCircle,
  BarChart3,
  Plus,
  ArrowUpRight,
  Eye,
  Filter,
  Download,
  Zap,
  Trophy,
  Star,
  ChevronRight,
  RefreshCw,
  Wifi,
  Bell,
  MapPin,
  TrendingDown as TrendingDownIcon,
  AlertTriangle,
  X,
  Phone,
  ArrowUp,
  ArrowDown,
  Search,
  MoreHorizontal,
  MessageSquare
} from 'lucide-react'
import { DateFilter, DateRange, getDefaultDateRange, filterDataByDateRange } from '../common/DateFilter'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '../ui/dropdown-menu'
import { useIsPhone } from '../../hooks/useIsPhone'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell } from 'recharts'
import { Input } from '../ui/input'
import { toast } from 'sonner'
import { useTurfigoStore } from '../../context/TurfigoStore'
import { 
  todaysBookings, 
  customers, 
  financialData, 
  analyticsData, 
  staffMembers, 
  notifications,
  businessSettings 
} from '../../data/mockData'
import { BookingDialog } from '../common/BookingDialog'

interface DashboardOverviewProps {
  currentUser: {
    role: string
    businessName?: string
  }
  onNavigate?: (section: string) => void
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({ 
  currentUser, 
  onNavigate 
}) => {
  const isPhone = useIsPhone()
  const { 
    bookings: storeBookings, 
    locationBookings,
    activeVenue,
    activeLocationId,
    stats, 
    cancelBooking, 
    markBookingPaid, 
    venue, 
    customers: storeCustomers,
    staff: storeStaff,
    getWhatsAppReminderLink
  } = useTurfigoStore()

  const [currentTime, setCurrentTime] = useState(new Date())
  const [timeRange, setTimeRange] = useState('today')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [selectedDateRange, setSelectedDateRange] = useState<DateRange>(() => {
    const now = new Date()
    const startOfDay = (date: Date) => {
      const newDate = new Date(date)
      newDate.setHours(0, 0, 0, 0)
      return newDate
    }
    const endOfDay = (date: Date) => {
      const newDate = new Date(date)
      newDate.setHours(23, 59, 59, 999)
      return newDate
    }
    
    return {
      key: 'today',
      label: 'Today',
      from: startOfDay(now),
      to: endOfDay(now)
    }
  })
  const [realTimeData, setRealTimeData] = useState({
    activeUsers: 247,
    liveBookings: stats.todayBookingsCount || 8,
    todayRevenue: stats.todayRevenue || 12400,
    peakHourOccupancy: stats.peakOccupancyRate || 88
  })
  const [showAlert, setShowAlert] = useState(true)
  const [showBookingDialog, setShowBookingDialog] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all')

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 30000)

    return () => clearInterval(timer)
  }, [])

  // Helper function to convert 24-hour time to 12-hour AM/PM format
  const formatTime12Hour = (hour: number) => {
    if (hour === 0) return '12:00 AM'
    if (hour === 12) return '12:00 PM'
    if (hour < 12) return `${hour}:00 AM`
    return `${hour - 12}:00 PM`
  }

  // Helper function to format hour for short display
  const formatTimeShort = (hour: number) => {
    if (hour === 0) return '12 AM'
    if (hour === 12) return '12 PM'
    if (hour < 12) return `${hour} AM`
    return `${hour - 12} PM`
  }

  // Handle new booking
  const handleNewBooking = () => {
    setShowBookingDialog(true)
  }

  // Handle close booking dialog
  const handleCloseBookingDialog = () => {
    setShowBookingDialog(false)
  }

  // Dynamic data generation based on date range
  const generateDynamicData = () => {
    const now = new Date()
    
    if (selectedDateRange.key === 'today') {
      // Generate hourly data for today (24 hours)
      const hourlyRevenueData = Array.from({ length: 24 }, (_, i) => {
        const baseRevenue = Math.random() * 5000 + 1000
        const multiplier = i >= 6 && i <= 22 ? 1.5 : 0.3 // Higher during business hours
        return {
          time: formatTime12Hour(i),
          revenue: Math.floor(baseRevenue * multiplier),
          profit: Math.floor(baseRevenue * multiplier * 0.4),
          expenses: Math.floor(baseRevenue * multiplier * 0.6)
        }
      })

      const hourlyUserData = Array.from({ length: 12 }, (_, i) => {
        const hour = i * 2 + 6 // 6AM to 10PM (every 2 hours)
        const baseUsers = Math.random() * 50 + 10
        const multiplier = hour >= 16 && hour <= 20 ? 3 : hour >= 10 && hour <= 14 ? 2 : 1
        return {
          time: formatTimeShort(hour),
          users: Math.floor(baseUsers * multiplier)
        }
      })

      const todayBookings = Array.from({ length: 8 }, (_, i) => ({
        id: i + 1,
        customer: ['Rahul Sharma', 'Priya Singh', 'Amit Kumar', 'Sneha Patel', 'Vikash Singh', 'Anjali Gupta', 'Rohit Verma', 'Kavya Nair'][i],
        phone: `+91 ${Math.floor(Math.random() * 90000) + 10000} ${Math.floor(Math.random() * 90000) + 10000}`,
        time: `${formatTime12Hour(i + 9)} - ${formatTime12Hour(i + 10)}`,
        date: 'Today',
        amount: Math.floor(Math.random() * 500) + 500,
        sport: ['Football', 'Cricket', 'Basketball', 'Tennis'][Math.floor(Math.random() * 4)],
        status: ['Confirmed', 'Pending', 'Paid'][Math.floor(Math.random() * 3)],
        turf: `Court ${i % 4 + 1}`
      }))

      return {
        revenueData: hourlyRevenueData,
        peakHoursData: hourlyUserData,
        upcomingBookings: todayBookings,
        totalRevenue: hourlyRevenueData.reduce((sum, item) => sum + item.revenue, 0),
        totalBookings: todayBookings.length
      }
    } 
    else if (selectedDateRange.key === 'last7days') {
      // Generate daily data for last 7 days (Mon-Sun)
      const weeklyRevenueData = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(now)
        date.setDate(date.getDate() - (6 - i))
        const dayName = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]
        const baseRevenue = Math.random() * 30000 + 20000
        const multiplier = i >= 4 ? 1.4 : 1 // Weekend boost
        return {
          date: dayName,
          revenue: Math.floor(baseRevenue * multiplier),
          profit: Math.floor(baseRevenue * multiplier * 0.35),
          expenses: Math.floor(baseRevenue * multiplier * 0.65)
        }
      })

      const weeklyUserData = Array.from({ length: 7 }, (_, i) => {
        const dayName = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]
        const baseUsers = Math.random() * 100 + 50
        const multiplier = i >= 4 ? 1.8 : 1 // Weekend boost
        return {
          time: dayName,
          users: Math.floor(baseUsers * multiplier)
        }
      })

      const weekBookings = Array.from({ length: 12 }, (_, i) => ({
        id: i + 1,
        customer: ['Rahul Sharma', 'Priya Singh', 'Amit Kumar', 'Sneha Patel', 'Vikash Singh', 'Anjali Gupta', 'Rohit Verma', 'Kavya Nair', 'Suman Das', 'Raj Malhotra', 'Nisha Reddy', 'Arjun Rao'][i],
        phone: `+91 ${Math.floor(Math.random() * 90000) + 10000} ${Math.floor(Math.random() * 90000) + 10000}`,
        time: `${formatTime12Hour(Math.floor(Math.random() * 12) + 8)} - ${Math.floor(Math.random() * 2) + 1} hour`,
        date: ['Today', 'Tomorrow', 'Aug 22', 'Aug 23', 'Aug 24'][Math.floor(Math.random() * 5)],
        amount: Math.floor(Math.random() * 800) + 400,
        sport: ['Football', 'Cricket', 'Basketball', 'Tennis', 'Badminton'][Math.floor(Math.random() * 5)],
        status: ['Confirmed', 'Pending', 'Paid'][Math.floor(Math.random() * 3)],
        turf: `Court ${i % 6 + 1}`
      }))

      return {
        revenueData: weeklyRevenueData,
        peakHoursData: weeklyUserData,
        upcomingBookings: weekBookings,
        totalRevenue: weeklyRevenueData.reduce((sum, item) => sum + item.revenue, 0),
        totalBookings: weekBookings.length
      }
    } 
    else {
      // Generate daily data for last 30 days
      const monthlyRevenueData = Array.from({ length: 30 }, (_, i) => {
        const date = new Date(now)
        date.setDate(date.getDate() - (29 - i))
        const baseRevenue = Math.random() * 40000 + 25000
        const weekendMultiplier = [0, 6].includes(date.getDay()) ? 1.3 : 1
        return {
          date: `${date.getDate()} ${date.toLocaleDateString('en-US', { month: 'short' })}`,
          revenue: Math.floor(baseRevenue * weekendMultiplier),
          profit: Math.floor(baseRevenue * weekendMultiplier * 0.32),
          expenses: Math.floor(baseRevenue * weekendMultiplier * 0.68)
        }
      })

      const monthlyUserData = Array.from({ length: 15 }, (_, i) => {
        const date = new Date(now)
        date.setDate(date.getDate() - (14 - i) * 2)
        const baseUsers = Math.random() * 150 + 80
        const weekendMultiplier = [0, 6].includes(date.getDay()) ? 1.5 : 1
        return {
          time: `${date.getDate()} ${date.toLocaleDateString('en-US', { month: 'short' })}`,
          users: Math.floor(baseUsers * weekendMultiplier)
        }
      })

      const monthBookings = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        customer: `Customer ${i + 1}`,
        phone: `+91 ${Math.floor(Math.random() * 90000) + 10000} ${Math.floor(Math.random() * 90000) + 10000}`,
        time: `${formatTime12Hour(Math.floor(Math.random() * 12) + 8)} - ${Math.floor(Math.random() * 2) + 1} hour`,
        date: `Aug ${20 + (i % 10)}`,
        amount: Math.floor(Math.random() * 1000) + 300,
        sport: ['Football', 'Cricket', 'Basketball', 'Tennis', 'Badminton'][Math.floor(Math.random() * 5)],
        status: ['Confirmed', 'Pending', 'Paid'][Math.floor(Math.random() * 3)],
        turf: `Court ${i % 8 + 1}`
      }))

      return {
        revenueData: monthlyRevenueData,
        peakHoursData: monthlyUserData,
        upcomingBookings: monthBookings,
        totalRevenue: monthlyRevenueData.reduce((sum, item) => sum + item.revenue, 0),
        totalBookings: monthBookings.length
      }
    }
  }

  // Get dynamic data based on selected date range
  const dynamicData = generateDynamicData()

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsRefreshing(false)
  }

  const quickStats = [
    { 
      label: 'Live Users', 
      value: realTimeData.activeUsers, 
      icon: Wifi, 
      color: 'text-emerald-500 dark:text-emerald-400', 
      bg: 'bg-emerald-50 dark:bg-emerald-950/40 dark:border dark:border-emerald-800/30',
      trend: '+12 from last hour'
    },
    { 
      label: 'Active Bookings', 
      value: realTimeData.liveBookings, 
      icon: Activity, 
      color: 'text-blue-500 dark:text-blue-400', 
      bg: 'bg-blue-50 dark:bg-blue-950/40 dark:border dark:border-blue-800/30',
      trend: `${dynamicData.totalBookings} total ${selectedDateRange.label.toLowerCase()}`
    },
    { 
      label: 'Peak Occupancy', 
      value: `${realTimeData.peakHourOccupancy}%`, 
      icon: TrendingUp, 
      color: 'text-purple-500 dark:text-purple-400', 
      bg: 'bg-purple-50 dark:bg-purple-950/40 dark:border dark:border-purple-800/30',
      trend: selectedDateRange.key === 'today' ? '6-8 PM peak hours' : 'Weekend peaks'
    },
    { 
      label: 'Avg Rating', 
      value: '4.8', 
      icon: Star, 
      color: 'text-amber-500 dark:text-amber-400', 
      bg: 'bg-amber-50 dark:bg-amber-950/40 dark:border dark:border-amber-800/30',
      trend: 'Based on 245 reviews'
    }
  ]

  // Sports distribution data (changes based on date range)
  const sportsDistribution = [
    { sport: 'Football', bookings: selectedDateRange.key === 'today' ? 12 : selectedDateRange.key === 'last7days' ? 45 : 180, color: '#0551F1' },
    { sport: 'Cricket', bookings: selectedDateRange.key === 'today' ? 8 : selectedDateRange.key === 'last7days' ? 32 : 140, color: '#10b981' },
    { sport: 'Basketball', bookings: selectedDateRange.key === 'today' ? 6 : selectedDateRange.key === 'last7days' ? 18 : 85, color: '#f59e0b' },
    { sport: 'Tennis', bookings: selectedDateRange.key === 'today' ? 4 : selectedDateRange.key === 'last7days' ? 12 : 65, color: '#ef4444' }
  ]

  // Map location-scoped store bookings and filter by search and status
  const filteredBookings = (locationBookings || []).map(b => ({
    id: b.id,
    customer: b.customerName,
    phone: b.customerPhone,
    time: b.timeSlot,
    date: b.date,
    amount: b.amount,
    advancePaid: b.advancePaid,
    balanceDue: b.remainingBalance,
    sport: b.sport,
    status: b.paymentStatus === 'paid' ? 'Paid' : b.paymentStatus === 'partial' ? 'Confirmed' : b.status === 'confirmed' ? 'Confirmed' : 'Pending',
    paymentStatus: b.paymentStatus === 'paid' ? 'Paid' : b.paymentStatus === 'partial' ? 'Advance Paid' : 'Pending',
    turf: b.courtName,
    locationName: b.locationName || 'Turfigo Arena',
    rawBooking: b
  })).filter(booking => {
    const matchesSearch = booking.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         booking.phone.includes(searchQuery) ||
                         booking.sport.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         booking.turf.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         booking.locationName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = bookingStatusFilter === 'all' || 
                         (bookingStatusFilter === 'paid' && booking.paymentStatus === 'Paid') ||
                         (bookingStatusFilter === 'pending' && (booking.paymentStatus === 'Pending' || booking.paymentStatus === 'Advance Paid')) ||
                         (bookingStatusFilter === 'confirmed' && (booking.status === 'Confirmed' || booking.paymentStatus === 'Paid'))
    return matchesSearch && matchesStatus
  })

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 max-w-none bg-background">
      {/* Enhanced Header with Real-time Status */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3 sm:gap-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              Good {currentTime.getHours() < 12 ? 'Morning' : currentTime.getHours() < 17 ? 'Afternoon' : 'Evening'}
            </h1>
            <div className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-emerald-950/60 dark:border dark:border-emerald-800/50 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-green-700 dark:text-emerald-300 text-sm font-medium">Live</span>
            </div>
            <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/50">
              {activeVenue.shortName || activeVenue.name}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            {activeVenue.name} • {activeVenue.area} • {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <DateFilter 
            selectedRange={selectedDateRange}
            onRangeChange={setSelectedDateRange}
            className="w-full sm:w-auto"
          />
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="gap-2 flex-1 sm:flex-none"
            >
              <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
              Refresh
            </Button>
            <Button variant="outline" onClick={() => onNavigate?.('financial-reports')} className="gap-2 flex-1 sm:flex-none">
              <Download size={16} />
              <span className="hidden sm:inline">Export Report</span>
            </Button>
            <Button onClick={handleNewBooking} className="gap-2 bg-[#0551F1] hover:bg-[#0551F1]/90 flex-1 sm:flex-none">
              <Plus size={16} />
              <span className="hidden sm:inline">New Booking</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {showAlert && stats.pendingPaymentsCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="relative"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/25 border border-amber-200 dark:border-amber-800/40 rounded-xl shadow-sm gap-3">
            <div className="flex items-start gap-3 flex-1">
              <div className="flex-shrink-0 mt-0.5">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                  You have {stats.pendingPaymentsCount} pending {stats.pendingPaymentsCount === 1 ? 'payment' : 'payments'} (₹{stats.pendingPaymentsAmount.toLocaleString()})
                </div>
                <div className="text-sm text-amber-700 dark:text-amber-300/80 mt-0.5">
                  Follow up with customers to collect remaining balance via Cash or UPI
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button 
                size="sm" 
                className="bg-[#0551F1] text-white hover:bg-[#0551F1]/90 shadow-sm flex-1 sm:flex-none"
                onClick={() => onNavigate?.('bookings')}
              >
                View Bookings
              </Button>
              <button
                onClick={() => setShowAlert(false)}
                className="flex-shrink-0 p-1 text-amber-600 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {quickStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4 bg-card rounded-lg border hover:shadow-md transition-shadow"
          >
            <div className={`p-2 rounded-lg ${stat.bg} flex-shrink-0`}>
              <stat.icon size={20} className={stat.color} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p className="font-semibold text-lg">{stat.value}</p>
              <p className="text-xs text-muted-foreground truncate">{stat.trend}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Enhanced Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="relative overflow-hidden hover:shadow-lg transition-shadow">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-green-600" />
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
                <div className="p-2 sm:p-3 bg-green-100 dark:bg-emerald-950/50 dark:border dark:border-emerald-800/40 rounded-xl">
                  <DollarSign className="w-6 h-6 text-green-600 dark:text-emerald-400" />
                </div>
                <Badge variant="secondary" className="bg-green-50 dark:bg-emerald-950/50 text-green-700 dark:text-emerald-300 dark:border dark:border-emerald-800/40 text-xs">
                  +₹{Math.floor(dynamicData.totalRevenue * 0.15).toLocaleString()} pending
                </Badge>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">{selectedDateRange.label} Revenue</p>
                <p className="text-xl sm:text-2xl font-bold">₹{dynamicData.totalRevenue.toLocaleString()}</p>
                <div className="flex items-start gap-1.5 sm:gap-2 text-xs sm:text-sm text-green-600 dark:text-emerald-400">
                  <TrendingUp size={16} />
                  <span>+12.5% from previous period</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="relative overflow-hidden hover:shadow-lg transition-shadow">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-blue-600" />
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
                <div className="p-2 sm:p-3 bg-blue-100 dark:bg-blue-950/50 dark:border dark:border-blue-800/40 rounded-xl">
                  <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <Badge variant="secondary" className="bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 dark:border dark:border-blue-800/40 text-xs">
                  {dynamicData.upcomingBookings.filter(b => b.status === 'Paid').length} completed
                </Badge>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">{selectedDateRange.label} Bookings</p>
                <p className="text-xl sm:text-2xl font-bold">{dynamicData.totalBookings}</p>
                <div className="flex items-start gap-1.5 sm:gap-2 text-xs sm:text-sm text-blue-600 dark:text-blue-400">
                  <TrendingUp size={16} />
                  <span>{dynamicData.upcomingBookings.filter(b => b.status === 'Pending').length} pending</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="relative overflow-hidden hover:shadow-lg transition-shadow">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-400 to-purple-600" />
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
                <div className="p-2 sm:p-3 bg-purple-100 dark:bg-purple-950/50 dark:border dark:border-purple-800/40 rounded-xl">
                  <Activity className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <Badge variant="secondary" className="bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 dark:border dark:border-purple-800/40 text-xs">
                  {(businessSettings?.facilities || []).filter(f => f.status === 'Active').length}/{(businessSettings?.facilities || []).length} courts
                </Badge>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Occupancy Rate</p>
                <p className="text-xl sm:text-2xl font-bold">{Math.floor(Math.random() * 30) + 70}%</p>
                <div className="flex items-start gap-1.5 sm:gap-2 text-xs sm:text-sm text-purple-600 dark:text-purple-400">
                  <TrendingUp size={16} />
                  <span>{selectedDateRange.key === 'today' ? 'Peak: 6-8 PM' : 'Weekend peaks'}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="relative overflow-hidden hover:shadow-lg transition-shadow">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-orange-600" />
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
                <div className="p-2 sm:p-3 bg-orange-100 dark:bg-orange-950/50 dark:border dark:border-orange-800/40 rounded-xl">
                  <Users className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
                <Badge variant="secondary" className="bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 dark:border dark:border-orange-800/40 text-xs">
                  {staffMembers?.filter(s => s.status === 'Active').length || 5} staff active
                </Badge>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Active Customers</p>
                <p className="text-xl sm:text-2xl font-bold">{(customers || []).filter(c => c.status === 'Premium' || c.status === 'VIP' || c.status === 'Regular').length}</p>
                <div className="flex items-start gap-1.5 sm:gap-2 text-xs sm:text-sm text-orange-600 dark:text-orange-400">
                  <TrendingUp size={16} />
                  <span>{(customers || []).filter(c => c.status === 'VIP').length} VIP members</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Dashboard Sections - Improved Layout */}
      <div className="space-y-6">
        {/* Revenue Details - Full Width */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="w-full">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between space-y-2 sm:space-y-0 pb-4">
              <CardTitle className="text-xl font-semibold">Revenue Details</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-green-50 dark:bg-emerald-950/50 text-green-700 dark:text-emerald-300 dark:border dark:border-emerald-800/40">
                  <ArrowUp size={12} className="mr-1" />
                  12.5%
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{selectedDateRange.label} Revenue</p>
                  <p className="text-2xl font-bold text-[#0551F1]">₹{dynamicData.totalRevenue.toLocaleString()}</p>
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <TrendingUp size={14} />
                    <span>+8.2% from previous period</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Total Profit</p>
                  <p className="text-2xl font-bold">₹{Math.floor(dynamicData.totalRevenue * 0.35).toLocaleString()}</p>
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <TrendingUp size={14} />
                    <span>+15.3% margin</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Collected</p>
                  <p className="text-xl font-bold text-green-600">₹{Math.floor(dynamicData.totalRevenue * 0.85).toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">85% of total</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-xl font-bold text-orange-600">₹{Math.floor(dynamicData.totalRevenue * 0.15).toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">15% of total</p>
                </div>
              </div>
              
              <div className="h-56 sm:h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dynamicData.revenueData} margin={isPhone ? { top: 8, right: 8, left: 0, bottom: 0 } : { top: 20, right: 30, left: 20, bottom: 20 }}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0551F1" stopOpacity={0.3} />
                        <stop offset="50%" stopColor="#0551F1" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#0551F1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="50%" stopColor="#10b981" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
                    <XAxis 
                      dataKey={selectedDateRange.key === 'today' ? 'time' : 'date'} 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fontSize: isPhone ? 10 : 12, fill: 'hsl(var(--muted-foreground))' }}
                      minTickGap={isPhone ? 28 : 5}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false}
                      width={isPhone ? 36 : 60}
                      tick={{ fontSize: isPhone ? 10 : 12, fill: 'hsl(var(--muted-foreground))' }}
                      tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'var(--popover)', 
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        color: 'var(--popover-foreground)',
                        fontSize: '12px',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.4)'
                      }}
                      formatter={(value, name) => [
                        `₹${parseInt(value).toLocaleString()}`, 
                        name === 'revenue' ? 'Revenue' : 'Profit'
                      ]}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#0551F1" 
                      strokeWidth={3}
                      fill="url(#revenueGradient)" 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="profit" 
                      stroke="#10b981" 
                      strokeWidth={2}
                      fill="url(#profitGradient)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Upcoming Bookings - Full Width */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="w-full">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0 pb-4">
              <CardTitle className="text-xl font-semibold">
                {selectedDateRange.label} Bookings ({filteredBookings.length})
              </CardTitle>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Search size={16} className="text-muted-foreground flex-shrink-0" />
                  <Input
                    placeholder="Search bookings..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full sm:w-64"
                  />
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <select
                    value={bookingStatusFilter}
                    onChange={(e) => setBookingStatusFilter(e.target.value)}
                    className="px-3 py-2 border border-border bg-background text-foreground rounded-lg text-sm flex-1 sm:flex-none focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="all">All Status</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                  </select>
                  <Button variant="ghost" size="sm" onClick={() => onNavigate?.('bookings')} className="flex-shrink-0">
                    View All <ChevronRight size={16} />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-h-96 overflow-y-auto">
                {filteredBookings.map((booking) => (
                  <div key={booking.id} className="flex flex-col p-4 border border-border/60 rounded-xl hover:bg-muted/40 transition-colors bg-card/60">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 bg-[#0551F1]/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <Users size={16} className="text-[#0551F1]" />
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${
                            booking.status === 'Paid' ? 'bg-green-50 dark:bg-emerald-950/60 text-green-700 dark:text-emerald-300 border-green-200 dark:border-emerald-800/50' :
                            booking.status === 'Confirmed' ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/50' :
                            'bg-orange-50 dark:bg-amber-950/60 text-orange-700 dark:text-amber-300 border-orange-200 dark:border-amber-800/50'
                          }`}
                        >
                          {booking.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm truncate">{booking.customer}</h4>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Phone size={10} className="flex-shrink-0" />
                        <span className="truncate">{booking.phone}</span>
                      </div>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <p className="truncate">{booking.time}</p>
                        <p className="truncate">{booking.turf} • {booking.sport}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div>
                          <span className="font-medium text-sm">₹{booking.amount}</span>
                          {booking.balanceDue > 0 && (
                            <span className="text-[11px] text-amber-600 block">Due: ₹{booking.balanceDue}</span>
                          )}
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                              <MoreHorizontal size={14} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuLabel>Booking Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => onNavigate?.('bookings')}>
                              <Eye size={14} className="mr-2" />
                              View Calendar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => {
                              const reminderUrl = getWhatsAppReminderLink(booking.rawBooking)
                              window.open(reminderUrl, '_blank')
                              toast.success(`WhatsApp reminder opened for ${booking.customer}!`)
                            }}>
                              <MessageSquare size={14} className="mr-2 text-green-600" />
                              Send WhatsApp Reminder
                            </DropdownMenuItem>
                            {booking.paymentStatus !== 'Paid' && (
                              <>
                                <DropdownMenuItem onClick={() => {
                                  markBookingPaid(booking.id, 'Cash')
                                  toast.success(`Collected balance ₹${booking.balanceDue || booking.amount} from ${booking.customer} via Cash`)
                                }}>
                                  <CheckCircle size={14} className="mr-2 text-green-600" />
                                  Collect Balance (Cash)
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => {
                                  markBookingPaid(booking.id, 'UPI')
                                  toast.success(`Collected balance ₹${booking.balanceDue || booking.amount} from ${booking.customer} via UPI`)
                                }}>
                                  <Zap size={14} className="mr-2 text-blue-600" />
                                  Collect Balance (UPI)
                                </DropdownMenuItem>
                              </>
                            )}
                            <DropdownMenuItem onClick={() => {
                              window.open(`tel:${booking.phone}`, '_self')
                            }}>
                              <Phone size={14} className="mr-2 text-primary" />
                              Call Customer
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => {
                                cancelBooking(booking.id)
                                toast.info(`Booking #${booking.id} for ${booking.customer} has been cancelled`)
                              }}
                              className="text-destructive focus:text-destructive"
                            >
                              <X size={14} className="mr-2" />
                              Cancel Booking
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {filteredBookings.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No bookings found matching your criteria</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Peak Hours and Popular Games - Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Peak Hours Analysis - Left */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="h-full">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold">Peak Hours Analysis</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Active users {selectedDateRange.key === 'today' ? 'throughout the day' : 'in ' + selectedDateRange.label.toLowerCase()}
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dynamicData.peakHoursData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
                      <XAxis 
                        dataKey="time" 
                        axisLine={false} 
                        tickLine={false}
                        tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false}
                        tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                        tickFormatter={(value) => `${value}`}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#0551F1', 
                          border: 'none',
                          borderRadius: '8px',
                          color: 'white',
                          fontSize: '12px',
                          padding: '8px 12px'
                        }}
                        formatter={(value) => [`${value} users`, 'Active Users']}
                        labelStyle={{ color: 'white' }}
                      />
                      <Bar 
                        dataKey="users" 
                        fill="#0551F1"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Popular Games - Right */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="h-full">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold">Popular Games</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Booking distribution by sport ({selectedDateRange.label.toLowerCase()})
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-48 w-full mb-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sportsDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={30}
                        outerRadius={60}
                        paddingAngle={5}
                        dataKey="bookings"
                      >
                        {sportsDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          border: '1px solid var(--border)',
                          borderRadius: '8px',
                          color: 'var(--popover-foreground)',
                          fontSize: '12px'
                        }}
                        formatter={(value, name) => [`${value} bookings`, name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="space-y-3">
                  {sportsDistribution.map((sport, index) => (
                    <div key={sport.sport} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full flex-shrink-0" 
                          style={{ backgroundColor: sport.color }}
                        />
                        <span className="text-sm font-medium">{sport.sport}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{sport.bookings} bookings</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Professional Booking Dialog */}
      <BookingDialog
        isOpen={showBookingDialog}
        onClose={handleCloseBookingDialog}
        selectedTurf={{ name: 'Turf Booking', pricePerHour: 800 }}
      />
    </div>
  )
}