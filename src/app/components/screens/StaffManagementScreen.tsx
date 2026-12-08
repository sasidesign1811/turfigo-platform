import React, { useState } from 'react'
import { Plus, MoreVertical, Phone, Mail, Calendar, Users, Settings, Star, MapPin, Clock, Trophy, Target, TrendingUp, Award, Briefcase, MessageCircle, Video, X, Send, DollarSign, CreditCard, Banknote, Edit2, Check, AlertCircle, ChevronDown, Wallet, Copy } from 'lucide-react'
import { motion } from 'motion/react'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar'
import { Progress } from '../ui/progress'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '../ui/dropdown-menu'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Textarea } from '../ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import { Separator } from '../ui/separator'
import { toast } from 'sonner'
import { staffMembers } from '../../data/mockData'

interface StaffManagementScreenProps {
  currentUser: {
    role: string
    businessName?: string
  }
  section: string
  onNavigate?: (section: string) => void
  searchQuery?: string
}

interface StaffMember {
  id: string
  name: string
  role: string
  phone: string
  email?: string
  avatar?: string
  status: 'Active' | 'Inactive' | 'On Leave'
  joinDate: string
  department?: string
  experience?: number
  skills?: string[]
  rating?: number
  performanceScore?: number
  completedShifts?: number
  totalShifts?: number
  specialization?: string
  currentShift?: string
  nextShift?: string
  salary?: number
  certifications?: string[]
  payroll?: {
    baseSalary: number
    bonuses: number
    deductions: number
    overtime: number
    lastPayDate: string
    nextPayDate: string
    paymentMethod: 'Bank Transfer' | 'Cash' | 'UPI'
    accountNumber?: string
    bankName?: string
    ifscCode?: string
    upiId?: string
    totalPaid: number
    pendingAmount: number
    payrollHistory: Array<{
      id: string
      month: string
      year: number
      grossSalary: number
      deductions: number
      netSalary: number
      payDate: string
      status: 'Paid' | 'Pending' | 'Processing'
    }>
  }
}

// Enhanced staff data with more details
const enhancedStaffMembers: StaffMember[] = [
  {
    id: '1',
    name: 'Rajesh Kumar',
    role: 'Manager',
    phone: '+91 9876543210',
    email: 'rajesh.kumar@elitesports.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    status: 'Active',
    joinDate: '2022-03-15',
    department: 'Operations',
    experience: 8,
    skills: ['Team Leadership', 'Customer Service', 'Facility Management', 'Conflict Resolution'],
    rating: 4.8,
    performanceScore: 95,
    completedShifts: 142,
    totalShifts: 145,
    specialization: 'Football Operations',
    currentShift: 'Morning (6 AM - 2 PM)',
    nextShift: 'Tomorrow 6 AM',
    salary: 45000,
    certifications: ['Sports Management', 'First Aid'],
    payroll: {
      baseSalary: 45000,
      bonuses: 5000,
      deductions: 2000,
      overtime: 3000,
      lastPayDate: '2024-08-01',
      nextPayDate: '2024-09-01',
      paymentMethod: 'Bank Transfer',
      accountNumber: '1234567890',
      bankName: 'SBI Bank',
      ifscCode: 'SBIN0001234',
      totalPaid: 480000,
      pendingAmount: 0,
      payrollHistory: [
        { id: '1', month: 'August', year: 2024, grossSalary: 51000, deductions: 2000, netSalary: 49000, payDate: '2024-08-01', status: 'Paid' },
        { id: '2', month: 'July', year: 2024, grossSalary: 48000, deductions: 2000, netSalary: 46000, payDate: '2024-07-01', status: 'Paid' },
        { id: '3', month: 'June', year: 2024, grossSalary: 45000, deductions: 2000, netSalary: 43000, payDate: '2024-06-01', status: 'Paid' }
      ]
    }
  },
  {
    id: '2',
    name: 'Priya Sharma',
    role: 'Ground Staff',
    phone: '+91 9876543211',
    email: 'priya.sharma@elitesports.com',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616c64ba692?w=150&h=150&fit=crop&crop=face',
    status: 'Active',
    joinDate: '2023-06-20',
    department: 'Field Maintenance',
    experience: 3,
    skills: ['Turf Maintenance', 'Equipment Care', 'Safety Protocols', 'Customer Interaction'],
    rating: 4.6,
    performanceScore: 88,
    completedShifts: 89,
    totalShifts: 92,
    specialization: 'Cricket Ground',
    currentShift: 'Evening (2 PM - 10 PM)',
    nextShift: 'Tomorrow 2 PM',
    salary: 25000,
    certifications: ['Turf Management', 'Safety Training'],
    payroll: {
      baseSalary: 25000,
      bonuses: 2000,
      deductions: 1000,
      overtime: 1500,
      lastPayDate: '2024-08-01',
      nextPayDate: '2024-09-01',
      paymentMethod: 'UPI',
      upiId: 'priya@paytm',
      totalPaid: 270000,
      pendingAmount: 0,
      payrollHistory: [
        { id: '1', month: 'August', year: 2024, grossSalary: 27500, deductions: 1000, netSalary: 26500, payDate: '2024-08-01', status: 'Paid' },
        { id: '2', month: 'July', year: 2024, grossSalary: 26000, deductions: 1000, netSalary: 25000, payDate: '2024-07-01', status: 'Paid' }
      ]
    }
  },
  {
    id: '3',
    name: 'Amit Singh',
    role: 'Ground Staff',
    phone: '+91 9876543212',
    email: 'amit.singh@elitesports.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    status: 'Active',
    joinDate: '2023-01-10',
    department: 'Customer Service',
    experience: 2,
    skills: ['Reception', 'Booking Management', 'Payment Processing', 'Communication'],
    rating: 4.4,
    performanceScore: 82,
    completedShifts: 156,
    totalShifts: 160,
    specialization: 'Front Desk Operations',
    currentShift: 'Night (6 PM - 12 AM)',
    nextShift: 'Day off',
    salary: 22000,
    certifications: ['Customer Service', 'POS Systems'],
    payroll: {
      baseSalary: 22000,
      bonuses: 1500,
      deductions: 800,
      overtime: 2000,
      lastPayDate: '2024-08-01',
      nextPayDate: '2024-09-01',
      paymentMethod: 'Cash',
      totalPaid: 240000,
      pendingAmount: 0,
      payrollHistory: [
        { id: '1', month: 'August', year: 2024, grossSalary: 24700, deductions: 800, netSalary: 23900, payDate: '2024-08-01', status: 'Paid' },
        { id: '2', month: 'July', year: 2024, grossSalary: 23000, deductions: 800, netSalary: 22200, payDate: '2024-07-01', status: 'Paid' }
      ]
    }
  },
  {
    id: '4',
    name: 'Deepika Patel',
    role: 'Manager',
    phone: '+91 9876543213',
    email: 'deepika.patel@elitesports.com',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face',
    status: 'Active',
    joinDate: '2021-11-08',
    department: 'Finance & Admin',
    experience: 6,
    skills: ['Financial Planning', 'Staff Management', 'Inventory Control', 'Business Analytics'],
    rating: 4.9,
    performanceScore: 97,
    completedShifts: 198,
    totalShifts: 200,
    specialization: 'Business Operations',
    currentShift: 'Morning (8 AM - 4 PM)',
    nextShift: 'Tomorrow 8 AM',
    salary: 50000,
    certifications: ['Business Administration', 'Financial Management', 'HR Management'],
    payroll: {
      baseSalary: 50000,
      bonuses: 8000,
      deductions: 2500,
      overtime: 4000,
      lastPayDate: '2024-08-01',
      nextPayDate: '2024-09-01',
      paymentMethod: 'Bank Transfer',
      accountNumber: '9876543210',
      bankName: 'HDFC Bank',
      ifscCode: 'HDFC0001234',
      totalPaid: 600000,
      pendingAmount: 0,
      payrollHistory: [
        { id: '1', month: 'August', year: 2024, grossSalary: 59500, deductions: 2500, netSalary: 57000, payDate: '2024-08-01', status: 'Paid' },
        { id: '2', month: 'July', year: 2024, grossSalary: 54000, deductions: 2500, netSalary: 51500, payDate: '2024-07-01', status: 'Paid' }
      ]
    }
  },
  {
    id: '5',
    name: 'Rohit Gupta',
    role: 'Ground Staff',
    phone: '+91 9876543214',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    status: 'On Leave',
    joinDate: '2023-09-12',
    department: 'Security',
    experience: 1,
    skills: ['Security Protocols', 'Crowd Management', 'Emergency Response', 'Surveillance'],
    rating: 4.2,
    performanceScore: 78,
    completedShifts: 45,
    totalShifts: 48,
    specialization: 'Security & Safety',
    currentShift: 'On Leave',
    nextShift: 'Returns Monday',
    salary: 20000,
    certifications: ['Security Training'],
    payroll: {
      baseSalary: 20000,
      bonuses: 1000,
      deductions: 500,
      overtime: 1000,
      lastPayDate: '2024-08-01',
      nextPayDate: '2024-09-01',
      paymentMethod: 'UPI',
      upiId: 'rohit@googlepy',
      totalPaid: 180000,
      pendingAmount: 21500,
      payrollHistory: [
        { id: '1', month: 'August', year: 2024, grossSalary: 21500, deductions: 500, netSalary: 21000, payDate: '2024-08-01', status: 'Pending' },
        { id: '2', month: 'July', year: 2024, grossSalary: 20500, deductions: 500, netSalary: 20000, payDate: '2024-07-01', status: 'Paid' }
      ]
    }
  }
]

export const StaffManagementScreen: React.FC<StaffManagementScreenProps> = ({
  currentUser,
  section,
  onNavigate,
  searchQuery = ''
}) => {
  const [showAddStaff, setShowAddStaff] = useState(false)
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null)
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null)
  const [showMessageDialog, setShowMessageDialog] = useState<StaffMember | null>(null)
  const [showScheduleDialog, setShowScheduleDialog] = useState<StaffMember | null>(null)
  const [showPayrollDialog, setShowPayrollDialog] = useState<StaffMember | null>(null)
  const [newStaffData, setNewStaffData] = useState({
    name: '',
    phone: '',
    email: '',
    role: 'Ground Staff',
    department: '',
    salary: '',
    experience: '',
    skills: '',
    paymentMethod: 'Bank Transfer',
    accountNumber: '',
    bankName: '',
    ifscCode: '',
    upiId: ''
  })
  const [messageData, setMessageData] = useState({
    subject: '',
    message: '',
    priority: 'Medium'
  })
  const [scheduleData, setScheduleData] = useState({
    date: '',
    shift: '',
    notes: ''
  })

  // Calculate stats from enhanced staff data
  const stats = {
    activeStaff: enhancedStaffMembers.filter(staff => staff.status === 'Active').length,
    managers: enhancedStaffMembers.filter(staff => staff.role === 'Manager').length,
    groundStaff: enhancedStaffMembers.filter(staff => staff.role === 'Ground Staff').length,
    onLeave: enhancedStaffMembers.filter(staff => staff.status === 'On Leave').length,
    avgRating: (enhancedStaffMembers.reduce((sum, staff) => sum + (staff.rating || 0), 0) / enhancedStaffMembers.length).toFixed(1),
    avgPerformance: Math.round(enhancedStaffMembers.reduce((sum, staff) => sum + (staff.performanceScore || 0), 0) / enhancedStaffMembers.length)
  }

  const handleAddStaff = () => {
    if (!newStaffData.name || !newStaffData.phone || !newStaffData.role) {
      toast.error('Please fill in all required fields')
      return
    }
    
    toast.success(`Staff member ${newStaffData.name} added successfully!`)
    setShowAddStaff(false)
    setNewStaffData({ 
      name: '', phone: '', email: '', role: 'Ground Staff', department: '', 
      salary: '', experience: '', skills: '', paymentMethod: 'Bank Transfer',
      accountNumber: '', bankName: '', ifscCode: '', upiId: ''
    })
  }

  const handleEditStaff = (staff: StaffMember) => {
    setEditingStaff(staff)
    setNewStaffData({
      name: staff.name,
      phone: staff.phone,
      email: staff.email || '',
      role: staff.role,
      department: staff.department || '',
      salary: staff.salary?.toString() || '',
      experience: staff.experience?.toString() || '',
      skills: staff.skills?.join(', ') || '',
      paymentMethod: staff.payroll?.paymentMethod || 'Bank Transfer',
      accountNumber: staff.payroll?.accountNumber || '',
      bankName: staff.payroll?.bankName || '',
      ifscCode: staff.payroll?.ifscCode || '',
      upiId: staff.payroll?.upiId || ''
    })
  }

  const handleUpdateStaff = () => {
    toast.success(`Staff member ${newStaffData.name} updated successfully!`)
    setEditingStaff(null)
    setNewStaffData({ 
      name: '', phone: '', email: '', role: 'Ground Staff', department: '', 
      salary: '', experience: '', skills: '', paymentMethod: 'Bank Transfer',
      accountNumber: '', bankName: '', ifscCode: '', upiId: ''
    })
  }

  const handleSendMessage = () => {
    if (!messageData.subject || !messageData.message) {
      toast.error('Please fill in subject and message')
      return
    }
    
    toast.success(`Message sent to ${showMessageDialog?.name} successfully!`)
    setShowMessageDialog(null)
    setMessageData({ subject: '', message: '', priority: 'Medium' })
  }

  const handleScheduleShift = () => {
    if (!scheduleData.date || !scheduleData.shift) {
      toast.error('Please select date and shift')
      return
    }
    
    toast.success(`Shift scheduled for ${showScheduleDialog?.name} successfully!`)
    setShowScheduleDialog(null)
    setScheduleData({ date: '', shift: '', notes: '' })
  }

  const handleProcessPayroll = (staffId: string) => {
    toast.success('Payroll processed successfully!')
    setShowPayrollDialog(null)
  }

  const handleViewStaffDetails = (staff: StaffMember) => {
    setSelectedStaff(staff)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-500'
      case 'On Leave': return 'bg-yellow-500'
      case 'Inactive': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getRoleColor = (role: string) => {
    return role === 'Manager' ? 'bg-[#104DE8] text-white' : 'bg-gray-100 text-gray-800'
  }

  const filteredStaffMembers = enhancedStaffMembers.filter(staff =>
    staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    staff.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    staff.department?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (section !== 'staff-management') {
    return (
      <div className="pb-20">
        {/* Header */}
        <div className="bg-[#104DE8] text-white p-6 rounded-b-3xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl mb-2">
                {section === 'staff-schedules' && 'Staff Scheduling'}
                {section === 'staff-performance' && 'Performance Tracking'}
                {section === 'staff-payroll' && 'Payroll Management'}
                {section === 'staff-attendance' && 'Attendance Records'}
                {section === 'staff-training' && 'Training & Development'}
              </h1>
              <p className="text-blue-100">
                {section === 'staff-schedules' && 'Schedule and assign shifts to your staff'}
                {section === 'staff-performance' && 'Track performance metrics and KPIs'}
                {section === 'staff-payroll' && 'Manage salaries and payments'}
                {section === 'staff-attendance' && 'Monitor attendance and time tracking'}
                {section === 'staff-training' && 'Training programs and skill development'}
              </p>
            </div>
            <Button 
              onClick={() => setShowAddStaff(true)}
              className="bg-white text-[#104DE8] hover:bg-gray-100 px-6 py-3 rounded-xl"
            >
              <Plus size={18} className="mr-2" />
              {section === 'staff-schedules' ? 'Create Schedule' :
               section === 'staff-performance' ? 'Add Review' :
               section === 'staff-payroll' ? 'Process Payroll' :
               section === 'staff-attendance' ? 'Mark Attendance' :
               section === 'staff-training' ? 'Create Training' :
               'Add New Staff'}
            </Button>
          </div>
        </div>

        {/* Coming Soon Content */}
        <div className="p-6">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Settings className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Coming Soon</h3>
              <p className="text-gray-600 mb-6">
                This feature is currently under development and will be available soon.
              </p>
              <Button 
                variant="outline" 
                onClick={() => onNavigate?.('staff-management')}
                className="px-6"
              >
                Back to Staff Overview
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#104DE8] to-[#0A2FB4] text-white p-4 sm:p-6 rounded-b-2xl sm:rounded-b-3xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold mb-1 sm:mb-2">Staff Overview</h1>
            <p className="text-blue-100 text-xs sm:text-sm">
              Manage your team efficiently with comprehensive staff insights
            </p>
          </div>
          <Button 
            onClick={() => setShowAddStaff(true)}
            className="bg-white text-[#104DE8] hover:bg-gray-100 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl shadow-lg w-full sm:w-auto"
          >
            <Plus size={18} className="mr-2" />
            Add New Staff
          </Button>
        </div>

        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/20 rounded-xl p-4 text-center backdrop-blur-sm border border-white/20"
          >
            <div className="flex items-center justify-center mb-2">
              <Users className="w-5 h-5 text-blue-200" />
            </div>
            <div className="text-2xl font-bold mb-1">{stats.activeStaff}</div>
            <div className="text-sm text-blue-100">Active Staff</div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/20 rounded-xl p-4 text-center backdrop-blur-sm border border-white/20"
          >
            <div className="flex items-center justify-center mb-2">
              <Award className="w-5 h-5 text-yellow-200" />
            </div>
            <div className="text-2xl font-bold mb-1">{stats.avgRating}</div>
            <div className="text-sm text-blue-100">Avg Rating</div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/20 rounded-xl p-4 text-center backdrop-blur-sm border border-white/20"
          >
            <div className="flex items-center justify-center mb-2">
              <Target className="w-5 h-5 text-green-200" />
            </div>
            <div className="text-2xl font-bold mb-1">{stats.avgPerformance}%</div>
            <div className="text-sm text-blue-100">Performance</div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/20 rounded-xl p-4 text-center backdrop-blur-sm border border-white/20"
          >
            <div className="flex items-center justify-center mb-2">
              <Clock className="w-5 h-5 text-orange-200" />
            </div>
            <div className="text-2xl font-bold mb-1">{stats.onLeave}</div>
            <div className="text-sm text-blue-100">On Leave</div>
          </motion.div>
        </div>
      </div>

      {/* Enhanced Staff List */}
      <div className="p-6">
        <div className="space-y-6">
          {filteredStaffMembers.map((staff, index) => (
            <motion.div
              key={staff.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
                <CardContent className="p-0">
                  {/* Card Header with Gradient */}
                  <div className="bg-gradient-to-r from-gray-50 to-white p-6 border-b border-gray-100">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="relative">
                          <Avatar className="w-16 h-16 border-4 border-white shadow-lg">
                            <AvatarImage src={staff.avatar} alt={staff.name} />
                            <AvatarFallback className="bg-[#104DE8] text-white text-lg font-semibold">
                              {staff.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className={`absolute -bottom-1 -right-1 w-5 h-5 ${getStatusColor(staff.status)} rounded-full border-2 border-white`}></div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="text-lg font-semibold text-gray-900 mb-1">{staff.name}</h4>
                              <div className="flex items-center gap-2 mb-2">
                                <Badge className={`${getRoleColor(staff.role)} text-sm px-3 py-1`}>
                                  {staff.role}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {staff.department}
                                </Badge>
                                <Badge 
                                  variant={staff.status === 'Active' ? 'default' : staff.status === 'On Leave' ? 'secondary' : 'destructive'}
                                  className={`text-xs ${staff.status === 'Active' ? 'bg-green-100 text-green-800' : staff.status === 'On Leave' ? 'bg-yellow-100 text-yellow-800' : ''}`}
                                >
                                  {staff.status}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          
                          {/* Performance & Rating */}
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                <span className="text-sm font-medium text-gray-700">Rating</span>
                                <span className="text-sm font-bold text-gray-900">{staff.rating}/5</span>
                              </div>
                              <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star 
                                    key={i} 
                                    className={`w-3 h-3 ${i < Math.floor(staff.rating || 0) ? 'text-yellow-500 fill-current' : 'text-gray-300'}`}
                                  />
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Trophy className="w-4 h-4 text-blue-500" />
                                <span className="text-sm font-medium text-gray-700">Performance</span>
                                <span className="text-sm font-bold text-gray-900">{staff.performanceScore}%</span>
                              </div>
                              <Progress value={staff.performanceScore} className="h-2" />
                            </div>
                          </div>

                          {/* Contact & Experience Info */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Phone size={14} className="text-gray-400" />
                                <span>{staff.phone}</span>
                              </div>
                              {staff.email && (
                                <div className="flex items-center gap-2">
                                  <Mail size={14} className="text-gray-400" />
                                  <span className="truncate">{staff.email}</span>
                                </div>
                              )}
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Briefcase size={14} className="text-gray-400" />
                                <span>{staff.experience} years experience</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Calendar size={14} className="text-gray-400" />
                                <span>Joined {new Date(staff.joinDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreVertical size={16} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => handleViewStaffDetails(staff)}>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditStaff(staff)}>
                            Edit Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setShowPayrollDialog(staff)}>
                            View Payroll
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setShowScheduleDialog(staff)}>
                            Schedule Shift
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            {staff.status === 'Active' ? 'Deactivate' : 'Activate'} Account
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Card Body with Skills and Shift Info */}
                  <div className="p-6 pt-4">
                    {/* Skills */}
                    {staff.skills && staff.skills.length > 0 && (
                      <div className="mb-4">
                        <h5 className="text-sm font-medium text-gray-700 mb-2">Skills & Expertise</h5>
                        <div className="flex flex-wrap gap-2">
                          {staff.skills.slice(0, 4).map((skill, skillIndex) => (
                            <Badge key={skillIndex} variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                              {skill}
                            </Badge>
                          ))}
                          {staff.skills.length > 4 && (
                            <Badge variant="outline" className="text-xs bg-gray-50 text-gray-600">
                              +{staff.skills.length - 4} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Payroll & Shift Information */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                      <div className="bg-green-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <DollarSign className="w-4 h-4 text-green-500" />
                          <span className="text-xs font-medium text-green-700">Monthly Salary</span>
                        </div>
                        <p className="text-sm font-semibold text-green-900">₹{staff.salary?.toLocaleString()}</p>
                      </div>
                      
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-xs font-medium text-gray-700">Current Shift</span>
                        </div>
                        <p className="text-sm font-semibold text-gray-900">{staff.currentShift}</p>
                      </div>
                      
                      <div className="bg-blue-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <Calendar className="w-4 h-4 text-blue-500" />
                          <span className="text-xs font-medium text-blue-700">Next Shift</span>
                        </div>
                        <p className="text-sm font-semibold text-blue-900">{staff.nextShift}</p>
                      </div>
                      
                      <div className="bg-purple-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <TrendingUp className="w-4 h-4 text-purple-500" />
                          <span className="text-xs font-medium text-purple-700">Attendance</span>
                        </div>
                        <p className="text-sm font-semibold text-purple-900">
                          {staff.completedShifts}/{staff.totalShifts} shifts
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewStaffDetails(staff)}
                        className="flex-1 text-xs"
                      >
                        <Users className="w-3 h-3 mr-1" />
                        View Profile
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowMessageDialog(staff)}
                        className="flex-1 text-xs"
                      >
                        <MessageCircle className="w-3 h-3 mr-1" />
                        Message
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowScheduleDialog(staff)}
                        className="flex-1 text-xs"
                      >
                        <Calendar className="w-3 h-3 mr-1" />
                        Schedule
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowPayrollDialog(staff)}
                        className="flex-1 text-xs"
                      >
                        <DollarSign className="w-3 h-3 mr-1" />
                        Payroll
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Add/Edit Staff Dialog */}
      <Dialog open={showAddStaff || !!editingStaff} onOpenChange={() => {
        setShowAddStaff(false)
        setEditingStaff(null)
        setNewStaffData({ 
          name: '', phone: '', email: '', role: 'Ground Staff', department: '', 
          salary: '', experience: '', skills: '', paymentMethod: 'Bank Transfer',
          accountNumber: '', bankName: '', ifscCode: '', upiId: ''
        })
      }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}</DialogTitle>
            <DialogDescription>
              {editingStaff ? 'Update the staff member information below.' : 'Enter the new staff member details below. All required fields are marked with *.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Basic Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={newStaffData.name}
                    onChange={(e) => setNewStaffData({...newStaffData, name: e.target.value})}
                    placeholder="Enter full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={newStaffData.phone}
                    onChange={(e) => setNewStaffData({...newStaffData, phone: e.target.value})}
                    placeholder="+91 9999999999"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newStaffData.email}
                    onChange={(e) => setNewStaffData({...newStaffData, email: e.target.value})}
                    placeholder="email@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role *</Label>
                  <Select value={newStaffData.role} onValueChange={(value) => setNewStaffData({...newStaffData, role: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Manager">Manager</SelectItem>
                      <SelectItem value="Ground Staff">Ground Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    value={newStaffData.department}
                    onChange={(e) => setNewStaffData({...newStaffData, department: e.target.value})}
                    placeholder="e.g., Operations, Security"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience">Experience (Years)</Label>
                  <Input
                    id="experience"
                    type="number"
                    value={newStaffData.experience}
                    onChange={(e) => setNewStaffData({...newStaffData, experience: e.target.value})}
                    placeholder="5"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="skills">Skills (Comma separated)</Label>
                <Textarea
                  id="skills"
                  value={newStaffData.skills}
                  onChange={(e) => setNewStaffData({...newStaffData, skills: e.target.value})}
                  placeholder="e.g., Customer Service, Team Leadership, Equipment Maintenance"
                  rows={2}
                />
              </div>
            </div>

            <Separator />

            {/* Payroll Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Payroll Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="salary">Monthly Salary (₹)</Label>
                  <Input
                    id="salary"
                    type="number"
                    value={newStaffData.salary}
                    onChange={(e) => setNewStaffData({...newStaffData, salary: e.target.value})}
                    placeholder="25000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <Select value={newStaffData.paymentMethod} onValueChange={(value) => setNewStaffData({...newStaffData, paymentMethod: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                      <SelectItem value="UPI">UPI</SelectItem>
                      <SelectItem value="Cash">Cash</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {newStaffData.paymentMethod === 'Bank Transfer' && (
                <div className="grid grid-cols-1 gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="accountNumber">Account Number</Label>
                      <Input
                        id="accountNumber"
                        value={newStaffData.accountNumber}
                        onChange={(e) => setNewStaffData({...newStaffData, accountNumber: e.target.value})}
                        placeholder="1234567890"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bankName">Bank Name</Label>
                      <Input
                        id="bankName"
                        value={newStaffData.bankName}
                        onChange={(e) => setNewStaffData({...newStaffData, bankName: e.target.value})}
                        placeholder="SBI Bank"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ifscCode">IFSC Code</Label>
                    <Input
                      id="ifscCode"
                      value={newStaffData.ifscCode}
                      onChange={(e) => setNewStaffData({...newStaffData, ifscCode: e.target.value})}
                      placeholder="SBIN0001234"
                    />
                  </div>
                </div>
              )}

              {newStaffData.paymentMethod === 'UPI' && (
                <div className="space-y-2">
                  <Label htmlFor="upiId">UPI ID</Label>
                  <Input
                    id="upiId"
                    value={newStaffData.upiId}
                    onChange={(e) => setNewStaffData({...newStaffData, upiId: e.target.value})}
                    placeholder="user@paytm"
                  />
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowAddStaff(false)
              setEditingStaff(null)
            }}>
              Cancel
            </Button>
            <Button onClick={editingStaff ? handleUpdateStaff : handleAddStaff} className="bg-[#0551F1] hover:bg-[#0551F1]/90">
              {editingStaff ? 'Update Staff' : 'Add Staff'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Message Dialog */}
      <Dialog open={!!showMessageDialog} onOpenChange={() => setShowMessageDialog(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Send Message to {showMessageDialog?.name}</DialogTitle>
            <DialogDescription>
              Send a message or notification to this staff member.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <Input
                id="subject"
                value={messageData.subject}
                onChange={(e) => setMessageData({...messageData, subject: e.target.value})}
                placeholder="Enter message subject"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select value={messageData.priority} onValueChange={(value) => setMessageData({...messageData, priority: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message *</Label>
              <Textarea
                id="message"
                value={messageData.message}
                onChange={(e) => setMessageData({...messageData, message: e.target.value})}
                placeholder="Type your message here..."
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMessageDialog(null)}>
              Cancel
            </Button>
            <Button onClick={handleSendMessage} className="bg-[#0551F1] hover:bg-[#0551F1]/90">
              <Send className="w-4 h-4 mr-2" />
              Send Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Schedule Dialog */}
      <Dialog open={!!showScheduleDialog} onOpenChange={() => setShowScheduleDialog(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Schedule Shift for {showScheduleDialog?.name}</DialogTitle>
            <DialogDescription>
              Create a new shift schedule for this staff member.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="scheduleDate">Date *</Label>
              <div className="relative">
                <Input
                  id="scheduleDate"
                  type="date"
                  value={scheduleData.date}
                  onChange={(e) => setScheduleData({...scheduleData, date: e.target.value})}
                  className="pr-10 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                />
                <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="shift">Shift *</Label>
              <Select value={scheduleData.shift} onValueChange={(value) => setScheduleData({...scheduleData, shift: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select shift time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Morning (6 AM - 2 PM)">Morning (6 AM - 2 PM)</SelectItem>
                  <SelectItem value="Evening (2 PM - 10 PM)">Evening (2 PM - 10 PM)</SelectItem>
                  <SelectItem value="Night (10 PM - 6 AM)">Night (10 PM - 6 AM)</SelectItem>
                  <SelectItem value="Full Day (6 AM - 10 PM)">Full Day (6 AM - 10 PM)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="scheduleNotes">Notes</Label>
              <Textarea
                id="scheduleNotes"
                value={scheduleData.notes}
                onChange={(e) => setScheduleData({...scheduleData, notes: e.target.value})}
                placeholder="Add any special instructions or notes..."
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScheduleDialog(null)}>
              Cancel
            </Button>
            <Button onClick={handleScheduleShift} className="bg-[#0551F1] hover:bg-[#0551F1]/90">
              <Calendar className="w-4 h-4 mr-2" />
              Schedule Shift
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payroll Details Dialog */}
      <Dialog open={!!showPayrollDialog} onOpenChange={() => setShowPayrollDialog(null)}>
        <DialogContent className="sm:max-w-3xl md:max-w-4xl max-h-[90vh] overflow-y-auto p-0 gap-0">
          <DialogHeader className="p-6 pb-4 border-b border-border/60 bg-muted/20">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="w-12 h-12 border border-border/80 shadow-xs">
                  <AvatarImage src={showPayrollDialog?.avatar} alt={showPayrollDialog?.name} />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold text-base">
                    {showPayrollDialog?.name?.charAt(0) || 'S'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <DialogTitle className="text-xl font-bold text-foreground">
                      Payroll Details — {showPayrollDialog?.name}
                    </DialogTitle>
                    <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5">
                      {showPayrollDialog?.role}
                    </Badge>
                  </div>
                  <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                    Monthly compensation structure, verified payout ledger, and banking configuration.
                  </DialogDescription>
                </div>
              </div>
            </div>
          </DialogHeader>
          
          {showPayrollDialog && (
            <Tabs defaultValue="overview" className="w-full">
              <div className="px-6 pt-5 pb-1">
                <TabsList className="grid w-full grid-cols-3 bg-muted/60 p-1 rounded-xl h-11">
                  <TabsTrigger value="overview" className="text-xs sm:text-sm font-semibold data-[state=active]:bg-background data-[state=active]:shadow-xs">
                    Overview
                  </TabsTrigger>
                  <TabsTrigger value="history" className="text-xs sm:text-sm font-semibold data-[state=active]:bg-background data-[state=active]:shadow-xs">
                    Payment History
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="text-xs sm:text-sm font-semibold data-[state=active]:bg-background data-[state=active]:shadow-xs">
                    Payment Settings
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <TabsContent value="overview" className="space-y-5 p-6 pt-4">
                {/* Current Salary Breakdown (4 Metric Cards) */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                  {/* Base Salary */}
                  <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-muted-foreground">Base Salary</span>
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                        <Wallet size={15} />
                      </div>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                      ₹{(showPayrollDialog.payroll?.baseSalary || 0).toLocaleString()}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-1">Monthly base salary</p>
                  </div>
                  
                  {/* Bonuses */}
                  <div className="p-4 rounded-xl border border-blue-500/20 bg-blue-500/5 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-muted-foreground">Bonuses</span>
                      <div className="w-7 h-7 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                        <TrendingUp size={15} />
                      </div>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">
                      ₹{(showPayrollDialog.payroll?.bonuses || 0).toLocaleString()}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-1">Performance incentives</p>
                  </div>
                  
                  {/* Overtime */}
                  <div className="p-4 rounded-xl border border-purple-500/20 bg-purple-500/5 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-muted-foreground">Overtime</span>
                      <div className="w-7 h-7 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                        <Clock size={15} />
                      </div>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-purple-600 dark:text-purple-400">
                      ₹{(showPayrollDialog.payroll?.overtime || 0).toLocaleString()}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-1">Extra shift duty pay</p>
                  </div>
                  
                  {/* Deductions */}
                  <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-muted-foreground">Deductions</span>
                      <div className="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                        <AlertCircle size={15} />
                      </div>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-rose-600 dark:text-rose-400">
                      -₹{(showPayrollDialog.payroll?.deductions || 0).toLocaleString()}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-1">TDS / Advance recovery</p>
                  </div>
                </div>

                {/* Payment Summary */}
                <Card className="border border-border/80 shadow-xs">
                  <CardHeader className="pb-3 border-b border-border/50">
                    <CardTitle className="flex items-center gap-2 text-base font-bold">
                      <CreditCard className="w-4 h-4 text-primary" />
                      Payment Summary & Cycle
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-muted/30 border border-border/60">
                      <div>
                        <span className="text-xs font-medium text-muted-foreground">Gross Salary</span>
                        <p className="text-lg sm:text-xl font-bold text-foreground mt-0.5">
                          ₹{((showPayrollDialog.payroll?.baseSalary || 0) + (showPayrollDialog.payroll?.bonuses || 0) + (showPayrollDialog.payroll?.overtime || 0)).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs font-medium text-muted-foreground">Net Pay (In-Hand)</span>
                        <p className="text-lg sm:text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                          ₹{((showPayrollDialog.payroll?.baseSalary || 0) + (showPayrollDialog.payroll?.bonuses || 0) + (showPayrollDialog.payroll?.overtime || 0) - (showPayrollDialog.payroll?.deductions || 0)).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs font-medium text-muted-foreground">Pending Balance</span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className={`text-lg sm:text-xl font-bold ${(showPayrollDialog.payroll?.pendingAmount || 0) > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                            ₹{(showPayrollDialog.payroll?.pendingAmount || 0).toLocaleString()}
                          </p>
                          <Badge className={`text-[10px] px-1.5 h-4.5 ${(showPayrollDialog.payroll?.pendingAmount || 0) > 0 ? 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200'}`}>
                            {(showPayrollDialog.payroll?.pendingAmount || 0) > 0 ? 'Due' : 'Settled'}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                      <div className="space-y-1">
                        <span className="text-muted-foreground">Last Payment Date</span>
                        <p className="font-semibold text-foreground">
                          {showPayrollDialog.payroll?.lastPayDate ? new Date(showPayrollDialog.payroll.lastPayDate).toLocaleDateString('en-GB') : '—'}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-muted-foreground">Next Payment Date</span>
                        <p className="font-semibold text-foreground">
                          {showPayrollDialog.payroll?.nextPayDate ? new Date(showPayrollDialog.payroll.nextPayDate).toLocaleDateString('en-GB') : '—'}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-muted-foreground">Payment Method</span>
                        <p className="font-semibold text-foreground">
                          {showPayrollDialog.payroll?.paymentMethod || 'Bank Transfer'}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-muted-foreground">Total Paid (YTD)</span>
                        <p className="font-semibold text-foreground">
                          ₹{(showPayrollDialog.payroll?.totalPaid || 0).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Process Pending Payment Button (Guarded to prevent stray 0) */}
                {Boolean((showPayrollDialog.payroll?.pendingAmount || 0) > 0) && (
                  <div className="flex justify-end pt-1">
                    <Button 
                      onClick={() => handleProcessPayroll(showPayrollDialog.id)} 
                      className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2 shadow-xs"
                    >
                      <Check className="w-4 h-4" />
                      <span>Process Pending Payment (₹{(showPayrollDialog.payroll?.pendingAmount || 0).toLocaleString()})</span>
                    </Button>
                  </div>
                )}
              </TabsContent>
              
              {/* Payment History Tab */}
              <TabsContent value="history" className="space-y-4 p-6 pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-foreground">Disbursement History Ledger</h4>
                    <p className="text-xs text-muted-foreground">Complete record of monthly salary credits, deductions, and payment dates.</p>
                  </div>
                  <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5">
                    {(showPayrollDialog.payroll?.payrollHistory || []).length} Records
                  </Badge>
                </div>

                <div className="rounded-xl border border-border/70 overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/40">
                        <TableRow>
                          <TableHead className="font-semibold text-xs">Billing Period</TableHead>
                          <TableHead className="font-semibold text-xs text-right">Gross Salary</TableHead>
                          <TableHead className="font-semibold text-xs text-right">Deductions</TableHead>
                          <TableHead className="font-semibold text-xs text-right">Net Salary</TableHead>
                          <TableHead className="font-semibold text-xs">Payment Date</TableHead>
                          <TableHead className="font-semibold text-xs">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(showPayrollDialog.payroll?.payrollHistory || []).map((payment) => (
                          <TableRow key={payment.id} className="hover:bg-muted/30 transition-colors">
                            <TableCell className="font-semibold text-xs text-foreground">
                              {payment.month} {payment.year}
                            </TableCell>
                            <TableCell className="text-xs text-right text-muted-foreground">
                              ₹{payment.grossSalary.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-xs text-right text-rose-600 dark:text-rose-400">
                              -₹{payment.deductions.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-xs text-right font-bold text-emerald-600 dark:text-emerald-400">
                              ₹{payment.netSalary.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                              {new Date(payment.payDate).toLocaleDateString('en-GB')}
                            </TableCell>
                            <TableCell>
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                payment.status === 'Paid' 
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                                  : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                              }`}>
                                {payment.status === 'Paid' ? '✓ Paid' : payment.status}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </TabsContent>
              
              {/* Payment Settings Tab */}
              <TabsContent value="settings" className="space-y-4 p-6 pt-4">
                <Card className="border border-border/80 shadow-xs">
                  <CardHeader className="pb-3 border-b border-border/50">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-bold flex items-center gap-2">
                        <CreditCard size={18} className="text-primary" />
                        <span>Verified Disbursement Method</span>
                      </CardTitle>
                      <Badge className="bg-primary/10 text-primary border-primary/20 text-xs font-semibold">
                        {showPayrollDialog.payroll?.paymentMethod}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    {showPayrollDialog.payroll?.paymentMethod === 'Bank Transfer' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-muted/30 border border-border/60">
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground font-medium">Bank Name</Label>
                          <p className="font-semibold text-xs text-foreground">{showPayrollDialog.payroll?.bankName || 'State Bank of India'}</p>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground font-medium">Account Number</Label>
                          <div className="flex items-center gap-1.5">
                            <p className="font-mono font-semibold text-xs text-foreground tracking-wider">
                              {showPayrollDialog.payroll?.accountNumber || '•••• •••• 7890'}
                            </p>
                            <button 
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(showPayrollDialog.payroll?.accountNumber || '')
                                toast.success('Account number copied to clipboard')
                              }}
                              className="text-muted-foreground hover:text-foreground p-0.5 rounded transition-colors"
                              title="Copy Account Number"
                            >
                              <Copy size={13} />
                            </button>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground font-medium">IFSC Code</Label>
                          <div className="flex items-center gap-1.5">
                            <p className="font-mono font-semibold text-xs text-foreground">
                              {showPayrollDialog.payroll?.ifscCode || 'SBIN0001234'}
                            </p>
                            <button 
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(showPayrollDialog.payroll?.ifscCode || '')
                                toast.success('IFSC Code copied to clipboard')
                              }}
                              className="text-muted-foreground hover:text-foreground p-0.5 rounded transition-colors"
                              title="Copy IFSC"
                            >
                              <Copy size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {showPayrollDialog.payroll?.paymentMethod === 'UPI' && (
                      <div className="p-4 rounded-xl bg-muted/30 border border-border/60 flex items-center justify-between">
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground font-medium">Staff UPI ID (VPA)</Label>
                          <p className="font-mono font-semibold text-xs text-foreground">{showPayrollDialog.payroll?.upiId}</p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(showPayrollDialog.payroll?.upiId || '')
                            toast.success('UPI ID copied to clipboard')
                          }}
                          className="h-8 text-xs gap-1.5"
                        >
                          <Copy size={13} />
                          <span>Copy VPA</span>
                        </Button>
                      </div>
                    )}

                    <div className="flex justify-end pt-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleEditStaff(showPayrollDialog)}
                        className="gap-1.5 text-xs font-semibold"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit Payment Details</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}

          <DialogFooter className="p-4 border-t border-border/60 bg-muted/10 flex items-center justify-end">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowPayrollDialog(null)}
              className="font-medium text-xs px-4"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Staff Details Dialog */}
      <Dialog open={!!selectedStaff} onOpenChange={() => setSelectedStaff(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Staff Details</DialogTitle>
            <DialogDescription>
              View comprehensive details about this staff member including their performance, skills, and contact information.
            </DialogDescription>
          </DialogHeader>
          
          {selectedStaff && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start gap-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={selectedStaff.avatar} alt={selectedStaff.name} />
                  <AvatarFallback className="bg-[#104DE8] text-white text-xl font-semibold">
                    {selectedStaff.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">{selectedStaff.name}</h3>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={`${getRoleColor(selectedStaff.role)}`}>
                      {selectedStaff.role}
                    </Badge>
                    <Badge variant="outline">{selectedStaff.department}</Badge>
                    <Badge 
                      variant={selectedStaff.status === 'Active' ? 'default' : 'secondary'}
                      className={selectedStaff.status === 'Active' ? 'bg-green-100 text-green-800' : ''}
                    >
                      {selectedStaff.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Experience:</span>
                      <span className="ml-2 font-medium">{selectedStaff.experience} years</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Joined:</span>
                      <span className="ml-2 font-medium">{new Date(selectedStaff.joinDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{selectedStaff.phone}</span>
                  </div>
                  {selectedStaff.email && (
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>{selectedStaff.email}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="font-medium">Overall Rating</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-4 h-4 ${i < Math.floor(selectedStaff.rating || 0) ? 'text-yellow-500 fill-current' : 'text-gray-300'}`}
                            />
                          ))}
                        </div>
                        <span className="font-bold">{selectedStaff.rating}/5</span>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Trophy className="w-4 h-4 text-blue-500" />
                        <span className="font-medium">Performance Score</span>
                      </div>
                      <div className="space-y-2">
                        <Progress value={selectedStaff.performanceScore} className="h-2" />
                        <span className="text-sm font-bold">{selectedStaff.performanceScore}%</span>
                      </div>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Completed Shifts:</span>
                      <span className="ml-2 font-medium">{selectedStaff.completedShifts}/{selectedStaff.totalShifts}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Attendance Rate:</span>
                      <span className="ml-2 font-medium">{Math.round(((selectedStaff.completedShifts || 0) / (selectedStaff.totalShifts || 1)) * 100)}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Skills & Certifications */}
              {selectedStaff.skills && selectedStaff.skills.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Skills & Certifications</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Skills</h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedStaff.skills.map((skill, index) => (
                            <Badge key={index} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      {selectedStaff.certifications && selectedStaff.certifications.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2">Certifications</h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedStaff.certifications.map((cert, index) => (
                              <Badge key={index} variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                {cert}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Current Schedule */}
              <Card>
                <CardHeader>
                  <CardTitle>Current Schedule</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-gray-600">Current Shift:</span>
                      <p className="font-medium">{selectedStaff.currentShift}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Next Shift:</span>
                      <p className="font-medium">{selectedStaff.nextShift}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedStaff(null)}>
              Close
            </Button>
            <Button onClick={() => {
              if (selectedStaff) {
                handleEditStaff(selectedStaff)
                setSelectedStaff(null)
              }
            }} className="bg-[#0551F1] hover:bg-[#0551F1]/90">
              <Edit2 className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}