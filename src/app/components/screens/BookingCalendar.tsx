import React, { useState } from 'react'
import { motion } from 'motion/react'
import { 
  Calendar as CalendarIcon, 
  DollarSign,
  Users,
  CheckCircle,
  Clock,
  Phone,
  Edit,
  Trash2,
  TrendingUp,
  BookOpen,
  AlertTriangle,
  Plus,
  Filter,
  Search,
  MapPin,
  Trophy,
  MoreHorizontal,
  Download,
  Banknote,
  MessageSquare,
  QrCode,
  Check
} from 'lucide-react'
import { DateFilter, DateRange, getDefaultDateRange } from '../common/DateFilter'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Calendar } from '../ui/calendar'
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../ui/popover'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog'
import { Textarea } from '../ui/textarea'
import { todaysBookings, financialData, timeSlots } from '../../data/mockData'
import { filterDataByDateRange } from '../common/DateFilter'
import { useTurfigoStore } from '../../context/TurfigoStore'

interface BookingCalendarProps {
  section: string
  onNavigate?: (section: string) => void
}

export const BookingCalendar: React.FC<BookingCalendarProps> = ({ 
  section, 
  onNavigate 
}) => {
  const { 
    bookings: storeBookings, 
    locationBookings,
    locationCourts,
    activeLocationId,
    activeVenue,
    addBooking, 
    updateBooking, 
    cancelBooking,
    deleteBooking, 
    markBookingPaid,
    checkSlotConflict,
    getWhatsAppReminderLink
  } = useTurfigoStore()

  const [activeTab, setActiveTab] = useState('today')
  const [selectedDateRange, setSelectedDateRange] = useState<DateRange>(getDefaultDateRange())
  const [editingBooking, setEditingBooking] = useState<any>(null)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showNewBookingDialog, setShowNewBookingDialog] = useState(false)
  const [bookingToDelete, setBookingToDelete] = useState<any>(null)
  const [collectingBooking, setCollectingBooking] = useState<any>(null)
  const [showCollectDialog, setShowCollectDialog] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [newBooking, setNewBooking] = useState({
    customerName: '',
    phone: '',
    email: '',
    date: '',
    timeSlot: '',
    amount: '',
    paymentMethod: '',
    paymentStatus: '',
    notes: '',
    courtNo: '',
    gameType: ''
  })
  const [newBookingErrors, setNewBookingErrors] = useState<Record<string, string>>({})
  const [editBookingErrors, setEditBookingErrors] = useState<Record<string, string>>({})
  const [newBookingDateOpen, setNewBookingDateOpen] = useState(false)
  const [editBookingDateOpen, setEditBookingDateOpen] = useState(false)

  // Helper function to format dates
  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }
    return date.toLocaleDateString('en-US', options)
  }

  const formatDateForInput = (date: Date) => {
    return date.toISOString().split('T')[0]
  }

  // Time slots for calendar grid
  const calendarTimeSlots = [
    '6:00 AM',
    '7:00 AM', 
    '8:00 AM',
    '9:00 AM',
    '10:00 AM',
    '11:00 AM',
    '12:00 PM',
    '1:00 PM',
    '2:00 PM',
    '3:00 PM',
    '4:00 PM',
    '5:00 PM',
    '6:00 PM',
    '7:00 PM',
    '8:00 PM'
  ]

  // Dynamic courts scoped to the selected turf location (Scale Plan)
  const courts = React.useMemo(() => {
    if (locationCourts && locationCourts.length > 0) {
      return locationCourts.map(c => c.name)
    }
    return ['Court A', 'Court B', 'Court C', 'Court D', 'Court E']
  }, [locationCourts])

  // Get current date for dynamic sample data
  const getCurrentDate = () => new Date().toISOString().split('T')[0]
  const getTomorrowDate = () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return tomorrow.toISOString().split('T')[0]
  }
  const getDateOffset = (offset: number) => {
    const date = new Date()
    date.setDate(date.getDate() + offset)
    return date.toISOString().split('T')[0]
  }

  // Enhanced booking data with proper date formatting for filtering
  const allBookings = [
    // Today's bookings (Dynamic Current Date)
    {
      id: 1,
      timeSlot: "6:00 AM - 7:00 AM",
      customerName: "Morning Runners Club",
      phone: "+91 98765 12345",
      email: "runners@club.com",
      amount: 600,
      status: "paid",
      paymentMethod: "UPI",
      bookingDate: getCurrentDate(),
      date: new Date(),
      courtNo: "Court A",
      gameType: "Football",
      notes: "Early morning practice session"
    },
    {
      id: 2,
      timeSlot: "7:00 AM - 8:00 AM",
      customerName: "Rajesh Kumar",
      phone: "+91 87654 32109",
      email: "rajesh.k@email.com",
      amount: 450,
      status: "confirmed",
      paymentMethod: "Card",
      bookingDate: "2025-08-21",
      date: new Date("2025-08-21"),
      courtNo: "Court B",
      gameType: "Badminton",
      notes: "Personal training session"
    },
    {
      id: 3,
      timeSlot: "8:00 AM - 9:00 AM",
      customerName: "Vikas Reddy", 
      phone: "+91 98765 43210",
      email: "vikas@email.com",
      amount: 800,
      status: "confirmed",
      paymentMethod: "UPI",
      bookingDate: "2025-08-21",
      date: new Date("2025-08-21"),
      courtNo: "Court A",
      gameType: "Basketball",
      notes: "Team practice"
    },
    {
      id: 4,
      timeSlot: "9:00 AM - 10:00 AM",
      customerName: "Priya Sharma",
      phone: "+91 76543 21098",
      email: "priya.s@email.com",
      amount: 550,
      status: "paid",
      paymentMethod: "Cash",
      bookingDate: "2025-08-21",
      date: new Date("2025-08-21"),
      courtNo: "Court C",
      gameType: "Tennis",
      notes: "Coaching session"
    },
    {
      id: 5,
      timeSlot: "10:00 AM - 11:00 AM",
      customerName: "Mumbai Warriors",
      phone: "+91 65432 10987",
      email: "warriors@team.com",
      amount: 900,
      status: "pending",
      paymentMethod: "UPI",
      bookingDate: "2025-08-21",
      date: new Date("2025-08-21"),
      courtNo: "Court A",
      gameType: "Football",
      notes: "Tournament preparation"
    },
    {
      id: 6,
      timeSlot: "11:00 AM - 12:00 PM",
      customerName: "Anita Patel",
      phone: "+91 54321 09876",
      email: "anita.p@email.com",
      amount: 400,
      status: "confirmed",
      paymentMethod: "Card",
      bookingDate: "2025-08-21",
      date: new Date("2025-08-21"),
      courtNo: "Court D",
      gameType: "Badminton",
      notes: "Regular booking"
    },
    {
      id: 7,
      timeSlot: "12:00 PM - 1:00 PM", 
      customerName: "Deepak Mehta",
      phone: "+91 54332 10987",
      email: "deepak@email.com",
      amount: 500,
      status: "paid",
      paymentMethod: "Card",
      bookingDate: "2025-08-21",
      date: new Date("2025-08-21"),
      courtNo: "Court B",
      gameType: "Cricket",
      notes: "Net practice"
    },
    {
      id: 8,
      timeSlot: "1:00 PM - 2:00 PM",
      customerName: "Meera Gupta",
      phone: "+91 21098 76543",
      email: "meera.g@email.com",
      amount: 500,
      status: "pending",
      paymentMethod: "UPI",
      bookingDate: "2025-08-21",
      date: new Date("2025-08-21"),
      courtNo: "Court A",
      gameType: "Football",
      notes: "Ladies team practice"
    },
    {
      id: 9,
      timeSlot: "2:00 PM - 3:00 PM",
      customerName: "Tech Solutions FC",
      phone: "+91 43210 98765",
      email: "tech@solutions.com",
      amount: 750,
      status: "confirmed",
      paymentMethod: "UPI",
      bookingDate: "2025-08-21",
      date: new Date("2025-08-21"),
      courtNo: "Court C",
      gameType: "Football",
      notes: "Corporate team building"
    },
    {
      id: 10,
      timeSlot: "3:00 PM - 4:00 PM",
      customerName: "Ravi Singh",
      phone: "+91 32109 87654",
      email: "ravi.s@email.com",
      amount: 600,
      status: "paid",
      paymentMethod: "Card",
      bookingDate: "2025-08-21",
      date: new Date("2025-08-21"),
      courtNo: "Court E",
      gameType: "Basketball",
      notes: "Personal practice"
    },

    // Yesterday's bookings (2025-08-20)
    {
      id: 11,
      timeSlot: "9:00 AM - 10:00 AM",
      customerName: "Team Eagles",
      phone: "+91 21098 76543", 
      email: "eagles@team.com",
      amount: 800,
      status: "paid",
      paymentMethod: "Card",
      bookingDate: "2025-08-20",
      date: new Date("2025-08-20"),
      courtNo: "Court A",
      gameType: "Tennis",
      notes: "Match preparation"
    },
    {
      id: 12,
      timeSlot: "6:00 PM - 7:00 PM",
      customerName: "Evening Sports Club",
      phone: "+91 10987 65432",
      email: "evening@sports.com",
      amount: 650,
      status: "paid",
      paymentMethod: "UPI",
      bookingDate: "2025-08-20",
      date: new Date("2025-08-20"),
      courtNo: "Court B",
      gameType: "Football",
      notes: "Regular evening slot"
    },

    // Previous week bookings
    {
      id: 13,
      timeSlot: "10:00 AM - 11:00 AM",
      customerName: "Arjun Mehta",
      phone: "+91 98765 43211",
      email: "arjun.m@email.com",
      amount: 600,
      status: "paid", 
      paymentMethod: "UPI",
      bookingDate: "2025-08-19",
      date: new Date("2025-08-19"),
      courtNo: "Court B",
      gameType: "Football",
      notes: "Weekly training"
    },
    {
      id: 14,
      timeSlot: "11:00 AM - 12:00 PM",
      customerName: "Tennis Club",
      phone: "+91 21098 76543",
      email: "info@tennisclub.com",
      amount: 500,
      status: "paid",
      paymentMethod: "Card",
      bookingDate: "2025-08-18",
      date: new Date("2025-08-18"),
      courtNo: "Court D",
      gameType: "Cricket",
      notes: "Club tournament"
    },
    {
      id: 15, 
      timeSlot: "2:00 PM - 3:00 PM",
      customerName: "Boxing Academy",
      phone: "+91 87654 32108",
      email: "boxing@academy.com",
      amount: 700,
      status: "paid",
      paymentMethod: "Cash",
      bookingDate: "2025-08-17",
      date: new Date("2025-08-17"),
      courtNo: "Court E",
      gameType: "Basketball",
      notes: "Cross-training session"
    }
  ]

  // Upcoming bookings with future dates
  const upcomingBookings = [
    // Tomorrow (2025-08-22)
    {
      id: 101,
      timeSlot: "6:00 AM - 7:00 AM",
      customerName: "Early Birds FC",
      phone: "+91 98765 11111",
      email: "earlybirds@fc.com",
      amount: 550,
      status: "confirmed",
      paymentMethod: "UPI",
      bookingDate: "2025-08-22",
      date: new Date("2025-08-22"),
      courtNo: "Court A",
      gameType: "Football",
      notes: "Regular morning slot"
    },
    {
      id: 102,
      timeSlot: "8:00 AM - 9:00 AM",
      customerName: "Fitness First",
      phone: "+91 87654 22222",
      email: "fitness@first.com",
      amount: 400,
      status: "paid",
      paymentMethod: "Card",
      bookingDate: "2025-08-22",
      date: new Date("2025-08-22"),
      courtNo: "Court B",
      gameType: "Badminton",
      notes: "Fitness training"
    },
    {
      id: 103,
      timeSlot: "9:00 AM - 10:00 AM",
      customerName: "Vikash Sharma",
      phone: "+91 98765 43212",
      email: "vikash.s@email.com",
      amount: 600,
      status: "paid",
      paymentMethod: "UPI",
      bookingDate: "2025-08-22",
      date: new Date("2025-08-22"),
      courtNo: "Court A",
      gameType: "Football",
      notes: "Personal training"
    },
    {
      id: 104,
      timeSlot: "10:00 AM - 11:00 AM",
      customerName: "Chennai Super Stars",
      phone: "+91 76543 33333",
      email: "chennai@superstars.com",
      amount: 850,
      status: "confirmed",
      paymentMethod: "UPI",
      bookingDate: "2025-08-22",
      date: new Date("2025-08-22"),
      courtNo: "Court C",
      gameType: "Cricket",
      notes: "Team practice session"
    },
    {
      id: 105,
      timeSlot: "4:00 PM - 5:00 PM",
      customerName: "Youth Basketball League",
      phone: "+91 65432 44444",
      email: "youth@basketball.com",
      amount: 700,
      status: "pending",
      paymentMethod: "Card",
      bookingDate: "2025-08-22",
      date: new Date("2025-08-22"),
      courtNo: "Court E",
      gameType: "Basketball",
      notes: "Youth league training"
    },

    // Day after tomorrow (2025-08-23)
    {
      id: 106,
      timeSlot: "2:00 PM - 3:00 PM", 
      customerName: "Anjali Patel",
      phone: "+91 87654 32110",
      email: "anjali.p@email.com",
      amount: 800,
      status: "pending",
      paymentMethod: "Card",
      bookingDate: "2025-08-23",
      date: new Date("2025-08-23"),
      courtNo: "Court B",
      gameType: "Cricket",
      notes: "Ladies cricket practice"
    },
    {
      id: 107,
      timeSlot: "3:00 PM - 4:00 PM",
      customerName: "Corporate Challengers",
      phone: "+91 54321 55555",
      email: "corporate@challengers.com",
      amount: 750,
      status: "confirmed",
      paymentMethod: "UPI",
      bookingDate: "2025-08-23",
      date: new Date("2025-08-23"),
      courtNo: "Court A",
      gameType: "Football",
      notes: "Corporate tournament"
    },
    {
      id: 108,
      timeSlot: "6:00 PM - 7:00 PM",
      customerName: "Tennis Masters",
      phone: "+91 43210 66666",
      email: "tennis@masters.com",
      amount: 650,
      status: "paid",
      paymentMethod: "Card",
      bookingDate: "2025-08-23",
      date: new Date("2025-08-23"),
      courtNo: "Court D",
      gameType: "Tennis",
      notes: "Advanced training"
    },

    // Weekend bookings (2025-08-24)
    {
      id: 109,
      timeSlot: "4:00 PM - 5:00 PM",
      customerName: "Ravi Kumar", 
      phone: "+91 76543 21099",
      email: "ravi.k@email.com",
      amount: 700,
      status: "confirmed",
      paymentMethod: "Cash",
      bookingDate: "2025-08-24",
      date: new Date("2025-08-24"),
      courtNo: "Court C",
      gameType: "Basketball",
      notes: "Weekend practice"
    },
    {
      id: 110,
      timeSlot: "5:00 PM - 6:00 PM",
      customerName: "Weekend Warriors",
      phone: "+91 32109 77777",
      email: "weekend@warriors.com",
      amount: 800,
      status: "paid",
      paymentMethod: "UPI",
      bookingDate: "2025-08-24",
      date: new Date("2025-08-24"),
      courtNo: "Court A",
      gameType: "Football",
      notes: "Weekend league match"
    },

    // Sunday bookings (2025-08-25)
    {
      id: 111,
      timeSlot: "7:00 PM - 8:00 PM",
      customerName: "Sunita Singh",
      phone: "+91 65432 10988", 
      email: "sunita.s@email.com",
      amount: 900,
      status: "paid",
      paymentMethod: "UPI",
      bookingDate: "2025-08-25",
      date: new Date("2025-08-25"),
      courtNo: "Court D",
      gameType: "Tennis",
      notes: "Evening tennis session"
    },
    {
      id: 112,
      timeSlot: "8:00 AM - 9:00 AM",
      customerName: "Sunday Morning Club",
      phone: "+91 21098 88888",
      email: "sunday@morning.com",
      amount: 600,
      status: "confirmed",
      paymentMethod: "Card",
      bookingDate: "2025-08-25",
      date: new Date("2025-08-25"),
      courtNo: "Court B",
      gameType: "Badminton",
      notes: "Sunday morning session"
    },

    // Monday bookings (2025-08-26)
    {
      id: 113,
      timeSlot: "10:00 AM - 11:00 AM",
      customerName: "Manoj Gupta",
      phone: "+91 54321 09877",
      email: "manoj.g@email.com",
      amount: 650,
      status: "pending", 
      paymentMethod: "Card",
      bookingDate: "2025-08-26",
      date: new Date("2025-08-26"),
      courtNo: "Court E",
      gameType: "Football",
      notes: "Monday morning slot"
    },
    {
      id: 114,
      timeSlot: "7:00 PM - 8:00 PM",
      customerName: "Professional League",
      phone: "+91 10987 99999",
      email: "pro@league.com",
      amount: 950,
      status: "confirmed",
      paymentMethod: "UPI",
      bookingDate: "2025-08-26",
      date: new Date("2025-08-26"),
      courtNo: "Court A",
      gameType: "Cricket",
      notes: "Professional training"
    },

    // Extended future bookings (2025-08-27)
    {
      id: 115,
      timeSlot: "11:00 AM - 12:00 PM",
      customerName: "Academy Stars",
      phone: "+91 99888 77666",
      email: "academy@stars.com",
      amount: 750,
      status: "pending",
      paymentMethod: "UPI",
      bookingDate: "2025-08-27",
      date: new Date("2025-08-27"),
      courtNo: "Court C",
      gameType: "Basketball",
      notes: "Academy training session"
    },
    {
      id: 116,
      timeSlot: "3:00 PM - 4:00 PM",
      customerName: "Elite Sports Club",
      phone: "+91 88777 66555",
      email: "elite@sports.com",
      amount: 850,
      status: "confirmed",
      paymentMethod: "Card",
      bookingDate: "2025-08-27",
      date: new Date("2025-08-27"),
      courtNo: "Court D",
      gameType: "Tennis",
      notes: "Elite level training"
    }
  ]

  // Map reactive store bookings from TurfigoStore scoped to location
  const allCombinedBookings = React.useMemo(() => {
    const activeList = locationBookings || storeBookings || []
    return activeList.map(b => {
      const totalAmt = b.amount !== undefined ? b.amount : ((b as any).totalAmount || 1200)
      const isPaid = b.paymentStatus === 'Paid' || b.paymentStatus === 'paid' || b.status === 'completed'
      const isAdvance = b.paymentStatus === 'Advance Paid' || b.paymentStatus === 'partial' || b.status === 'confirmed'
      const advance = b.advancePaid !== undefined ? b.advancePaid : (isPaid ? totalAmt : (isAdvance ? 200 : 0))
      const due = b.remainingBalance !== undefined ? b.remainingBalance : (isPaid ? 0 : Math.max(0, totalAmt - advance))
      const courtNameRaw = b.courtName || (b as any).court || 'Court A'
      const courtNo = courtNameRaw.includes('Court') ? courtNameRaw.split(' (')[0] : courtNameRaw
      
      return {
        id: b.id,
        timeSlot: b.timeSlot,
        customerName: b.customerName,
        phone: b.customerPhone,
        email: b.customerEmail || '',
        amount: totalAmt,
        advancePaid: advance,
        balanceDue: due,
        status: isPaid ? 'paid' : (isAdvance ? 'confirmed' : b.status.toLowerCase()),
        paymentMethod: b.paymentMethod,
        paymentStatus: b.paymentStatus,
        bookingDate: b.date,
        date: new Date(b.date),
        courtNo: courtNo,
        courtFullName: courtNameRaw,
        gameType: b.sport,
        notes: b.notes || '',
        locationId: b.locationId
      }
    })
  }, [locationBookings, storeBookings])

  // Filter bookings based on selected date range
  const filteredBookings = React.useMemo(() => {
    return filterDataByDateRange(allCombinedBookings, selectedDateRange)
  }, [allCombinedBookings, selectedDateRange])

  // Calculate metrics from filtered bookings data
  const metrics = React.useMemo(() => {
    const totalRevenue = filteredBookings.reduce((sum, booking) => sum + booking.amount, 0)
    const totalBookings = filteredBookings.length
    const paidBookings = filteredBookings.filter(b => b.status.toLowerCase() === 'paid').length
    const pendingBookings = filteredBookings.filter(b => b.status.toLowerCase() === 'pending').length
    const occupancyRate = Math.round((totalBookings / (courts.length * calendarTimeSlots.length)) * 100)
    
    return {
      totalRevenue,
      totalBookings,
      paidBookings,
      pendingBookings,
      occupancyRate: Math.min(occupancyRate, 100) // Cap at 100%
    }
  }, [filteredBookings])

  // Separate today's bookings
  const todayBookings = React.useMemo(() => {
    const today = new Date().toDateString()
    return allCombinedBookings.filter(booking => 
      new Date(booking.bookingDate).toDateString() === today
    )
  }, [allCombinedBookings])

  // Upcoming bookings: All future bookings (independent of Today filter to prevent false empty state!)
  const currentUpcomingBookings = React.useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return allCombinedBookings.filter(booking => {
      const bDate = new Date(booking.bookingDate)
      bDate.setHours(0, 0, 0, 0)
      return bDate.getTime() > today.getTime()
    })
  }, [allCombinedBookings])

  // Convert time to slot format
  const convertTimeToSlotFormat = (time: string) => {
    const [hour, period] = time.split(' ')
    const nextHour = period === 'AM' 
      ? (parseInt(hour) === 12 ? '1:00 PM' : parseInt(hour) === 11 ? '12:00 PM' : `${parseInt(hour) + 1}:00 AM`)
      : (parseInt(hour) === 12 ? '1:00 PM' : `${parseInt(hour) + 1}:00 PM`)
    return `${time} - ${nextHour}`
  }

  // Get booking for specific time and court on selected calendar date
  const getBookingForSlot = (timeSlot: string, court: string) => {
    const fullTimeSlot = convertTimeToSlotFormat(timeSlot)
    const activeDateStr = (selectedDate || new Date()).toDateString()
    return allCombinedBookings.find(booking => {
      const matchDate = new Date(booking.bookingDate).toDateString() === activeDateStr
      const matchCourt = booking.courtNo === court || booking.courtFullName?.startsWith(court)
      const matchTime = booking.timeSlot === fullTimeSlot || booking.timeSlot.startsWith(timeSlot.split(' ')[0])
      return matchDate && matchCourt && matchTime
    })
  }

  // Handle new booking for specific slot
  const handleNewBookingForSlot = (timeSlot: string, court: string) => {
    const fullTimeSlot = convertTimeToSlotFormat(timeSlot)
    setNewBooking({
      customerName: '',
      phone: '',
      email: '',
      date: formatDateForInput(new Date()),
      timeSlot: fullTimeSlot,
      amount: '',
      paymentMethod: '',
      paymentStatus: '',
      notes: '',
      courtNo: court,
      gameType: ''
    })
    setNewBookingErrors({})
    setNewBookingDateOpen(false)
    setShowNewBookingDialog(true)
  }

  // Filter bookings based on status and search
  const getFilteredBookings = (bookingsList: any[]) => {
    return bookingsList.filter(booking => {
      const matchesStatus = statusFilter === 'all' || booking.status.toLowerCase() === statusFilter.toLowerCase()
      const matchesSearch = searchQuery === '' || 
        booking.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.phone.includes(searchQuery) ||
        booking.courtNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.gameType.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesStatus && matchesSearch
    })
  }

  // Get bookings for selected calendar date
  const getCalendarBookings = () => {
    if (!selectedDate) return []
    const dateStr = selectedDate.toDateString()
    return allCombinedBookings.filter(booking => {
      return new Date(booking.bookingDate).toDateString() === dateStr
    })
  }

  // Get status badge component
  const getStatusBadge = (status: string) => {
    const statusLower = status.toLowerCase()
    if (statusLower === 'pending') {
      return (
        <Badge className="bg-orange-500 text-white text-xs px-2 py-1 rounded">
          Pending
        </Badge>
      )
    } else if (statusLower === 'confirmed') {
      return (
        <Badge className="bg-blue-500 text-white text-xs px-2 py-1 rounded">
          Confirmed
        </Badge>
      )
    } else if (statusLower === 'booked') {
      return (
        <Badge className="bg-blue-600 text-white text-xs px-2 py-1 rounded">
          Booked
        </Badge>
      )
    } else {
      return (
        <Badge className="bg-green-500 text-white text-xs px-2 py-1 rounded">
          Paid
        </Badge>
      )
    }
  }

  // Render booking card for calendar grid
  const renderBookingCard = (booking: any) => (
    <div className="relative bg-card border border-border rounded-xl p-3 shadow-sm hover:shadow-md hover:border-border/90 transition-all cursor-pointer group text-card-foreground">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-sm text-foreground truncate">{booking.customerName}</h4>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 hover:bg-muted"
                >
                  <MoreHorizontal size={12} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {booking.status !== 'paid' && (
                  <DropdownMenuItem
                    className="cursor-pointer text-emerald-600 focus:text-emerald-600 font-medium"
                    onClick={() => handleOpenCollect(booking)}
                  >
                    <Banknote size={14} className="mr-2" />
                    Collect ₹{booking.balanceDue || booking.amount}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => handleEditBooking(booking)}
                >
                  <Edit size={14} className="mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer text-red-600 focus:text-red-600"
                  onClick={() => handleDeleteBooking(booking)}
                >
                  <Trash2 size={14} className="mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {getStatusBadge(booking.status)}
        <div className="text-sm font-semibold text-foreground">₹{booking.amount}</div>
      </div>
    </div>
  )

  // Render empty slot with add button
  const renderEmptySlot = (timeSlot: string, court: string) => (
    <div className="h-20 border border-border/40 rounded-xl flex items-center justify-center hover:border-border hover:bg-muted/30 transition-colors">
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-muted"
        onClick={() => handleNewBookingForSlot(timeSlot, court)}
      >
        <Plus size={16} />
      </Button>
    </div>
  )

  // Validate booking form
  const validateBookingForm = (booking: any, isEdit: boolean = false) => {
    const errors: Record<string, string> = {}
    
    if (!booking.customerName?.trim()) {
      errors.customerName = 'Customer name is required'
    }
    
    if (!booking.phone?.trim()) {
      errors.phone = 'Phone number is required'
    } else if (!/^\+91\s?\d{5}\s?\d{5}$/.test(booking.phone.trim())) {
      errors.phone = 'Please enter a valid phone number (+91 XXXXX XXXXX)'
    }
    
    if (!booking.date && !isEdit) {
      errors.date = 'Date is required'
    } else if (!booking.bookingDate && isEdit) {
      errors.date = 'Date is required'
    }
    
    if (!booking.timeSlot) {
      errors.timeSlot = 'Time slot is required'
    }
    
    if (!booking.amount || parseInt(booking.amount) <= 0) {
      errors.amount = 'Valid amount is required'
    }
    
    if (!booking.paymentMethod) {
      errors.paymentMethod = 'Payment method is required'
    }
    
    if (!booking.paymentStatus && !isEdit) {
      errors.paymentStatus = 'Payment status is required'
    } else if (!booking.status && isEdit) {
      errors.status = 'Payment status is required'
    }

    if (!booking.courtNo) {
      errors.courtNo = 'Court number is required'
    }

    if (!booking.gameType) {
      errors.gameType = 'Game type is required'
    }
    
    return errors
  }

  // Handle new booking
  const handleNewBooking = () => {
    setNewBooking({
      customerName: '',
      phone: '',
      email: '',
      date: '',
      timeSlot: '',
      amount: '',
      paymentMethod: '',
      paymentStatus: '',
      notes: '',
      courtNo: '',
      gameType: ''
    })
    setNewBookingErrors({})
    setNewBookingDateOpen(false)
    setShowNewBookingDialog(true)
  }

  // Handle cancel new booking
  const handleCancelNewBooking = () => {
    setNewBooking({
      customerName: '',
      phone: '',
      email: '',
      date: '',
      timeSlot: '',
      amount: '',
      paymentMethod: '',
      paymentStatus: '',
      notes: '',
      courtNo: '',
      gameType: ''
    })
    setNewBookingErrors({})
    setNewBookingDateOpen(false)
    setShowNewBookingDialog(false)
  }

  // Handle cancel edit booking
  const handleCancelEditBooking = () => {
    setEditingBooking(null)
    setEditBookingErrors({})
    setEditBookingDateOpen(false)
    setShowEditDialog(false)
  }

  // Save new booking
  const saveNewBooking = () => {
    const errors = validateBookingForm(newBooking)
    setNewBookingErrors(errors)
    
    if (Object.keys(errors).length > 0) {
      return // Don't save if there are validation errors
    }

    // Check slot conflict across the store
    const isConflict = checkSlotConflict(newBooking.courtNo, newBooking.date, newBooking.timeSlot)
    if (isConflict) {
      toast.error('Slot Conflict!', {
        description: `${newBooking.courtNo} is already booked on ${newBooking.date} for ${newBooking.timeSlot}. Please select another time or court.`,
        duration: 5000
      })
      return
    }

    const createdBooking = addBooking({
      customerName: newBooking.customerName.trim(),
      customerPhone: newBooking.phone.trim(),
      customerEmail: newBooking.email?.trim() || '',
      court: newBooking.courtNo,
      sport: newBooking.gameType || 'Football',
      date: newBooking.date,
      timeSlot: newBooking.timeSlot,
      totalAmount: parseInt(newBooking.amount) || 1000,
      advancePaid: newBooking.paymentStatus === 'paid' ? parseInt(newBooking.amount) || 1000 : 0,
      balanceDue: newBooking.paymentStatus === 'paid' ? 0 : parseInt(newBooking.amount) || 1000,
      paymentStatus: newBooking.paymentStatus === 'paid' ? 'Paid' : 'Pending',
      paymentMethod: newBooking.paymentMethod || 'Cash',
      status: 'Confirmed',
      source: 'owner',
      notes: newBooking.notes?.trim() || ''
    })

    // Success feedback with toast
    toast.success('Booking Created Successfully!', {
      description: `${createdBooking.customerName} • ${createdBooking.timeSlot} • ${createdBooking.court}`,
      duration: 4000,
    })
    
    // Reset form and close dialog
    handleCancelNewBooking()
  }

  // Handle edit booking
  const handleEditBooking = (booking: any) => {
    setEditingBooking({ ...booking })
    setEditBookingErrors({})
    setEditBookingDateOpen(false)
    setShowEditDialog(true)
  }

  // Handle delete booking
  const handleDeleteBooking = (booking: any) => {
    setBookingToDelete(booking)
    setShowDeleteDialog(true)
  }

  // Confirm delete booking
  const confirmDeleteBooking = () => {
    if (bookingToDelete) {
      deleteBooking(bookingToDelete.id)
      
      // Success feedback with toast
      toast.success('Booking Removed Successfully!', {
        description: `${bookingToDelete.customerName} • ${bookingToDelete.timeSlot}`,
        duration: 4000,
      })
      
      setShowDeleteDialog(false)
      setBookingToDelete(null)
    }
  }

  // Quick Counter Payment & Balance Collection Flow
  const handleOpenCollect = (booking: any) => {
    setCollectingBooking(booking)
    setShowCollectDialog(true)
  }

  const handleConfirmCollect = (method: 'Cash' | 'UPI' | 'Card') => {
    if (!collectingBooking) return
    const dueAmount = collectingBooking.balanceDue || collectingBooking.amount
    markBookingPaid(collectingBooking.id, method)
    toast.success(`₹${dueAmount} Collected via ${method}!`, {
      description: `Booking #${collectingBooking.id} for ${collectingBooking.customerName} marked fully paid.`,
      duration: 4000
    })
    setShowCollectDialog(false)
    setCollectingBooking(null)
  }

  // Save edited booking
  const saveEditedBooking = () => {
    if (!editingBooking) return
    
    const errors = validateBookingForm(editingBooking, true)
    setEditBookingErrors(errors)
    
    if (Object.keys(errors).length > 0) {
      return // Don't save if there are validation errors
    }

    // Clean and prepare the updated booking data
    updateBooking(editingBooking.id, {
      customerName: editingBooking.customerName.trim(),
      customerPhone: editingBooking.phone.trim(),
      customerEmail: editingBooking.email?.trim() || '',
      totalAmount: parseInt(editingBooking.amount.toString()) || 0,
      notes: editingBooking.notes?.trim() || '',
      paymentStatus: editingBooking.status === 'paid' ? 'Paid' : editingBooking.status === 'confirmed' ? 'Advance Paid' : 'Pending',
      court: editingBooking.courtNo,
      sport: editingBooking.gameType,
      timeSlot: editingBooking.timeSlot
    })
    
    // Success feedback with toast
    toast.success('Booking Updated Successfully!', {
      description: `${editingBooking.customerName} • ${editingBooking.timeSlot} • ${editingBooking.courtNo}`,
      duration: 4000,
    })
    
    // Reset and close
    handleCancelEditBooking()
  }

  const formatPhoneNumber = (phone: string) => {
    // Format phone to match the display in the image
    return phone.replace(/(\+91\s?)(\d{5})\s?(\d{5})/, '$1$2 $3')
  }

  const getStatusBadgeForList = (status: string, paymentMethod: string) => {
    const statusLower = status.toLowerCase()
    if (statusLower === 'pending') {
      return (
        <Badge variant="outline" className="bg-orange-50 dark:bg-amber-950/60 text-orange-600 dark:text-amber-300 border-orange-200 dark:border-amber-800/50">
          Pending ({paymentMethod})
        </Badge>
      )
    } else if (statusLower === 'confirmed') {
      return (
        <Badge variant="outline" className="bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 border-blue-200 dark:border-blue-800/50">
          Confirmed ({paymentMethod})
        </Badge>
      )
    } else {
      return (
        <Badge variant="outline" className="bg-green-50 dark:bg-emerald-950/60 text-green-600 dark:text-emerald-300 border-green-200 dark:border-emerald-800/50">
          Paid ({paymentMethod})
        </Badge>
      )
    }
  }

  const getGameIcon = (gameType: string) => {
    switch (gameType.toLowerCase()) {
      case 'football':
        return '⚽'
      case 'cricket':
        return '🏏'
      case 'basketball':
        return '🏀'
      case 'tennis':
        return '🎾'
      default:
        return '🏃'
    }
  }

  const renderBookingItem = (booking: any, showDate: boolean = false) => (
    <motion.div
      key={booking.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between p-3 sm:p-4 border border-border/60 rounded-xl hover:bg-muted/40 transition-colors bg-card/60"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 min-w-0">
        <div className="flex items-center gap-1 text-muted-foreground">
          <Clock size={16} />
          <span className="text-sm font-medium text-foreground">{booking.timeSlot}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <Users size={16} className="text-muted-foreground" />
          <span className="font-medium text-foreground">{booking.customerName}</span>
        </div>
        
        <div className="flex items-center gap-1 text-muted-foreground">
          <Phone size={14} />
          <span className="text-sm">{formatPhoneNumber(booking.phone)}</span>
        </div>

        <div className="flex items-center gap-1 text-muted-foreground">
          <MapPin size={14} />
          <span className="text-sm font-medium text-foreground">{booking.courtNo}</span>
        </div>

        <div className="flex items-center gap-1 text-muted-foreground">
          <span className="text-sm">{getGameIcon(booking.gameType)}</span>
          <span className="text-sm font-medium text-foreground">{booking.gameType}</span>
        </div>

        {showDate && (
          <div className="flex items-center gap-1 text-muted-foreground">
            <CalendarIcon size={14} />
            <span className="text-sm font-medium text-foreground">{booking.bookingDate}</span>
          </div>
        )}
      </div>
      
      <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2 sm:gap-3 border-t border-border/50 pt-3 xl:border-0 xl:pt-0">
        <div className="text-left xl:text-right">
          <div className="font-semibold text-lg text-foreground">₹{booking.amount}</div>
          {getStatusBadgeForList(booking.status, booking.paymentMethod)}
          {booking.balanceDue > 0 && (
            <div className="text-xs text-amber-500 font-semibold mt-0.5">
              Due: ₹{booking.balanceDue}
            </div>
          )}
        </div>

        {/* WhatsApp reminder / confirmation pass */}
        <Button
          variant="outline"
          size="sm"
          className="h-8 px-2 text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/40"
          title="Share WhatsApp Booking Pass & Reminder"
          onClick={() => {
            const rawBooking = storeBookings.find(b => String(b.id) === String(booking.id))
            if (rawBooking) {
              const url = getWhatsAppReminderLink(rawBooking)
              window.open(url, '_blank')
            }
          }}
        >
          <MessageSquare size={13} className="mr-1" />
          <span className="hidden sm:inline text-xs">WhatsApp</span>
        </Button>

        {/* Quick 1-click counter balance collection for pending / partial bookings */}
        {booking.status !== 'paid' && (booking.balanceDue > 0 || booking.status === 'pending') && (
          <Button
            size="sm"
            className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs shadow-sm"
            onClick={() => handleOpenCollect(booking)}
            title="Fast counter balance settlement"
          >
            <Banknote size={13} className="mr-1" />
            Collect ₹{booking.balanceDue || booking.amount}
          </Button>
        )}
        
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0 hover:bg-blue-50" 
            onClick={() => handleEditBooking(booking)}
            title="Edit Booking"
          >
            <Edit size={14} className="text-blue-600" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0 hover:bg-red-50" 
            onClick={() => handleDeleteBooking(booking)}
            title="Delete Booking"
          >
            <Trash2 size={14} className="text-red-600" />
          </Button>
        </div>
      </div>
    </motion.div>
  )

  const filteredTodayBookings = getFilteredBookings(todayBookings)
  const filteredUpcomingBookings = getFilteredBookings(currentUpcomingBookings)
  const calendarBookings = getCalendarBookings()

  return (
    <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Booking & Calendar</h1>
          <p className="text-muted-foreground mt-1">
            Manage bookings and view calendar schedules
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <DateFilter 
            selectedRange={selectedDateRange}
            onRangeChange={setSelectedDateRange}
          />
          <Button variant="outline" className="gap-2 flex-1 sm:flex-none">
            <Download size={16} />
            <span className="sm:hidden">Export</span><span className="hidden sm:inline">Export Report</span>
          </Button>
          <Button onClick={handleNewBooking} className="bg-[#0551F1] hover:bg-[#0551F1]/90 gap-2 flex-1 sm:flex-none">
            <Plus size={16} />
            New Booking
          </Button>
        </div>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <Card className="bg-card border border-border shadow-sm">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-green-100 dark:bg-green-950/40 rounded-lg flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Revenue</p>
                <p className="text-base sm:text-xl font-bold truncate">₹{metrics.totalRevenue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border border-border shadow-sm">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-100 dark:bg-blue-950/40 rounded-lg flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Bookings</p>
                <p className="text-base sm:text-xl font-bold truncate">{metrics.totalBookings}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border border-border shadow-sm">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-emerald-100 dark:bg-emerald-950/40 rounded-lg flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Paid</p>
                <p className="text-base sm:text-xl font-bold truncate">{metrics.paidBookings}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border border-border shadow-sm">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-orange-100 dark:bg-orange-950/40 rounded-lg flex items-center justify-center flex-shrink-0">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Pending</p>
                <p className="text-base sm:text-xl font-bold truncate">{metrics.pendingBookings}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border border-border shadow-sm col-span-2 sm:col-span-1">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-purple-100 dark:bg-purple-950/40 rounded-lg flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Occupancy</p>
                <p className="text-base sm:text-xl font-bold truncate">{metrics.occupancyRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs Navigation */}
      <div className="mb-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex items-center justify-between gap-3">
            <TabsList className="grid w-full sm:w-[500px] grid-cols-3 bg-muted h-11 sm:h-12 p-1">
              <TabsTrigger value="today" className="data-[state=active]:bg-card font-medium text-xs sm:text-sm px-2 sm:px-4">
                Today
              </TabsTrigger>
              <TabsTrigger value="upcoming" className="data-[state=active]:bg-card font-medium text-xs sm:text-sm px-2 sm:px-4">
                Upcoming
              </TabsTrigger>  
              <TabsTrigger value="calendar" className="data-[state=active]:bg-card font-medium text-xs sm:text-sm px-2 sm:px-4">
                Calendar View
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Today's Bookings Tab with Status Filter */}
          <TabsContent value="today" className="space-y-4 mt-6">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Filter size={16} className="text-gray-500" />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center gap-2 flex-1 basis-full sm:basis-auto min-w-0 sm:min-w-[12rem] max-w-md">
                <Search size={16} className="text-gray-500" />
                <Input
                  placeholder="Search by name, phone, court, or game..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
              </div>
              
              <div className="text-sm text-gray-600">
                Showing {filteredTodayBookings.length} of {todayBookings.length} bookings
              </div>
            </div>
            
            {filteredTodayBookings.length > 0 ? (
              filteredTodayBookings.map((booking) => renderBookingItem(booking, false))
            ) : (
              <div className="text-center py-12 text-gray-500">
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No bookings found matching your criteria</p>
              </div>
            )}
          </TabsContent>

          {/* Upcoming Tab */}
          <TabsContent value="upcoming" className="space-y-4 mt-6">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-4">
              <div className="flex items-center gap-2 flex-1 basis-full sm:basis-auto min-w-0 sm:min-w-[12rem] max-w-md">
                <Search size={16} className="text-gray-500" />
                <Input
                  placeholder="Search by name, phone, court, or game..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
              </div>
              
              <div className="text-sm text-gray-600">
                Showing {filteredUpcomingBookings.length} of {currentUpcomingBookings.length} upcoming bookings
              </div>
            </div>
            
            {filteredUpcomingBookings.length > 0 ? (
              filteredUpcomingBookings.map((booking) => renderBookingItem(booking, true))
            ) : (
              <div className="text-center py-12 text-gray-500">
                <CalendarIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No upcoming bookings found matching your criteria</p>
              </div>
            )}
          </TabsContent>

          {/* Calendar View Tab - Enhanced Grid Layout */}
          <TabsContent value="calendar" className="mt-6">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-semibold">
                    Today's Schedule - {formatDate(new Date())}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <div className="min-w-[900px]">
                    {/* Header Row */}
                    <div className="grid grid-cols-6 gap-px bg-border rounded-t-xl overflow-hidden">
                      <div className="bg-muted/60 p-3 text-center font-medium text-foreground border-r border-border">
                        Time Slots
                      </div>
                      {courts.map((court) => (
                        <div key={court} className="bg-muted/60 p-3 text-center font-medium text-foreground">
                          {court}
                        </div>
                      ))}
                    </div>

                    {/* Time Slot Rows */}
                    <div className="bg-card rounded-b-xl overflow-hidden border border-border border-t-0">
                      {calendarTimeSlots.map((timeSlot, index) => (
                        <div key={timeSlot} className={`grid grid-cols-6 gap-px ${index !== calendarTimeSlots.length - 1 ? 'border-b border-border/50' : ''}`}>
                          {/* Time Column */}
                          <div className="p-3 text-center font-medium text-muted-foreground bg-muted/20 border-r border-border/50">
                            {timeSlot}
                          </div>
                          
                          {/* Court Columns */}
                          {courts.map((court) => {
                            const booking = getBookingForSlot(timeSlot, court)
                            return (
                              <div key={`${timeSlot}-${court}`} className="p-2">
                                {booking ? renderBookingCard(booking) : renderEmptySlot(timeSlot, court)}
                              </div>
                            )
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* New Booking Dialog */}
      <Dialog open={showNewBookingDialog} onOpenChange={setShowNewBookingDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-semibold">Create New Booking</DialogTitle>
            <DialogDescription className="text-gray-600">
              Enter the booking details below. All fields marked with * are required.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Customer Name & Phone Number Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName" className="text-base font-medium">
                  Customer Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="customerName"
                  placeholder="Enter customer name"
                  className={`bg-gray-50 border-gray-300 ${newBookingErrors.customerName ? 'border-red-500' : ''}`}
                  value={newBooking.customerName}
                  onChange={(e) => {
                    setNewBooking({
                      ...newBooking,
                      customerName: e.target.value
                    })
                    if (newBookingErrors.customerName) {
                      setNewBookingErrors(prev => ({ ...prev, customerName: '' }))
                    }
                  }}
                />
                {newBookingErrors.customerName && (
                  <p className="text-sm text-red-500">{newBookingErrors.customerName}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-base font-medium">
                  Phone Number <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="phone"
                  placeholder="+91 XXXXX XXXXX"
                  className={`bg-gray-50 border-gray-300 ${newBookingErrors.phone ? 'border-red-500' : ''}`}
                  value={newBooking.phone}
                  onChange={(e) => {
                    setNewBooking({
                      ...newBooking,
                      phone: e.target.value
                    })
                    if (newBookingErrors.phone) {
                      setNewBookingErrors(prev => ({ ...prev, phone: '' }))
                    }
                  }}
                />
                {newBookingErrors.phone && (
                  <p className="text-sm text-red-500">{newBookingErrors.phone}</p>
                )}
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-base font-medium">
                Email (Optional)
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="customer@email.com"
                className="bg-gray-50 border-gray-300"
                value={newBooking.email}
                onChange={(e) => setNewBooking({
                  ...newBooking,
                  email: e.target.value
                })}
              />
            </div>

            {/* Court & Game Type Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="courtNo" className="text-base font-medium">
                  Court Number <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={newBooking.courtNo}
                  onValueChange={(value) => {
                    setNewBooking({
                      ...newBooking,
                      courtNo: value
                    })
                    if (newBookingErrors.courtNo) {
                      setNewBookingErrors(prev => ({ ...prev, courtNo: '' }))
                    }
                  }}
                >
                  <SelectTrigger className={`bg-gray-50 border-gray-300 ${newBookingErrors.courtNo ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select court" />
                  </SelectTrigger>
                  <SelectContent>
                    {courts.map((court) => (
                      <SelectItem key={court} value={court}>{court}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {newBookingErrors.courtNo && (
                  <p className="text-sm text-red-500">{newBookingErrors.courtNo}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="gameType" className="text-base font-medium">
                  Game Type <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={newBooking.gameType}
                  onValueChange={(value) => {
                    setNewBooking({
                      ...newBooking,
                      gameType: value
                    })
                    if (newBookingErrors.gameType) {
                      setNewBookingErrors(prev => ({ ...prev, gameType: '' }))
                    }
                  }}
                >
                  <SelectTrigger className={`bg-gray-50 border-gray-300 ${newBookingErrors.gameType ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select game" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Football">⚽ Football</SelectItem>
                    <SelectItem value="Cricket">🏏 Cricket</SelectItem>
                    <SelectItem value="Basketball">🏀 Basketball</SelectItem>
                    <SelectItem value="Tennis">🎾 Tennis</SelectItem>
                  </SelectContent>
                </Select>
                {newBookingErrors.gameType && (
                  <p className="text-sm text-red-500">{newBookingErrors.gameType}</p>
                )}
              </div>
            </div>

            {/* Date & Time Slot Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date" className="text-base font-medium">
                  Date <span className="text-red-500">*</span>
                </Label>
                <Popover open={newBookingDateOpen} onOpenChange={setNewBookingDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={`w-full justify-start text-left font-normal bg-gray-50 border-gray-300 hover:bg-gray-100 ${newBookingErrors.date ? 'border-red-500' : ''} ${!newBooking.date && 'text-muted-foreground'}`}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {newBooking.date ? (
                        formatDate(new Date(newBooking.date))
                      ) : (
                        <span>Select date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={newBooking.date ? new Date(newBooking.date) : undefined}
                      onSelect={(date) => {
                        if (date) {
                          const formattedDate = formatDateForInput(date)
                          setNewBooking({
                            ...newBooking,
                            date: formattedDate
                          })
                          if (newBookingErrors.date) {
                            setNewBookingErrors(prev => ({ ...prev, date: '' }))
                          }
                          setNewBookingDateOpen(false)
                        }
                      }}
                      disabled={(date) => date < new Date().setHours(0, 0, 0, 0)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {newBookingErrors.date && (
                  <p className="text-sm text-red-500">{newBookingErrors.date}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeSlot" className="text-base font-medium">
                  Time Slot <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={newBooking.timeSlot}
                  onValueChange={(value) => {
                    setNewBooking({
                      ...newBooking,
                      timeSlot: value
                    })
                    if (newBookingErrors.timeSlot) {
                      setNewBookingErrors(prev => ({ ...prev, timeSlot: '' }))
                    }
                  }}
                >
                  <SelectTrigger className={`bg-gray-50 border-gray-300 ${newBookingErrors.timeSlot ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {calendarTimeSlots.map((time) => {
                      const fullSlot = convertTimeToSlotFormat(time)
                      return (
                        <SelectItem key={fullSlot} value={fullSlot}>
                          {fullSlot}
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
                {newBookingErrors.timeSlot && (
                  <p className="text-sm text-red-500">{newBookingErrors.timeSlot}</p>
                )}
              </div>
            </div>

            {/* Amount & Payment Method Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount" className="text-base font-medium">
                  Amount (₹) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="800"
                  className={`bg-gray-50 border-gray-300 ${newBookingErrors.amount ? 'border-red-500' : ''}`}
                  value={newBooking.amount}
                  onChange={(e) => {
                    setNewBooking({
                      ...newBooking,
                      amount: e.target.value
                    })
                    if (newBookingErrors.amount) {
                      setNewBookingErrors(prev => ({ ...prev, amount: '' }))
                    }
                  }}
                />
                {newBookingErrors.amount && (
                  <p className="text-sm text-red-500">{newBookingErrors.amount}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentMethod" className="text-base font-medium">
                  Payment Method <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={newBooking.paymentMethod}
                  onValueChange={(value) => {
                    setNewBooking({
                      ...newBooking,
                      paymentMethod: value
                    })
                    if (newBookingErrors.paymentMethod) {
                      setNewBookingErrors(prev => ({ ...prev, paymentMethod: '' }))
                    }
                  }}
                >
                  <SelectTrigger className={`bg-gray-50 border-gray-300 ${newBookingErrors.paymentMethod ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="Cash">Cash</SelectItem>
                  </SelectContent>
                </Select>
                {newBookingErrors.paymentMethod && (
                  <p className="text-sm text-red-500">{newBookingErrors.paymentMethod}</p>
                )}
              </div>
            </div>

            {/* Payment Status */}
            <div className="space-y-2">
              <Label htmlFor="paymentStatus" className="text-base font-medium">
                Payment Status <span className="text-red-500">*</span>
              </Label>
              <Select
                value={newBooking.paymentStatus}
                onValueChange={(value) => {
                  setNewBooking({
                    ...newBooking,
                    paymentStatus: value
                  })
                  if (newBookingErrors.paymentStatus) {
                    setNewBookingErrors(prev => ({ ...prev, paymentStatus: '' }))
                  }
                }}
              >
                <SelectTrigger className={`bg-gray-50 border-gray-300 ${newBookingErrors.paymentStatus ? 'border-red-500' : ''}`}>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="booked">Booked</SelectItem>
                </SelectContent>
              </Select>
              {newBookingErrors.paymentStatus && (
                <p className="text-sm text-red-500">{newBookingErrors.paymentStatus}</p>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes" className="text-base font-medium">
                Notes (Optional)
              </Label>
              <Textarea
                id="notes"
                placeholder="Add any additional notes..."
                className="bg-gray-50 border-gray-300 resize-none"
                rows={3}
                value={newBooking.notes}
                onChange={(e) => setNewBooking({
                  ...newBooking,
                  notes: e.target.value
                })}
              />
            </div>
          </div>

          <DialogFooter className="flex gap-3 pt-4">
            <Button 
              variant="outline" 
              onClick={handleCancelNewBooking}
              className="px-6"
            >
              Cancel
            </Button>
            <Button 
              onClick={saveNewBooking} 
              className="bg-[#0551F1] hover:bg-[#0551F1]/90 px-6"
            >
              Create Booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Booking Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        {editingBooking && (
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader className="space-y-3">
              <DialogTitle className="text-2xl font-semibold">Edit Booking</DialogTitle>
              <DialogDescription className="text-gray-600">
                Update the booking details below. All fields marked with * are required.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6 py-4">
              {/* Customer Name & Phone Number Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editCustomerName" className="text-base font-medium">
                    Customer Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="editCustomerName"
                    placeholder="Enter customer name"
                    className={`bg-gray-50 border-gray-300 ${editBookingErrors.customerName ? 'border-red-500' : ''}`}
                    value={editingBooking.customerName}
                    onChange={(e) => {
                      setEditingBooking({
                        ...editingBooking,
                        customerName: e.target.value
                      })
                      if (editBookingErrors.customerName) {
                        setEditBookingErrors(prev => ({ ...prev, customerName: '' }))
                      }
                    }}
                  />
                  {editBookingErrors.customerName && (
                    <p className="text-sm text-red-500">{editBookingErrors.customerName}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editPhone" className="text-base font-medium">
                    Phone Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="editPhone"
                    placeholder="+91 XXXXX XXXXX"
                    className={`bg-gray-50 border-gray-300 ${editBookingErrors.phone ? 'border-red-500' : ''}`}
                    value={editingBooking.phone}
                    onChange={(e) => {
                      setEditingBooking({
                        ...editingBooking,
                        phone: e.target.value
                      })
                      if (editBookingErrors.phone) {
                        setEditBookingErrors(prev => ({ ...prev, phone: '' }))
                      }
                    }}
                  />
                  {editBookingErrors.phone && (
                    <p className="text-sm text-red-500">{editBookingErrors.phone}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="editEmail" className="text-base font-medium">
                  Email (Optional)
                </Label>
                <Input
                  id="editEmail"
                  type="email"
                  placeholder="customer@email.com"
                  className="bg-gray-50 border-gray-300"
                  value={editingBooking.email || ''}
                  onChange={(e) => setEditingBooking({
                    ...editingBooking,
                    email: e.target.value
                  })}
                />
              </div>

              {/* Court & Game Type Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editCourtNo" className="text-base font-medium">
                    Court Number <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={editingBooking.courtNo}
                    onValueChange={(value) => {
                      setEditingBooking({
                        ...editingBooking,
                        courtNo: value
                      })
                      if (editBookingErrors.courtNo) {
                        setEditBookingErrors(prev => ({ ...prev, courtNo: '' }))
                      }
                    }}
                  >
                    <SelectTrigger className={`bg-gray-50 border-gray-300 ${editBookingErrors.courtNo ? 'border-red-500' : ''}`}>
                      <SelectValue placeholder="Select court" />
                    </SelectTrigger>
                    <SelectContent>
                      {courts.map((court) => (
                        <SelectItem key={court} value={court}>{court}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {editBookingErrors.courtNo && (
                    <p className="text-sm text-red-500">{editBookingErrors.courtNo}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editGameType" className="text-base font-medium">
                    Game Type <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={editingBooking.gameType}
                    onValueChange={(value) => {
                      setEditingBooking({
                        ...editingBooking,
                        gameType: value
                      })
                      if (editBookingErrors.gameType) {
                        setEditBookingErrors(prev => ({ ...prev, gameType: '' }))
                      }
                    }}
                  >
                    <SelectTrigger className={`bg-gray-50 border-gray-300 ${editBookingErrors.gameType ? 'border-red-500' : ''}`}>
                      <SelectValue placeholder="Select game" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Football">⚽ Football</SelectItem>
                      <SelectItem value="Cricket">🏏 Cricket</SelectItem>
                      <SelectItem value="Basketball">🏀 Basketball</SelectItem>
                      <SelectItem value="Tennis">🎾 Tennis</SelectItem>
                    </SelectContent>
                  </Select>
                  {editBookingErrors.gameType && (
                    <p className="text-sm text-red-500">{editBookingErrors.gameType}</p>
                  )}
                </div>
              </div>

              {/* Date & Time Slot Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editDate" className="text-base font-medium">
                    Date <span className="text-red-500">*</span>
                  </Label>
                  <Popover open={editBookingDateOpen} onOpenChange={setEditBookingDateOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-start text-left font-normal bg-gray-50 border-gray-300 hover:bg-gray-100 ${editBookingErrors.date ? 'border-red-500' : ''} ${!editingBooking.bookingDate && 'text-muted-foreground'}`}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {editingBooking.bookingDate ? (
                          editingBooking.bookingDate === 'Today' ? formatDate(new Date()) : editingBooking.bookingDate
                        ) : (
                          <span>Select date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={editingBooking.bookingDate === 'Today' ? new Date() : new Date(editingBooking.bookingDate)}
                        onSelect={(date) => {
                          if (date) {
                            const today = new Date()
                            const isToday = date.toDateString() === today.toDateString()
                            setEditingBooking({
                              ...editingBooking,
                              bookingDate: isToday ? 'Today' : formatDateForInput(date)
                            })
                            if (editBookingErrors.date) {
                              setEditBookingErrors(prev => ({ ...prev, date: '' }))
                            }
                            setEditBookingDateOpen(false)
                          }
                        }}
                        disabled={(date) => date < new Date().setHours(0, 0, 0, 0)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {editBookingErrors.date && (
                    <p className="text-sm text-red-500">{editBookingErrors.date}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editTimeSlot" className="text-base font-medium">
                    Time Slot <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={editingBooking.timeSlot}
                    onValueChange={(value) => {
                      setEditingBooking({
                        ...editingBooking,
                        timeSlot: value
                      })
                      if (editBookingErrors.timeSlot) {
                        setEditBookingErrors(prev => ({ ...prev, timeSlot: '' }))
                      }
                    }}
                  >
                    <SelectTrigger className={`bg-gray-50 border-gray-300 ${editBookingErrors.timeSlot ? 'border-red-500' : ''}`}>
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                    <SelectContent>
                      {calendarTimeSlots.map((time) => {
                        const fullSlot = convertTimeToSlotFormat(time)
                        return (
                          <SelectItem key={fullSlot} value={fullSlot}>
                            {fullSlot}
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                  {editBookingErrors.timeSlot && (
                    <p className="text-sm text-red-500">{editBookingErrors.timeSlot}</p>
                  )}
                </div>
              </div>

              {/* Amount & Payment Method Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editAmount" className="text-base font-medium">
                    Amount (₹) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="editAmount"
                    type="number"
                    placeholder="800"
                    className={`bg-gray-50 border-gray-300 ${editBookingErrors.amount ? 'border-red-500' : ''}`}
                    value={editingBooking.amount}
                    onChange={(e) => {
                      setEditingBooking({
                        ...editingBooking,
                        amount: e.target.value
                      })
                      if (editBookingErrors.amount) {
                        setEditBookingErrors(prev => ({ ...prev, amount: '' }))
                      }
                    }}
                  />
                  {editBookingErrors.amount && (
                    <p className="text-sm text-red-500">{editBookingErrors.amount}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editPaymentMethod" className="text-base font-medium">
                    Payment Method <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={editingBooking.paymentMethod}
                    onValueChange={(value) => {
                      setEditingBooking({
                        ...editingBooking,
                        paymentMethod: value
                      })
                      if (editBookingErrors.paymentMethod) {
                        setEditBookingErrors(prev => ({ ...prev, paymentMethod: '' }))
                      }
                    }}
                  >
                    <SelectTrigger className={`bg-gray-50 border-gray-300 ${editBookingErrors.paymentMethod ? 'border-red-500' : ''}`}>
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UPI">UPI</SelectItem>
                      <SelectItem value="Card">Card</SelectItem>
                      <SelectItem value="Cash">Cash</SelectItem>
                    </SelectContent>
                  </Select>
                  {editBookingErrors.paymentMethod && (
                    <p className="text-sm text-red-500">{editBookingErrors.paymentMethod}</p>
                  )}
                </div>
              </div>

              {/* Payment Status */}
              <div className="space-y-2">
                <Label htmlFor="editStatus" className="text-base font-medium">
                  Payment Status <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={editingBooking.status}
                  onValueChange={(value) => {
                    setEditingBooking({
                      ...editingBooking,
                      status: value
                    })
                    if (editBookingErrors.status) {
                      setEditBookingErrors(prev => ({ ...prev, status: '' }))
                    }
                  }}
                >
                  <SelectTrigger className={`bg-gray-50 border-gray-300 ${editBookingErrors.status ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="booked">Booked</SelectItem>
                  </SelectContent>
                </Select>
                {editBookingErrors.status && (
                  <p className="text-sm text-red-500">{editBookingErrors.status}</p>
                )}
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="editNotes" className="text-base font-medium">
                  Notes (Optional)
                </Label>
                <Textarea
                  id="editNotes"
                  placeholder="Add any additional notes..."
                  className="bg-gray-50 border-gray-300 resize-none"
                  rows={3}
                  value={editingBooking.notes || ''}
                  onChange={(e) => setEditingBooking({
                    ...editingBooking,
                    notes: e.target.value
                  })}
                />
              </div>
            </div>

            <DialogFooter className="flex gap-3 pt-4">
              <Button 
                variant="outline" 
                onClick={handleCancelEditBooking}
                className="px-6"
              >
                Cancel
              </Button>
              <Button 
                onClick={saveEditedBooking} 
                className="bg-[#0551F1] hover:bg-[#0551F1]/90 px-6"
              >
                Update Booking
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Booking</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this booking? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDeleteBooking}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Fast Counter Balance Collection Dialog (Cash / Counter UPI) */}
      <Dialog open={showCollectDialog} onOpenChange={setShowCollectDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Banknote className="text-emerald-600" size={20} />
              Collect Balance at Counter
            </DialogTitle>
            <DialogDescription>
              Record immediate in-person cash or UPI payment from player.
            </DialogDescription>
          </DialogHeader>

          {collectingBooking && (
            <div className="space-y-4 py-2">
              <div className="bg-muted/50 p-4 rounded-xl border border-border/60 space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Customer:</span>
                  <span className="font-semibold text-foreground">{collectingBooking.customerName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Phone:</span>
                  <span className="font-medium text-foreground">{formatPhoneNumber(collectingBooking.phone)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Court & Time:</span>
                  <span className="font-medium text-foreground">{collectingBooking.courtNo} • {collectingBooking.timeSlot}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="font-medium text-foreground">{collectingBooking.bookingDate}</span>
                </div>
                <div className="border-t border-border/70 pt-2 flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">Total Slot Fee:</span>
                  <span>₹{collectingBooking.amount}</span>
                </div>
                {collectingBooking.advancePaid > 0 && (
                  <div className="flex justify-between items-center text-xs text-emerald-600">
                    <span>Advance Already Paid:</span>
                    <span>- ₹{collectingBooking.advancePaid}</span>
                  </div>
                )}
              </div>

              {/* Big Due Amount Banner */}
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Amount to Collect
                </p>
                <p className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
                  ₹{collectingBooking.balanceDue || collectingBooking.amount}
                </p>
              </div>

              {/* 1-Click Fast Settlement Buttons */}
              <div className="space-y-2 pt-1">
                <p className="text-xs font-medium text-muted-foreground">Choose Settlement Mode:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Button
                    onClick={() => handleConfirmCollect('Cash')}
                    className="h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Banknote size={18} />
                    Cash Paid
                  </Button>
                  <Button
                    onClick={() => handleConfirmCollect('UPI')}
                    variant="outline"
                    className="h-12 border-emerald-600 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950 font-semibold flex items-center justify-center gap-2"
                  >
                    <QrCode size={18} />
                    Counter UPI / QR
                  </Button>
                </div>
                <Button
                  onClick={() => handleConfirmCollect('Card')}
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs text-muted-foreground hover:text-foreground mt-1"
                >
                  Or Settle via POS Card Machine
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}