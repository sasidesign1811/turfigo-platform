import React, { useState, useMemo } from 'react'
import { useIsPhone } from '../../hooks/useIsPhone'
import { motion } from 'motion/react'
import { TrendingUp, TrendingDown, Download, Plus, Calendar, BarChart3, Activity, Zap, Wrench, Package, CreditCard, MapPin, Users, FileText, Copy, X } from 'lucide-react'
import { DateFilter, DateRange, getDefaultDateRange } from '../common/DateFilter'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Area, AreaChart } from 'recharts'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Badge } from '../ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog'
import { Textarea } from '../ui/textarea'
import { toast } from 'sonner'
import { financialData } from '../../data/mockData'
import { filterDataByDateRange } from '../common/DateFilter'
import { useTurfigoStore } from '../../context/TurfigoStore'

interface FinancialReportsProps {
  currentUser: {
    role: string
    businessName?: string
  }
  section: string
  onNavigate?: (section: string) => void
  searchQuery?: string
}

const rupeeShort = (v: number) => (Math.abs(v) >= 1000 ? `₹${+(v / 1000).toFixed(1)}k` : `₹${v}`)


export const FinancialReports: React.FC<FinancialReportsProps> = ({ 
  currentUser, 
  section,
  onNavigate 
}) => {
  const isPhone = useIsPhone()
  const { 
    expenses: storeExpenses = [], 
    addExpense, 
    revenueLedger = [], 
    stats, 
    bookings = [],
    locationBookings = []
  } = useTurfigoStore()
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedDateRange, setSelectedDateRange] = useState<DateRange>(getDefaultDateRange())
  const [reportType, setReportType] = useState('profit-loss')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  
  // Add Expense Dialog State
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false)
  const [expenseForm, setExpenseForm] = useState({
    amount: '',
    category: 'Maintenance',
    description: '',
    paymentMethod: 'UPI',
    date: new Date().toISOString().split('T')[0]
  })
  
  // Local expenses state for managing new additions
  const [localExpenses, setLocalExpenses] = useState([])

  // Enhanced financial data with proper date formatting for filtering
  const dailyFinancialData = [
    { date: new Date('2025-08-17'), day: '17', revenue: 5000, expenses: 3000, bookings: 12 },
    { date: new Date('2025-08-18'), day: '18', revenue: 4000, expenses: 3500, bookings: 8 },
    { date: new Date('2025-08-19'), day: '19', revenue: 18000, expenses: 4000, bookings: 24 },
    { date: new Date('2025-08-20'), day: '20', revenue: 2000, expenses: 18000, bookings: 4 },
    { date: new Date('2025-08-21'), day: '21', revenue: 12000, expenses: 17000, bookings: 15 },
    { date: new Date('2025-08-22'), day: '22', revenue: 8000, expenses: 1500, bookings: 10 },
    { date: new Date('2025-08-23'), day: '23', revenue: 3000, expenses: 2000, bookings: 6 },
    { date: new Date('2025-08-24'), day: '24', revenue: 15000, expenses: 4500, bookings: 18 },
    { date: new Date('2025-08-25'), day: '25', revenue: 22000, expenses: 5200, bookings: 28 },
    { date: new Date('2025-08-26'), day: '26', revenue: 9000, expenses: 2800, bookings: 11 },
  ]

  // Today's hourly financial data for time-wise view
  const todayHourlyData = [
    { time: '6 AM', revenue: 400, expenses: 150, bookings: 2 },
    { time: '7 AM', revenue: 800, expenses: 200, bookings: 4 },
    { time: '8 AM', revenue: 1200, expenses: 300, bookings: 6 },
    { time: '9 AM', revenue: 1600, expenses: 400, bookings: 8 },
    { time: '10 AM', revenue: 2000, expenses: 500, bookings: 10 },
    { time: '11 AM', revenue: 1800, expenses: 450, bookings: 9 },
    { time: '12 PM', revenue: 2200, expenses: 550, bookings: 11 },
    { time: '1 PM', revenue: 2400, expenses: 600, bookings: 12 },
    { time: '2 PM', revenue: 2600, expenses: 650, bookings: 13 },
    { time: '3 PM', revenue: 2800, expenses: 700, bookings: 14 },
    { time: '4 PM', revenue: 3200, expenses: 800, bookings: 16 },
    { time: '5 PM', revenue: 3600, expenses: 900, bookings: 18 },
    { time: '6 PM', revenue: 4000, expenses: 1000, bookings: 20 },
    { time: '7 PM', revenue: 3800, expenses: 950, bookings: 19 },
    { time: '8 PM', revenue: 3400, expenses: 850, bookings: 17 },
    { time: '9 PM', revenue: 2600, expenses: 650, bookings: 13 },
    { time: '10 PM', revenue: 1800, expenses: 450, bookings: 9 },
  ]

  // Last 7 days weekly data for week-wise view
  const weeklyData = [
    { day: 'Sun', fullDay: 'Sunday', revenue: 8500, expenses: 2800, bookings: 15 },
    { day: 'Mon', fullDay: 'Monday', revenue: 12000, expenses: 4200, bookings: 22 },
    { day: 'Tue', fullDay: 'Tuesday', revenue: 15000, expenses: 4800, bookings: 28 },
    { day: 'Wed', fullDay: 'Wednesday', revenue: 18000, expenses: 5500, bookings: 32 },
    { day: 'Thu', fullDay: 'Thursday', revenue: 16500, expenses: 5200, bookings: 30 },
    { day: 'Fri', fullDay: 'Friday', revenue: 22000, expenses: 6800, bookings: 38 },
    { day: 'Sat', fullDay: 'Saturday', revenue: 25000, expenses: 7200, bookings: 45 },
  ]

  // Enhanced last 30 days data for day-wise view
  const last30DaysData = [
    { date: new Date('2025-07-23'), day: '23 Jul', revenue: 8500, expenses: 2800, bookings: 15 },
    { date: new Date('2025-07-24'), day: '24 Jul', revenue: 12000, expenses: 4200, bookings: 22 },
    { date: new Date('2025-07-25'), day: '25 Jul', revenue: 15000, expenses: 4800, bookings: 28 },
    { date: new Date('2025-07-26'), day: '26 Jul', revenue: 18000, expenses: 5500, bookings: 32 },
    { date: new Date('2025-07-27'), day: '27 Jul', revenue: 16500, expenses: 5200, bookings: 30 },
    { date: new Date('2025-07-28'), day: '28 Jul', revenue: 22000, expenses: 6800, bookings: 38 },
    { date: new Date('2025-07-29'), day: '29 Jul', revenue: 25000, expenses: 7200, bookings: 45 },
    { date: new Date('2025-07-30'), day: '30 Jul', revenue: 19000, expenses: 5800, bookings: 35 },
    { date: new Date('2025-07-31'), day: '31 Jul', revenue: 14000, expenses: 4500, bookings: 26 },
    { date: new Date('2025-08-01'), day: '1 Aug', revenue: 17000, expenses: 5300, bookings: 31 },
    { date: new Date('2025-08-02'), day: '2 Aug', revenue: 20000, expenses: 6200, bookings: 36 },
    { date: new Date('2025-08-03'), day: '3 Aug', revenue: 23000, expenses: 6900, bookings: 42 },
    { date: new Date('2025-08-04'), day: '4 Aug', revenue: 18500, expenses: 5600, bookings: 33 },
    { date: new Date('2025-08-05'), day: '5 Aug', revenue: 21000, expenses: 6400, bookings: 38 },
    { date: new Date('2025-08-06'), day: '6 Aug', revenue: 16000, expenses: 5000, bookings: 29 },
    { date: new Date('2025-08-07'), day: '7 Aug', revenue: 24000, expenses: 7100, bookings: 44 },
    { date: new Date('2025-08-08'), day: '8 Aug', revenue: 19500, expenses: 5900, bookings: 35 },
    { date: new Date('2025-08-09'), day: '9 Aug', revenue: 22500, expenses: 6700, bookings: 41 },
    { date: new Date('2025-08-10'), day: '10 Aug', revenue: 18000, expenses: 5500, bookings: 32 },
    { date: new Date('2025-08-11'), day: '11 Aug', revenue: 20500, expenses: 6300, bookings: 37 },
    { date: new Date('2025-08-12'), day: '12 Aug', revenue: 17500, expenses: 5400, bookings: 31 },
    { date: new Date('2025-08-13'), day: '13 Aug', revenue: 21500, expenses: 6500, bookings: 39 },
    { date: new Date('2025-08-14'), day: '14 Aug', revenue: 19000, expenses: 5800, bookings: 34 },
    { date: new Date('2025-08-15'), day: '15 Aug', revenue: 25500, expenses: 7300, bookings: 46 },
    { date: new Date('2025-08-16'), day: '16 Aug', revenue: 22000, expenses: 6600, bookings: 40 },
    { date: new Date('2025-08-17'), day: '17 Aug', revenue: 5000, expenses: 3000, bookings: 12 },
    { date: new Date('2025-08-18'), day: '18 Aug', revenue: 4000, expenses: 3500, bookings: 8 },
    { date: new Date('2025-08-19'), day: '19 Aug', revenue: 18000, expenses: 4000, bookings: 24 },
    { date: new Date('2025-08-20'), day: '20 Aug', revenue: 2000, expenses: 18000, bookings: 4 },
    { date: new Date('2025-08-21'), day: '21 Aug', revenue: 12000, expenses: 17000, bookings: 15 },
  ]

  // Revenue transaction data based on date range type
  const revenueTransactions = {
    today: [
      { time: '6 AM', customer: 'Rohit Sharma', service: 'Turf Booking (6:00 AM - 7:00 AM)', method: 'Card', amount: 400 },
      { time: '7 AM', customer: 'Deepak Mehta', service: 'Turf Booking (7:00 AM - 8:00 AM)', method: 'UPI', amount: 800 },
      { time: '8 AM', customer: 'Meera Gupta', service: 'Turf Booking (8:00 AM - 9:00 AM)', method: 'Cash', amount: 1200 },
      { time: '9 AM', customer: 'Rahul Kumar', service: 'Turf Booking (9:00 AM - 10:00 AM)', method: 'Card', amount: 1600 },
      { time: '10 AM', customer: 'Anjali Singh', service: 'Turf Booking (10:00 AM - 11:00 AM)', method: 'UPI', amount: 2000 },
      { time: '12 PM', customer: 'Vikram Joshi', service: 'Turf Booking (12:00 PM - 1:00 PM)', method: 'Cash', amount: 2200 },
      { time: '1 PM', customer: 'Amit Singh', service: 'Turf Booking (1:00 PM - 2:00 PM)', method: 'Card', amount: 2400 },
      { time: '6 PM', customer: 'Priya Sharma', service: 'Turf Booking (6:00 PM - 7:00 PM)', method: 'UPI', amount: 4000 },
      { time: '7 PM', customer: 'Karan Patel', service: 'Turf Booking (7:00 PM - 8:00 PM)', method: 'Cash', amount: 3800 },
      { time: '8 PM', customer: 'Neha Singh', service: 'Turf Booking (8:00 PM - 9:00 PM)', method: 'Card', amount: 3400 },
    ],
    weekly: [
      { day: 'Sun', customer: 'Rohit Sharma', service: 'Turf Booking (Multiple Sessions)', method: 'Card', amount: 8500 },
      { day: 'Mon', customer: 'Deepak Mehta', service: 'Turf Booking (Multiple Sessions)', method: 'UPI', amount: 12000 },
      { day: 'Tue', customer: 'Meera Gupta', service: 'Turf Booking (Multiple Sessions)', method: 'Cash', amount: 15000 },
      { day: 'Wed', customer: 'Rahul Kumar', service: 'Turf Booking (Multiple Sessions)', method: 'Card', amount: 18000 },
      { day: 'Thu', customer: 'Anjali Singh', service: 'Turf Booking (Multiple Sessions)', method: 'UPI', amount: 16500 },
      { day: 'Fri', customer: 'Vikram Joshi', service: 'Turf Booking (Multiple Sessions)', method: 'Cash', amount: 22000 },
      { day: 'Sat', customer: 'Amit Singh', service: 'Turf Booking (Multiple Sessions)', method: 'Card', amount: 25000 },
    ],
    monthly: [
      { date: '22/08/2025', customer: 'Rohit Sharma', service: 'Turf Booking (7:00 PM - 8:00 PM)', method: 'Card', amount: 1000 },
      { date: '22/08/2025', customer: 'Deepak Mehta', service: 'Turf Booking (12:00 PM - 1:00 PM)', method: 'Card', amount: 500 },
      { date: '23/08/2025', customer: 'Meera Gupta', service: 'Turf Booking (2:00 PM - 3:00 PM)', method: 'Cash', amount: 1400 },
      { date: '23/08/2025', customer: 'Rahul Kumar', service: 'Turf Booking (10:00 AM - 11:00 AM)', method: 'Card', amount: 1400 },
      { date: '23/08/2025', customer: 'Rahul Kumar', service: 'Turf Booking (9:00 AM - 10:00 AM)', method: 'Card', amount: 600 },
      { date: '23/08/2025', customer: 'Anjali Singh', service: 'Turf Booking (8:00 PM - 9:00 PM)', method: 'Cash', amount: 1200 },
      { date: '23/08/2025', customer: 'Rahul Kumar', service: 'Turf Booking (9:00 AM - 10:00 AM)', method: 'UPI', amount: 600 },
      { date: '23/08/2025', customer: 'Amit Singh', service: 'Turf Booking (9:00 AM - 10:00 AM)', method: 'Cash', amount: 600 },
      { date: '23/08/2025', customer: 'Rahul Kumar', service: 'Turf Booking (9:00 PM - 10:00 PM)', method: 'UPI', amount: 1200 },
      { date: '23/08/2025', customer: 'Vikram Joshi', service: 'Turf Booking (6:00 PM - 7:00 PM)', method: 'Cash', amount: 1000 },
    ]
  }

  // Expense transaction data based on date range type
  const expenseTransactions = {
    today: [
      { time: '8 AM', category: 'Electricity', description: 'Electricity expense', method: 'UPI', amount: 2291.575 },
      { time: '9 AM', category: 'Other', description: 'Other expense', method: 'UPI', amount: 637.499 },
      { time: '10 AM', category: 'Electricity', description: 'Electricity expense', method: 'Card', amount: 2414.471 },
      { time: '11 AM', category: 'Other', description: 'Other expense', method: 'Card', amount: 663.057 },
      { time: '12 PM', category: 'Maintenance', description: 'Maintenance expense', method: 'Card', amount: 956.586 },
      { time: '2 PM', category: 'Maintenance', description: 'Maintenance expense', method: 'Card', amount: 1157.887 },
      { time: '3 PM', category: 'Other', description: 'Other expense', method: 'UPI', amount: 636.878 },
      { time: '4 PM', category: 'Equipment', description: 'Equipment expense', method: 'Bank Transfer', amount: 572.367 },
      { time: '5 PM', category: 'Other', description: 'Other expense', method: 'Cash', amount: 794.332 },
      { time: '6 PM', category: 'Other', description: 'Other expense', method: 'Bank Transfer', amount: 461.68 },
    ],
    weekly: [
      { day: 'Sun', category: 'Electricity', description: 'Weekly electricity expense', method: 'UPI', amount: 5000 },
      { day: 'Mon', category: 'Other', description: 'Weekly other expenses', method: 'Card', amount: 3500 },
      { day: 'Tue', category: 'Maintenance', description: 'Weekly maintenance expense', method: 'Bank Transfer', amount: 4200 },
      { day: 'Wed', category: 'Equipment', description: 'Weekly equipment expense', method: 'UPI', amount: 6800 },
      { day: 'Thu', category: 'Other', description: 'Weekly other expenses', method: 'Cash', amount: 2800 },
      { day: 'Fri', category: 'Electricity', description: 'Weekly electricity expense', method: 'Card', amount: 4500 },
      { day: 'Sat', category: 'Maintenance', description: 'Weekly maintenance expense', method: 'UPI', amount: 5200 },
    ],
    monthly: [
      { date: '17/08/2025', category: 'Electricity', description: 'Electricity expense', method: 'UPI', amount: 2291.575 },
      { date: '17/08/2025', category: 'Other', description: 'Other expense', method: 'UPI', amount: 637.499 },
      { date: '18/08/2025', category: 'Electricity', description: 'Electricity expense', method: 'Card', amount: 2414.471 },
      { date: '18/08/2025', category: 'Other', description: 'Other expense', method: 'Card', amount: 663.057 },
      { date: '20/08/2025', category: 'Maintenance', description: 'Maintenance expense', method: 'Card', amount: 956.586 },
      { date: '21/08/2025', category: 'Maintenance', description: 'Maintenance expense', method: 'Card', amount: 1157.887 },
      { date: '21/08/2025', category: 'Other', description: 'Other expense', method: 'UPI', amount: 636.878 },
      { date: '22/08/2025', category: 'Equipment', description: 'Equipment expense', method: 'Bank Transfer', amount: 572.367 },
      { date: '22/08/2025', category: 'Other', description: 'Other expense', method: 'Cash', amount: 794.332 },
      { date: '23/08/2025', category: 'Other', description: 'Other expense', method: 'Bank Transfer', amount: 461.68 },
    ]
  }

  // Improved date range type detection based on DateFilter logic
  const dateRangeType = useMemo(() => {
    if (!selectedDateRange) return 'daily'
    
    // Use the key from DateFilter to determine the type
    switch (selectedDateRange.key) {
      case 'today':
        return 'today'
      case 'last7days':
        return 'weekly'
      case 'last30days':
        return 'monthly'
      default:
        // For custom ranges, calculate based on duration
        const startDate = new Date(selectedDateRange.from)
        const endDate = new Date(selectedDateRange.to)
        const diffInDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
        
        // Check if it's today (same day)
        const today = new Date()
        const todayStr = today.toDateString()
        const startStr = startDate.toDateString()
        const endStr = endDate.toDateString()
        
        if (startStr === todayStr && endStr === todayStr) {
          return 'today'
        }
        
        // Check duration for weekly vs monthly
        if (diffInDays <= 7) {
          return 'weekly'
        } else if (diffInDays <= 30) {
          return 'monthly'
        } else {
          return 'monthly' // Default to monthly for longer periods
        }
    }
  }, [selectedDateRange])

  // For backward compatibility
  const isToday = dateRangeType === 'today'

  // Filter financial data based on selected date range
  const filteredFinancialData = useMemo(() => {
    return filterDataByDateRange(dailyFinancialData, selectedDateRange)
  }, [selectedDateRange])

  // Calculate financial metrics from filtered data
  const financialStats = useMemo(() => {
    let totalRevenue, totalExpenses, netProfit, dailyAverage

    switch (dateRangeType) {
      case 'today':
        // Use today's hourly data for calculations
        totalRevenue = todayHourlyData.reduce((sum, hour) => sum + hour.revenue, 0)
        totalExpenses = todayHourlyData.reduce((sum, hour) => sum + hour.expenses, 0)
        netProfit = totalRevenue - totalExpenses
        dailyAverage = Math.round(totalRevenue / todayHourlyData.length) // Average per hour
        break
      
      case 'weekly':
        // Use weekly data for calculations
        totalRevenue = weeklyData.reduce((sum, day) => sum + day.revenue, 0)
        totalExpenses = weeklyData.reduce((sum, day) => sum + day.expenses, 0)
        netProfit = totalRevenue - totalExpenses
        dailyAverage = Math.round(totalRevenue / weeklyData.length) // Average per day
        break
      
      case 'monthly':
        // Use last 30 days data for calculations
        totalRevenue = last30DaysData.reduce((sum, day) => sum + day.revenue, 0)
        totalExpenses = last30DaysData.reduce((sum, day) => sum + day.expenses, 0)
        netProfit = totalRevenue - totalExpenses
        dailyAverage = Math.round(totalRevenue / last30DaysData.length) // Average per day
        break
      
      default:
        // Use filtered daily data for calculations
        totalRevenue = filteredFinancialData.reduce((sum, day) => sum + day.revenue, 0)
        totalExpenses = filteredFinancialData.reduce((sum, day) => sum + day.expenses, 0)
        netProfit = totalRevenue - totalExpenses
        dailyAverage = filteredFinancialData.length > 0 ? Math.round(totalRevenue / filteredFinancialData.length) : 0
        break
    }
    
    const getAverageLabel = () => {
      switch (dateRangeType) {
        case 'today': return 'Per hour average'
        case 'weekly': return 'Daily average (7 days)'
        case 'monthly': return 'Daily average (30 days)'
        default: return 'Daily average'
      }
    }
    
    return {
      totalRevenue,
      totalExpenses,
      netProfit,
      dailyAverage,
      trends: {
        revenue: '+12.5%',
        expenses: '-3.2%',
        profit: '16.2%',
        daily: getAverageLabel()
      }
    }
  }, [dateRangeType, todayHourlyData, weeklyData, last30DaysData, filteredFinancialData])

  // Prepare trend data for charts from filtered data
  const trendData = useMemo(() => {
    switch (dateRangeType) {
      case 'today':
        // Use hourly data for today's view
        return todayHourlyData.map(hour => ({
          day: hour.time,
          revenue: hour.revenue,
          expenses: hour.expenses
        }))
      
      case 'weekly':
        // Use weekly data for last 7 days view
        return weeklyData.map(day => ({
          day: day.day,
          revenue: day.revenue,
          expenses: day.expenses
        }))
      
      case 'monthly':
        // Use last 30 days data for monthly view
        return last30DaysData.map(day => ({
          day: day.day,
          revenue: day.revenue,
          expenses: day.expenses
        }))
      
      default:
        // Use filtered daily data for other date ranges
        return filteredFinancialData.map(day => ({
          day: day.day,
          revenue: day.revenue,
          expenses: day.expenses
        }))
    }
  }, [dateRangeType, todayHourlyData, weeklyData, last30DaysData, filteredFinancialData])

  // Get current revenue transactions based on store ledger and date range
  const currentRevenueTransactions = useMemo(() => {
    const rawLedger = Array.isArray(revenueLedger) ? revenueLedger : []
    const storeRevenue = rawLedger.map(r => ({
      time: r.time,
      day: new Date(r.date).toLocaleDateString('en-US', { weekday: 'short' }),
      date: new Date(r.date).toLocaleDateString('en-GB'),
      customer: r.customer,
      service: `${r.sport} (${r.court})`,
      method: r.method,
      amount: r.amount
    }))
    const base = revenueTransactions[dateRangeType as keyof typeof revenueTransactions] || revenueTransactions.monthly || []
    return [...storeRevenue, ...base]
  }, [revenueLedger, dateRangeType])

  // Get current expense transactions based on date range type with store expenses
  const currentExpenseTransactions = useMemo(() => {
    const rawExpenses = Array.isArray(storeExpenses) ? storeExpenses : []
    return rawExpenses.map(expense => {
      const expenseDate = new Date(expense.date)
      return {
        id: expense.id,
        date: expenseDate.toLocaleDateString('en-GB'),
        time: '11:00 AM',
        day: expenseDate.toLocaleDateString('en-US', { weekday: 'short' }),
        category: expense.category,
        description: expense.notes || expense.title || (expense as any).description || 'Turf expense',
        method: expense.paymentMethod,
        amount: expense.amount
      }
    })
  }, [storeExpenses])

  // Dynamic expense breakdown data based on store expenses
  const expenseBreakdown = useMemo(() => {
    const categoryTotals: Record<string, number> = {}
    const rawExpenses = Array.isArray(storeExpenses) ? storeExpenses : []
    rawExpenses.forEach(exp => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount
    })
    const palette = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#EC4899', '#6366F1']
    return Object.entries(categoryTotals).map(([name, value], idx) => ({
      name,
      value,
      color: palette[idx % palette.length]
    }))
  }, [storeExpenses])

  const liveOperatingExpenses = useMemo(() => {
    const map: Record<string, number> = {}
    const rawExpenses = Array.isArray(storeExpenses) ? storeExpenses : []
    rawExpenses.forEach(exp => {
      map[exp.category] = (map[exp.category] || 0) + exp.amount
    })
    return map
  }, [storeExpenses])

  const liveTotalExpenses = useMemo(() => {
    const rawExpenses = Array.isArray(storeExpenses) ? storeExpenses : []
    return rawExpenses.reduce((sum, e) => sum + e.amount, 0)
  }, [storeExpenses])

  const liveTotalRevenue = useMemo(() => {
    const list = Array.isArray(locationBookings) && locationBookings.length > 0 ? locationBookings : (Array.isArray(bookings) ? bookings : [])
    return list.reduce((sum, b) => {
      const isPaid = b.paymentStatus === 'Paid' || b.paymentStatus === 'paid'
      const isAdvance = b.paymentStatus === 'Advance Paid' || b.paymentStatus === 'partial'
      const fullAmount = b.amount || (b as any).totalAmount || 0
      const advance = b.advancePaid !== undefined ? b.advancePaid : 200
      if (isPaid) return sum + fullAmount
      if (isAdvance) return sum + advance
      return sum
    }, 0)
  }, [locationBookings, bookings])

  const liveNetProfit = liveTotalRevenue - liveTotalExpenses
  const liveMargin = liveTotalRevenue > 0 ? ((liveNetProfit / liveTotalRevenue) * 100).toFixed(1) : '0.0'

  // Dynamic expense breakdown title based on date range type
  const expenseBreakdownTitle = useMemo(() => {
    switch (dateRangeType) {
      case 'today': return "Today's Expense Breakdown"
      case 'weekly': return "Weekly Expense Breakdown (Last 7 Days)"
      case 'monthly': return "Monthly Expense Breakdown (Last 30 Days)"
      default: return "Expense Breakdown"
    }
  }, [dateRangeType])

  // Expense categories with totals
  const expenseCategories = [
    { 
      name: 'Electricity', 
      amount: 4786045, 
      icon: Zap, 
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200'
    },
    { 
      name: 'Other', 
      amount: 2693446, 
      icon: Package, 
      color: 'text-gray-600',
      bgColor: 'bg-gray-50',
      borderColor: 'border-gray-200'
    },
    { 
      name: 'Maintenance', 
      amount: 2114473, 
      icon: Wrench, 
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
  ]

  // Handle form input changes
  const handleInputChange = (field: string, value: string) => {
    setExpenseForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Handle Add Expense form submission
  const handleAddExpense = () => {
    const rawAmount = parseFloat(expenseForm.amount)
    if (!expenseForm.amount || isNaN(rawAmount) || rawAmount <= 0) {
      toast.error('Please enter a valid expense amount in ₹')
      return
    }

    const category = expenseForm.category || 'Maintenance'
    const paymentMethod = expenseForm.paymentMethod || 'UPI'
    const description = expenseForm.description?.trim() || `${category} expense recorded on ${expenseForm.date}`

    addExpense({
      amount: rawAmount,
      category,
      description,
      paymentMethod,
      date: expenseForm.date,
      createdBy: currentUser?.role === 'admin' ? 'Owner' : 'Ground Staff'
    })

    // Reset form
    setExpenseForm({
      amount: '',
      category: 'Maintenance',
      description: '',
      paymentMethod: 'UPI',
      date: new Date().toISOString().split('T')[0]
    })

    // Close dialog
    setIsAddExpenseOpen(false)

    // Show success message
    toast.success(`Expense of ₹${rawAmount.toLocaleString()} added successfully to ${category}!`)
  }

  // Expense category options
  const expenseCategoryOptions = [
    'Electricity',
    'Equipment',
    'Maintenance',
    'Staff Salary',
    'Marketing',
    'Insurance',
    'Utilities',
    'Supplies',
    'Other'
  ]

  // Payment method options
  const paymentMethodOptions = [
    'Cash',
    'Card',
    'UPI',
    'Bank Transfer',
    'Cheque'
  ]

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Financials</h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-0.5 sm:mt-1">
            Track revenue, expenses, and generate financial reports
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <DateFilter 
            selectedRange={selectedDateRange}
            onRangeChange={setSelectedDateRange}
          />
          <Button variant="outline" className="gap-2">
            <Download size={16} />
            Export Report
          </Button>
          <Dialog open={isAddExpenseOpen} onOpenChange={setIsAddExpenseOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#0551F1] hover:bg-[#0551F1]/90 gap-2">
                <Plus size={16} />
                Add Expense
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Plus size={20} className="text-[#0551F1]" />
                  Add New Expense
                </DialogTitle>
                <DialogDescription>
                  Enter the details for your new expense entry. All fields marked with * are required.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
                {/* Amount Input */}
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (₹) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="Enter amount"
                    value={expenseForm.amount}
                    onChange={(e) => handleInputChange('amount', e.target.value)}
                    className="w-full"
                  />
                </div>

                {/* Category Selection */}
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select value={expenseForm.category} onValueChange={(value) => handleInputChange('category', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {expenseCategoryOptions.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Description Input */}
                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    placeholder="Enter description"
                    value={expenseForm.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={3}
                    className="resize-none"
                  />
                </div>

                {/* Payment Method Selection */}
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment Method *</Label>
                  <Select value={expenseForm.paymentMethod} onValueChange={(value) => handleInputChange('paymentMethod', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      {paymentMethodOptions.map((method) => (
                        <SelectItem key={method} value={method}>
                          {method}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Date Input */}
                <div className="space-y-2">
                  <Label htmlFor="date">Date *</Label>
                  <div className="relative">
                    <Input
                      id="date"
                      type="date"
                      value={expenseForm.date}
                      onChange={(e) => handleInputChange('date', e.target.value)}
                      className="w-full pr-10 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                    />
                    <Calendar className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setIsAddExpenseOpen(false)}
                  className="px-6"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleAddExpense}
                  className="bg-[#0551F1] hover:bg-[#0551F1]/90 px-6"
                >
                  Add Expense
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Revenue Card */}
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-start justify-between mb-3 sm:mb-4">
              <div>
                <p className="text-xs sm:text-sm text-gray-600 mb-1">Total Revenue</p>
                <p className="text-xl sm:text-3xl font-bold text-gray-900">₹{financialStats.totalRevenue.toLocaleString()}</p>
              </div>
              <div className="w-8 h-8 bg-green-200 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-green-700" />
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs sm:text-sm text-green-700">
              <span>{financialStats.trends.revenue} from last period</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Expenses Card */}
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-start justify-between mb-3 sm:mb-4">
              <div>
                <p className="text-xs sm:text-sm text-gray-600 mb-1">Total Expenses</p>
                <p className="text-xl sm:text-3xl font-bold text-gray-900">₹{financialStats.totalExpenses.toLocaleString()}</p>
              </div>
              <div className="w-8 h-8 bg-red-200 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-red-700" />
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs sm:text-sm text-red-700">
              <span>{financialStats.trends.expenses} from last period</span>
            </div>
          </CardContent>
        </Card>

        {/* Net Profit Card */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-start justify-between mb-3 sm:mb-4">
              <div>
                <p className="text-xs sm:text-sm text-gray-600 mb-1">Net Profit</p>
                <p className="text-xl sm:text-3xl font-bold text-gray-900">₹{financialStats.netProfit.toLocaleString()}</p>
              </div>
              <div className="w-8 h-8 bg-blue-200 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-blue-700" />
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs sm:text-sm text-blue-700">
              <span>{financialStats.trends.profit} margin</span>
            </div>
          </CardContent>
        </Card>

        {/* Daily Average Card */}
        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-start justify-between mb-3 sm:mb-4">
              <div>
                <p className="text-xs sm:text-sm text-gray-600 mb-1">
                  {dateRangeType === 'today' ? 'Hourly Average' : 'Daily Average'}
                </p>
                <p className="text-xl sm:text-3xl font-bold text-gray-900">₹{financialStats.dailyAverage.toLocaleString()}</p>
              </div>
              <div className="w-8 h-8 bg-orange-200 rounded-lg flex items-center justify-center">
                <Calendar className="w-4 h-4 text-orange-700" />
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs sm:text-sm text-orange-700">
              <span>{financialStats.trends.daily}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-muted">
          <TabsTrigger value="overview" className="data-[state=active]:bg-card">
            Overview
          </TabsTrigger>
          <TabsTrigger value="revenue" className="data-[state=active]:bg-card">
            Revenue
          </TabsTrigger>
          <TabsTrigger value="expenses" className="data-[state=active]:bg-card">
            Expenses
          </TabsTrigger>
          <TabsTrigger value="reports" className="data-[state=active]:bg-card">
            Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="space-y-6">
            {/* Enhanced Revenue vs Expenses Trend Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              key={`chart-${dateRangeType}-${selectedDateRange.key}`}
            >
              <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
                <CardHeader className="bg-gradient-to-r from-blue-600/5 via-indigo-600/5 to-purple-600/5 border-b border-blue-100/50 pb-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <div className="relative">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                          <Activity className="w-6 h-6 text-white" />
                        </div>
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
                      </div>
                      <div>
                        <CardTitle className="text-lg sm:text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                          {(() => {
                            switch (dateRangeType) {
                              case 'today': return "Today's Hourly Performance"
                              case 'weekly': return "Weekly Performance Trend"
                              case 'monthly': return "Monthly Performance Overview"
                              default: return "Revenue vs Expenses Trend"
                            }
                          })()}
                        </CardTitle>
                        <p className="text-sm text-gray-600 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          Revenue
                          <span className="w-2 h-2 bg-red-500 rounded-full ml-3"></span>
                          Expenses
                          <span className="ml-3 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                            {dateRangeType === 'today' ? 'Live Data' : 'Historical Data'}
                          </span>
                        </p>
                      </div>
                    </div>
                    
                    {/* Performance Indicators */}
                    <div className="flex items-center gap-6 sm:shrink-0">
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Peak</p>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="w-3 h-3 text-green-600" />
                          <span className="text-sm font-semibold text-gray-900">
                            ₹{Math.max(...(Array.isArray(trendData) && trendData.length > 0 ? trendData.map(d => d.revenue || 0) : [0])).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 mb-1">Avg</p>
                        <div className="flex items-center gap-1">
                          <BarChart3 className="w-3 h-3 text-blue-600" />
                          <span className="text-sm font-semibold text-gray-900">
                            ₹{Math.round(trendData.reduce((sum, d) => sum + d.revenue, 0) / trendData.length).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="p-3 sm:p-8">
                  <div className="h-64 sm:h-96 relative">
                    {/* Background Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-50/20 to-transparent rounded-lg"></div>
                    
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendData} margin={isPhone ? { top: 10, right: 8, left: 0, bottom: 0 } : { top: 20, right: 30, left: 20, bottom: 60 }}>
                        <defs>
                          <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.05}/>
                          </linearGradient>
                          <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#EF4444" stopOpacity={0.05}/>
                          </linearGradient>
                        </defs>
                        
                        <CartesianGrid 
                          strokeDasharray="3 3" 
                          stroke="#e2e8f0" 
                          strokeOpacity={0.6}
                          vertical={false}
                        />
                        
                        <XAxis 
                          dataKey="day" 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: isPhone ? 10 : 12, fill: '#64748B', fontWeight: 500 }}
                          angle={!isPhone && (dateRangeType === 'today' || dateRangeType === 'monthly') ? -45 : 0}
                          textAnchor={!isPhone && (dateRangeType === 'today' || dateRangeType === 'monthly') ? 'end' : 'middle'}
                          height={isPhone ? 24 : dateRangeType === 'today' || dateRangeType === 'monthly' ? 80 : 40}
                          interval={isPhone ? 'preserveStartEnd' : 'preserveStartEnd'}
                          minTickGap={isPhone ? 28 : 5}
                        />
                        
                        <YAxis 
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: isPhone ? 10 : 12, fill: '#64748B', fontWeight: 500 }}
                          tickFormatter={rupeeShort}
                          width={isPhone ? 44 : 60}
                          domain={[0, (max: number) => Math.ceil((max + 500) / 500) * 500]}
                        />
                        
                        <Tooltip
                          formatter={(value, name) => [
                            `₹${value.toLocaleString()}`,
                            name === 'revenue' ? 'Revenue' : 'Expenses'
                          ]}
                          labelFormatter={(label) => {
                            switch (dateRangeType) {
                              case 'today': return `Time: ${label}`
                              case 'weekly': return `Day: ${label}`
                              case 'monthly': return `Date: ${label}`
                              default: return `Day ${label}`
                            }
                          }}
                          contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.95)',
                            border: '1px solid #e2e8f0',
                            borderRadius: '12px',
                            boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
                            backdropFilter: 'blur(10px)',
                            fontSize: '14px',
                            fontWeight: '500'
                          }}
                          cursor={{ stroke: '#3B82F6', strokeWidth: 1, strokeOpacity: 0.5 }}
                        />
                        
                        <Area 
                          type="monotone" 
                          dataKey="revenue" 
                          stroke="#3B82F6" 
                          strokeWidth={3}
                          fill="url(#revenueGradient)"
                          dot={isPhone ? false : { fill: '#3B82F6', strokeWidth: 2, r: 3 }}
                          activeDot={{ 
                            r: 8, 
                            fill: '#3B82F6', 
                            strokeWidth: 3, 
                            stroke: '#ffffff',
                            filter: 'drop-shadow(0 4px 6px rgb(59 130 246 / 0.3))'
                          }}
                          name="revenue"
                        />
                        
                        <Area 
                          type="monotone" 
                          dataKey="expenses" 
                          stroke="#EF4444" 
                          strokeWidth={3}
                          fill="url(#expenseGradient)"
                          dot={isPhone ? false : { fill: '#EF4444', strokeWidth: 2, r: 3 }}
                          activeDot={{ 
                            r: 8, 
                            fill: '#EF4444', 
                            strokeWidth: 3, 
                            stroke: '#ffffff',
                            filter: 'drop-shadow(0 4px 6px rgb(239 68 68 / 0.3))'
                          }}
                          name="expenses"
                        />
                      </AreaChart>
                    </ResponsiveContainer>

                    {/* Performance Badge */}
                    <div className="hidden sm:block absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-gray-200/50">
                      <div className="flex items-center gap-2 text-sm">
                        <div className={`w-2 h-2 rounded-full ${
                          financialStats.netProfit > 0 ? 'bg-green-500' : 'bg-red-500'
                        } animate-pulse`}></div>
                        <span className="font-medium text-gray-700">
                          {financialStats.netProfit > 0 ? 'Profitable' : 'Loss'}
                        </span>
                        <span className={`font-bold ${
                          financialStats.netProfit > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          ₹{Math.abs(financialStats.netProfit).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Dynamic Expense Breakdown Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              key={`expense-chart-${dateRangeType}-${selectedDateRange.key}`}
            >
              <Card className="overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-purple-100 rounded flex items-center justify-center">
                      <Calendar className="w-3 h-3 text-purple-600" />
                    </div>
                    <CardTitle className="text-lg">{expenseBreakdownTitle}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8">
                    {/* Pie Chart */}
                    <div className="w-full sm:flex-1 min-w-0">
                      <div className="h-56 sm:h-64 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={expenseBreakdown}
                              cx="50%"
                              cy="50%"
                              innerRadius="55%"
                              outerRadius="85%"
                              paddingAngle={2}
                              dataKey="value"
                            >
                              {expenseBreakdown.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(value) => [`₹${value.toLocaleString()}`, 'Amount']}
                              contentStyle={{
                                backgroundColor: 'white',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Legend */}
                    <div className="w-full sm:flex-1 min-w-0 space-y-3">
                      {expenseBreakdown.map((item, index) => (
                        <div key={index} className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <div 
                              className="w-3 h-3 rounded-full shrink-0" 
                              style={{ backgroundColor: item.color }}
                            />
                            <span className="text-sm text-gray-600">{item.name}</span>
                          </div>
                          <span className="text-sm font-semibold shrink-0 tabular-nums">₹{item.value.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="revenue" className="mt-6">
          <Card>
            <CardHeader className="pb-6">
              <CardTitle className="text-xl">Revenue Ledger</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b-2">
                      <TableHead className="font-semibold">
                        {dateRangeType === 'today' ? 'Time' : dateRangeType === 'weekly' ? 'Day' : 'Date'}
                      </TableHead>
                      <TableHead className="font-semibold">Customer</TableHead>
                      <TableHead className="font-semibold">Service</TableHead>
                      <TableHead className="font-semibold">Payment Method</TableHead>
                      <TableHead className="font-semibold text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentRevenueTransactions.map((transaction, index) => (
                      <TableRow key={index} className="hover:bg-gray-50">
                        <TableCell className="font-medium">
                          {transaction.time || transaction.day || transaction.date}
                        </TableCell>
                        <TableCell>{transaction.customer}</TableCell>
                        <TableCell className="max-w-xs">
                          <span className="truncate">{transaction.service}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {transaction.method}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-green-600">
                          ₹{transaction.amount.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="mt-6">
          <div className="space-y-6">
            {/* Expense Category Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {expenseCategories.map((category, index) => {
                const IconComponent = category.icon
                return (
                  <Card key={index} className={`${category.bgColor} ${category.borderColor} border-2`}>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg ${category.bgColor} flex items-center justify-center`}>
                          <IconComponent className={`w-5 h-5 ${category.color}`} />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">{category.name}</p>
                          <p className="text-2xl font-bold text-gray-900">₹{category.amount.toLocaleString()}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Expense Tracker Table */}
            <Card>
              <CardHeader className="pb-6">
                <CardTitle className="text-xl">Expense Tracker</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-b-2">
                        <TableHead className="font-semibold">
                          {dateRangeType === 'today' ? 'Time' : dateRangeType === 'weekly' ? 'Day' : 'Date'}
                        </TableHead>
                        <TableHead className="font-semibold">Category</TableHead>
                        <TableHead className="font-semibold">Description</TableHead>
                        <TableHead className="font-semibold">Payment Method</TableHead>
                        <TableHead className="font-semibold text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currentExpenseTransactions.map((transaction, index) => (
                        <TableRow key={index} className="hover:bg-gray-50">
                          <TableCell className="font-medium">
                            {transaction.time || transaction.day || transaction.date}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {transaction.category}
                            </Badge>
                          </TableCell>
                          <TableCell>{transaction.description}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {transaction.method}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-semibold text-red-600">
                            ₹{transaction.amount.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="mt-6">
          <div className="space-y-6">
            {/* Generate Financial Reports */}
            <Card>
              <CardHeader className="pb-6">
                <CardTitle className="text-xl">Generate Financial Reports</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="reportType">Report Type</Label>
                    <Select value={reportType} onValueChange={setReportType}>
                      <SelectTrigger id="reportType">
                        <SelectValue placeholder="Select report type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="profit-loss">Profit & Loss Statement</SelectItem>
                        <SelectItem value="revenue-summary">Revenue Summary</SelectItem>
                        <SelectItem value="expense-breakdown">Expense Breakdown</SelectItem>
                        <SelectItem value="cash-flow">Cash Flow Statement</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="fromDate">From Date</Label>
                    <Input 
                      id="fromDate"
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      placeholder="dd/mm/yyyy"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="toDate">To Date</Label>
                    <Input 
                      id="toDate"
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      placeholder="dd/mm/yyyy"
                    />
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <Button onClick={() => window.print()} className="bg-[#0551F1] hover:bg-[#0551F1]/90 gap-2">
                    <Download className="w-4 h-4" />
                    Generate PDF
                  </Button>
                  <Button 
                    variant="outline" 
                    className="gap-2"
                    onClick={() => {
                      const csvRows = [
                        ['Report: Turfigo Financial & P&L Statement'],
                        ['Generated On', new Date().toLocaleDateString('en-IN')],
                        [],
                        ['Total Revenue (INR)', liveTotalRevenue],
                        ['Total Operating Expenses (INR)', liveTotalExpenses],
                        ['Net Profit (INR)', liveNetProfit],
                        ['Profit Margin %', `${liveMargin}%`],
                        [],
                        ['Category', 'Amount (INR)'],
                        ...Object.entries(liveOperatingExpenses).map(([cat, amt]) => [cat, amt]),
                        [],
                        ['--- RECENT EXPENSE RECORDS ---'],
                        ['Date', 'Category', 'Description', 'Method', 'Amount'],
                        ...storeExpenses.map(e => [e.date, e.category, `"${e.description}"`, e.paymentMethod, e.amount])
                      ]
                      const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map(r => r.join(',')).join('\n')
                      const encodedUri = encodeURI(csvContent)
                      const link = document.createElement('a')
                      link.setAttribute('href', encodedUri)
                      link.setAttribute('download', `Turfigo_PL_Report_${new Date().toISOString().split('T')[0]}.csv`)
                      document.body.appendChild(link)
                      link.click()
                      document.body.removeChild(link)
                      toast.success('P&L Report exported as CSV!')
                    }}
                  >
                    <FileText className="w-4 h-4" />
                    Export CSV
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Profit & Loss Statement */}
            <Card>
              <CardHeader className="pb-6">
                <CardTitle className="text-xl">Profit & Loss Statement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Total Revenue */}
                <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <span className="font-semibold text-lg">Total Revenue</span>
                  <span className="text-xl font-bold text-green-600">₹{liveTotalRevenue.toLocaleString()}</span>
                </div>

                {/* Operating Expenses */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg">Itemized Operating Expenses:</h3>
                  
                  <div className="space-y-2 ml-4">
                    {Object.entries(liveOperatingExpenses).length > 0 ? (
                      Object.entries(liveOperatingExpenses).map(([cat, amount]) => (
                        <div key={cat} className="flex justify-between items-center py-1 border-b border-gray-100 last:border-0">
                          <span className="text-muted-foreground">{cat}</span>
                          <span className="text-red-600 font-semibold">₹{amount.toLocaleString()}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-sm text-muted-foreground">No operating expenses recorded yet.</div>
                    )}
                  </div>
                </div>

                {/* Total Expenses */}
                <div className="flex justify-between items-center p-4 bg-red-50 rounded-lg border border-red-200">
                  <span className="font-semibold text-lg">Total Expenses</span>
                  <span className="text-xl font-bold text-red-600">₹{liveTotalExpenses.toLocaleString()}</span>
                </div>

                {/* Net Profit */}
                <div className={`flex justify-between items-center p-4 rounded-lg border-2 ${
                  liveNetProfit >= 0 
                    ? 'bg-green-50 border-green-300' 
                    : 'bg-red-50 border-red-300'
                }`}>
                  <span className="font-bold text-xl">Net Profit</span>
                  <span className={`text-2xl font-bold ${
                    liveNetProfit >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {liveNetProfit >= 0 ? '+' : '-'}₹{Math.abs(liveNetProfit).toLocaleString()}
                  </span>
                </div>

                {/* Profit Margin */}
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-semibold">Profit Margin</span>
                  <span className={`font-bold text-lg ${liveNetProfit >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                    {liveMargin}%
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}