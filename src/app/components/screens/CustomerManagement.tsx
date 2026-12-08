import React, { useState } from 'react'
import { motion } from 'motion/react'
import { Users, Search, Filter, Plus, Star, Phone, Mail, Calendar, MapPin, X, BookOpen, Trophy } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Badge } from '../ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar'
import { Label } from '../ui/label'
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
import { Textarea } from '../ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import { customers } from '../../data/mockData'
import { useTurfigoStore } from '../../context/TurfigoStore'

interface CustomerManagementProps {
  currentUser: {
    role: string
    businessName?: string
  }
  section: string
  onNavigate?: (section: string) => void
  searchQuery?: string
}

export const CustomerManagement: React.FC<CustomerManagementProps> = ({ 
  currentUser, 
  section,
  onNavigate,
  searchQuery = ''
}) => {
  const { customers: storeCustomers, addCustomer } = useTurfigoStore()
  const [filter, setFilter] = useState('all')
  const customerList = storeCustomers
  const [showAddCustomerDialog, setShowAddCustomerDialog] = useState(false)
  const [showCustomerDetailsDialog, setShowCustomerDetailsDialog] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    preferredSport: '',
    status: 'Regular',
    notes: ''
  })
  const [newCustomerErrors, setNewCustomerErrors] = useState<Record<string, string>>({})

  // Mock booking history data
  const mockBookingHistory = [
    {
      id: '1',
      date: '20/08/2024',
      timeSlot: '6:00 AM - 7:00 AM',
      amount: 800,
      status: 'completed'
    },
    {
      id: '2',
      date: '15/08/2024',
      timeSlot: '7:00 PM - 8:00 PM',
      amount: 800,
      status: 'completed'
    },
    {
      id: '3',
      date: '10/08/2024',
      timeSlot: '6:00 PM - 7:00 PM',
      amount: 800,
      status: 'completed'
    },
    {
      id: '4',
      date: '05/08/2024',
      timeSlot: '8:00 AM - 9:00 AM',
      amount: 800,
      status: 'completed'
    }
  ]

  // Mock analytics data
  const mockAnalytics = {
    bookingFrequency: {
      thisMonth: 8,
      lastMonth: 6,
      average: 7.2
    },
    preferredTimeSlots: {
      morning: { label: 'Morning (6-10 AM)', percentage: 60 },
      evening: { label: 'Evening (6-10 PM)', percentage: 40 }
    }
  }

  const filteredCustomers = customerList.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         customer.email.toLowerCase().includes(searchQuery.toLowerCase())
    
    if (filter === 'all') return matchesSearch
    if (filter === 'vip') return matchesSearch && customer.status === 'VIP'
    if (filter === 'premium') return matchesSearch && customer.status === 'Premium'
    if (filter === 'regular') return matchesSearch && customer.status === 'Regular'
    
    return matchesSearch
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'VIP': return 'bg-purple-500 text-white'
      case 'Premium': return 'bg-blue-500 text-white'
      case 'Regular': return 'bg-green-500 text-white'
      default: return 'bg-gray-500 text-white'
    }
  }

  // Validate customer form
  const validateCustomerForm = (customer: any) => {
    const errors: Record<string, string> = {}
    
    if (!customer.name?.trim()) {
      errors.name = 'Customer name is required'
    }
    
    if (!customer.email?.trim()) {
      errors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      errors.email = 'Please enter a valid email address'
    }
    
    if (!customer.phone?.trim()) {
      errors.phone = 'Phone number is required'
    } else if (!/^\+91\s?\d{10}$/.test(customer.phone.trim())) {
      errors.phone = 'Please enter a valid phone number (+91 XXXXXXXXXX)'
    }
    
    if (!customer.preferredSport) {
      errors.preferredSport = 'Preferred sport is required'
    }
    
    if (!customer.status) {
      errors.status = 'Customer status is required'
    }
    
    return errors
  }

  // Handle new customer
  const handleAddCustomer = () => {
    setNewCustomer({
      name: '',
      email: '',
      phone: '',
      preferredSport: '',
      status: 'Regular',
      notes: ''
    })
    setNewCustomerErrors({})
    setShowAddCustomerDialog(true)
  }

  // Handle cancel add customer
  const handleCancelAddCustomer = () => {
    setNewCustomer({
      name: '',
      email: '',
      phone: '',
      preferredSport: '',
      status: 'Regular',
      notes: ''
    })
    setNewCustomerErrors({})
    setShowAddCustomerDialog(false)
  }

  // Handle customer details view
  const handleViewCustomerDetails = (customer: any) => {
    setSelectedCustomer(customer)
    setShowCustomerDetailsDialog(true)
  }

  // Save new customer
  const saveNewCustomer = () => {
    const errors = validateCustomerForm(newCustomer)
    setNewCustomerErrors(errors)
    
    if (Object.keys(errors).length > 0) {
      return // Don't save if there are validation errors
    }

    const customer = {
      name: newCustomer.name.trim(),
      email: newCustomer.email.trim().toLowerCase(),
      phone: newCustomer.phone.trim(),
      avatar: `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face`,
      totalBookings: 0,
      totalSpent: 0,
      lastVisit: new Date().toISOString().split('T')[0],
      memberSince: new Date().toISOString().split('T')[0],
      preferredSport: newCustomer.preferredSport || 'Football',
      loyaltyPoints: 50,
      status: (newCustomer.status as any) || 'Regular',
      averageRating: 5.0,
      notes: newCustomer.notes?.trim() || ''
    }

    const created = addCustomer(customer)
    setCustomerList(prev => [created, ...prev])

    // Success feedback with toast
    toast.success('Customer Added Successfully!', {
      description: `${customer.name} • ${customer.email} • ${customer.status}`,
      duration: 4000,
    })
    
    // Reset form and close dialog
    handleCancelAddCustomer()
  }

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Customer Management</h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-0.5 sm:mt-1">
            Manage your customers and track their activity
          </p>
        </div>
        <Button 
          onClick={handleAddCustomer}
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 w-full sm:w-auto"
        >
          <Plus size={16} />
          Add Customer
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Customers</p>
                <p className="text-2xl font-bold">{customerList.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Star className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">VIP Members</p>
                <p className="text-2xl font-bold">
                  {customerList.filter(c => c.status === 'VIP').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active This Month</p>
                <p className="text-2xl font-bold">
                  {customerList.filter(c => new Date(c.lastVisit) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Star className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Rating</p>
                <p className="text-2xl font-bold">4.7</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-muted-foreground" />
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'vip' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('vip')}
          >
            VIP
          </Button>
          <Button
            variant={filter === 'premium' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('premium')}
          >
            Premium
          </Button>
          <Button
            variant={filter === 'regular' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('regular')}
          >
            Regular
          </Button>
        </div>
      </div>

      {/* Customer List */}
      <div className="grid gap-4">
        {filteredCustomers.map((customer, index) => (
          <motion.div
            key={customer.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent 
                className="p-4 sm:p-6"
                onClick={() => handleViewCustomerDetails(customer)}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={customer.avatar} alt={customer.name} />
                      <AvatarFallback>{customer.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">{customer.name}</h3>
                        <Badge className={getStatusColor(customer.status)}>
                          {customer.status}
                        </Badge>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1 min-w-0 break-all">
                          <Mail size={14} className="shrink-0" />
                          {customer.email}
                        </div>
                        <div className="flex items-center gap-1">
                          <Phone size={14} />
                          {customer.phone}
                        </div>
                        <div className="flex items-center gap-1">
                          <Star size={14} />
                          {customer.averageRating}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between gap-3 border-t border-border pt-3 sm:block sm:border-0 sm:pt-0 sm:text-right">
                    <p className="font-semibold text-lg">₹{customer.totalSpent.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">
                      {customer.totalBookings} bookings
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Last visit: {new Date(customer.lastVisit).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Add Customer Dialog */}
      <Dialog open={showAddCustomerDialog} onOpenChange={setShowAddCustomerDialog}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader className="space-y-3">
            <DialogTitle className="text-2xl font-semibold">Add New Customer</DialogTitle>
            <DialogDescription className="text-gray-600">
              Enter the customer details below. All fields marked with * are required.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Customer Name & Email Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName" className="text-base font-medium">
                  Customer Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="customerName"
                  placeholder="Enter customer name"
                  className={`bg-gray-50 border-gray-300 ${newCustomerErrors.name ? 'border-red-500' : ''}`}
                  value={newCustomer.name}
                  onChange={(e) => {
                    setNewCustomer({
                      ...newCustomer,
                      name: e.target.value
                    })
                    if (newCustomerErrors.name) {
                      setNewCustomerErrors(prev => ({ ...prev, name: '' }))
                    }
                  }}
                />
                {newCustomerErrors.name && (
                  <p className="text-sm text-red-500">{newCustomerErrors.name}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerEmail" className="text-base font-medium">
                  Email Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="customerEmail"
                  type="email"
                  placeholder="customer@email.com"
                  className={`bg-gray-50 border-gray-300 ${newCustomerErrors.email ? 'border-red-500' : ''}`}
                  value={newCustomer.email}
                  onChange={(e) => {
                    setNewCustomer({
                      ...newCustomer,
                      email: e.target.value
                    })
                    if (newCustomerErrors.email) {
                      setNewCustomerErrors(prev => ({ ...prev, email: '' }))
                    }
                  }}
                />
                {newCustomerErrors.email && (
                  <p className="text-sm text-red-500">{newCustomerErrors.email}</p>
                )}
              </div>
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <Label htmlFor="customerPhone" className="text-base font-medium">
                Phone Number <span className="text-red-500">*</span>
              </Label>
              <Input
                id="customerPhone"
                placeholder="+91 XXXXXXXXXX"
                className={`bg-gray-50 border-gray-300 ${newCustomerErrors.phone ? 'border-red-500' : ''}`}
                value={newCustomer.phone}
                onChange={(e) => {
                  setNewCustomer({
                    ...newCustomer,
                    phone: e.target.value
                  })
                  if (newCustomerErrors.phone) {
                    setNewCustomerErrors(prev => ({ ...prev, phone: '' }))
                  }
                }}
              />
              {newCustomerErrors.phone && (
                <p className="text-sm text-red-500">{newCustomerErrors.phone}</p>
              )}
            </div>

            {/* Preferred Sport & Status Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="preferredSport" className="text-base font-medium">
                  Preferred Sport <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={newCustomer.preferredSport}
                  onValueChange={(value) => {
                    setNewCustomer({
                      ...newCustomer,
                      preferredSport: value
                    })
                    if (newCustomerErrors.preferredSport) {
                      setNewCustomerErrors(prev => ({ ...prev, preferredSport: '' }))
                    }
                  }}
                >
                  <SelectTrigger className={`bg-gray-50 border-gray-300 ${newCustomerErrors.preferredSport ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select preferred sport" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Football">⚽ Football</SelectItem>
                    <SelectItem value="Basketball">🏀 Basketball</SelectItem>
                    <SelectItem value="Badminton">🏸 Badminton</SelectItem>
                    <SelectItem value="Tennis">🎾 Tennis</SelectItem>
                    <SelectItem value="Cricket">🏏 Cricket</SelectItem>
                  </SelectContent>
                </Select>
                {newCustomerErrors.preferredSport && (
                  <p className="text-sm text-red-500">{newCustomerErrors.preferredSport}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerStatus" className="text-base font-medium">
                  Customer Status <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={newCustomer.status}
                  onValueChange={(value) => {
                    setNewCustomer({
                      ...newCustomer,
                      status: value
                    })
                    if (newCustomerErrors.status) {
                      setNewCustomerErrors(prev => ({ ...prev, status: '' }))
                    }
                  }}
                >
                  <SelectTrigger className={`bg-gray-50 border-gray-300 ${newCustomerErrors.status ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Regular">🟢 Regular</SelectItem>
                    <SelectItem value="Premium">🔵 Premium</SelectItem>
                    <SelectItem value="VIP">🟣 VIP</SelectItem>
                  </SelectContent>
                </Select>
                {newCustomerErrors.status && (
                  <p className="text-sm text-red-500">{newCustomerErrors.status}</p>
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="customerNotes" className="text-base font-medium">
                Notes (Optional)
              </Label>
              <Textarea
                id="customerNotes"
                placeholder="Add any additional notes..."
                className="bg-gray-50 border-gray-300 resize-none"
                rows={3}
                value={newCustomer.notes}
                onChange={(e) => setNewCustomer({
                  ...newCustomer,
                  notes: e.target.value
                })}
              />
            </div>
          </div>

          <DialogFooter className="flex gap-3 pt-4">
            <Button 
              onClick={saveNewCustomer} 
              className="bg-[#0551F1] hover:bg-[#0551F1]/90 px-6"
            >
              Add Customer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Customer Details Dialog */}
      <Dialog open={showCustomerDetailsDialog} onOpenChange={setShowCustomerDetailsDialog}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-hidden p-0">
          {selectedCustomer && (
            <div className="flex flex-col h-full">
              {/* Header */}
              <DialogHeader className="flex items-center justify-between p-6 border-b flex-row space-y-0">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16 bg-[#0551F1] text-white">
                    <AvatarImage src={selectedCustomer.avatar} alt={selectedCustomer.name} />
                    <AvatarFallback className="bg-[#0551F1] text-white text-xl">
                      {selectedCustomer.name.split(' ').map((n: string) => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <DialogTitle className="text-2xl font-semibold">{selectedCustomer.name}</DialogTitle>
                      <Badge className={getStatusColor(selectedCustomer.status)}>
                        {selectedCustomer.status.toUpperCase()}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{selectedCustomer.averageRating}</span>
                      </div>
                    </div>
                    <DialogDescription className="text-gray-600">
                      View detailed customer information, booking history, and analytics for this customer.
                    </DialogDescription>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowCustomerDetailsDialog(false)}
                  className="h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </DialogHeader>

              {/* Tabs */}
              <Tabs defaultValue="details" className="flex-1 flex flex-col">
                <div className="border-b px-6">
                  <TabsList className="grid w-full grid-cols-3 bg-muted">
                    <TabsTrigger value="details" className="data-[state=active]:bg-card">
                      Details
                    </TabsTrigger>
                    <TabsTrigger value="booking-history" className="data-[state=active]:bg-card">
                      Booking History
                    </TabsTrigger>
                    <TabsTrigger value="analytics" className="data-[state=active]:bg-card">
                      Analytics
                    </TabsTrigger>
                  </TabsList>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {/* Details Tab */}
                  <TabsContent value="details" className="p-6 space-y-6 mt-0">
                    {/* Contact Information Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Card className="bg-gray-50">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                              <Phone className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Phone</p>
                              <p className="font-semibold">{selectedCustomer.phone}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-gray-50">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                              <Mail className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Email</p>
                              <p className="font-semibold">{selectedCustomer.email}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-gray-50">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                              <Trophy className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Preferred Sports</p>
                              <p className="font-semibold">{selectedCustomer.preferredSport || 'Football'}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-gray-50">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                              <Calendar className="w-5 h-5 text-orange-600" />
                            </div>
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Member Since</p>
                              <p className="font-semibold">
                                {new Date(selectedCustomer.memberSince).toLocaleDateString('en-GB', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric'
                                })}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-3 gap-4">
                      <Card className="bg-card border border-border">
                        <CardContent className="p-6 text-center">
                          <div className="text-3xl font-bold text-[#0551F1] mb-2">
                            {selectedCustomer.totalBookings}
                          </div>
                          <p className="text-muted-foreground">Total Bookings</p>
                        </CardContent>
                      </Card>

                      <Card className="bg-card border border-border">
                        <CardContent className="p-6 text-center">
                          <div className="text-3xl font-bold text-green-600 mb-2">
                            ₹{selectedCustomer.totalSpent.toLocaleString()}
                          </div>
                          <p className="text-muted-foreground">Total Spent</p>
                        </CardContent>
                      </Card>

                      <Card className="bg-card border border-border">
                        <CardContent className="p-6 text-center">
                          <div className="text-3xl font-bold text-orange-600 mb-2">
                            ₹{selectedCustomer.totalBookings > 0 
                              ? Math.round(selectedCustomer.totalSpent / selectedCustomer.totalBookings)
                              : 0
                            }
                          </div>
                          <p className="text-muted-foreground">Avg. per Booking</p>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  {/* Booking History Tab */}
                  <TabsContent value="booking-history" className="p-6 mt-0">
                    <div className="space-y-4">
                      <div className="rounded-lg border overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gray-50">
                              <TableHead className="font-semibold text-gray-900">Date</TableHead>
                              <TableHead className="font-semibold text-gray-900">Time Slot</TableHead>
                              <TableHead className="font-semibold text-gray-900">Amount</TableHead>
                              <TableHead className="font-semibold text-gray-900">Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {mockBookingHistory.map((booking) => (
                              <TableRow key={booking.id} className="hover:bg-gray-50">
                                <TableCell className="font-medium">{booking.date}</TableCell>
                                <TableCell>{booking.timeSlot}</TableCell>
                                <TableCell>
                                  <span className="text-green-600 font-semibold">
                                    ₹{booking.amount}
                                  </span>
                                </TableCell>
                                <TableCell>
                                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                                    {booking.status}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </TabsContent>

                  {/* Analytics Tab */}
                  <TabsContent value="analytics" className="p-6 mt-0">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {/* Booking Frequency Card */}
                      <Card className="bg-card border border-border">
                        <CardHeader className="pb-4">
                          <CardTitle className="text-lg font-semibold">Booking Frequency</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">This Month</span>
                            <span className="font-semibold text-lg">{mockAnalytics.bookingFrequency.thisMonth} bookings</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Last Month</span>
                            <span className="font-semibold text-lg">{mockAnalytics.bookingFrequency.lastMonth} bookings</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Average/Month</span>
                            <span className="font-semibold text-lg">{mockAnalytics.bookingFrequency.average} bookings</span>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Preferred Time Slots Card */}
                      <Card className="bg-card border border-border">
                        <CardHeader className="pb-4">
                          <CardTitle className="text-lg font-semibold">Preferred Time Slots</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">{mockAnalytics.preferredTimeSlots.morning.label}</span>
                            <span className="font-semibold text-lg">{mockAnalytics.preferredTimeSlots.morning.percentage}%</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">{mockAnalytics.preferredTimeSlots.evening.label}</span>
                            <span className="font-semibold text-lg">{mockAnalytics.preferredTimeSlots.evening.percentage}%</span>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}