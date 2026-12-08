import React, { useState } from 'react'
import { motion } from 'motion/react'
import { Settings, Building2, Clock, DollarSign, Save, User, Shield, CreditCard, MapPin, Phone, Mail, Key, Lock, Activity, Eye, Bell, Trash2, Wifi, Car, Coffee, Utensils, Zap, Camera, Music, Wind, Plus, CheckCircle, Download, Edit, Webhook, Copy, Check, Terminal, Code2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Textarea } from '../ui/textarea'
import { Switch } from '../ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Badge } from '../ui/badge'
import { Separator } from '../ui/separator'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog'
import { Checkbox } from '../ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { toast } from 'sonner'
import { businessSettings } from '../../data/mockData'
import { useTurfigoStore } from '../../context/TurfigoStore'
import { AddGroundDialog } from '../common/AddGroundDialog'

interface BusinessSettingsProps {
  currentUser: {
    role: string
    name?: string
    businessName?: string
  }
  section: string
  onNavigate?: (section: string) => void
  searchQuery?: string
}

export const BusinessSettings: React.FC<BusinessSettingsProps> = ({ 
  currentUser, 
  section,
  onNavigate 
}) => {
  const { 
    venue, 
    updateVenue, 
    locations, 
    activeLocationId,
    setActiveLocationId,
    apiKeys, 
    generateApiKey, 
    revokeApiKey, 
    webhooks, 
    saveWebhook, 
    deleteWebhook, 
    testWebhook 
  } = useTurfigoStore()

  const [showAddGroundDialog, setShowAddGroundDialog] = useState(false)

  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null)
  const [showNewKeyDialog, setShowNewKeyDialog] = useState(false)
  const [newKeyName, setNewKeyName] = useState('')
  const [testingWebhookId, setTestingWebhookId] = useState<string | null>(null)
  const [webhookUrlInput, setWebhookUrlInput] = useState(webhooks[0]?.url || 'https://api.yourturf.com/webhook')
  const [selectedWebhookEvents, setSelectedWebhookEvents] = useState<string[]>(webhooks[0]?.events || ['booking.created', 'payment.received'])

  const handleCopyKey = (id: string, keyText: string) => {
    navigator.clipboard.writeText(keyText)
    setCopiedKeyId(id)
    toast.success('API Key copied to clipboard')
    setTimeout(() => setCopiedKeyId(null), 2000)
  }

  const handleCreateApiKey = () => {
    if (!newKeyName.trim()) {
      toast.error('Please enter a key name')
      return
    }
    const created = generateApiKey(newKeyName.trim())
    toast.success('Live API Key Generated!', {
      description: `Key for ${created.name} is ready for production integrations.`
    })
    setNewKeyName('')
    setShowNewKeyDialog(false)
  }

  const handleTestWebhook = async (id: string) => {
    setTestingWebhookId(id)
    try {
      const result = await testWebhook(id)
      if (result.success) {
        toast.success(`Webhook Test Succeeded (HTTP ${result.statusCode})`, {
          description: result.message
        })
      } else {
        toast.error('Webhook test failed', { description: result.message })
      }
    } finally {
      setTestingWebhookId(null)
    }
  }

  const handleSaveWebhookEndpoint = () => {
    if (!webhookUrlInput.trim().startsWith('http')) {
      toast.error('Please enter a valid https:// webhook endpoint URL')
      return
    }
    saveWebhook({
      id: webhooks[0]?.id || 'wh-1',
      url: webhookUrlInput.trim(),
      events: selectedWebhookEvents,
      isActive: true
    })
    toast.success('Webhook configuration saved!', {
      description: `Subscribed to ${selectedWebhookEvents.length} events.`
    })
  }
  const [settings, setSettings] = useState(() => ({
    ...businessSettings,
    basicInfo: {
      ...businessSettings.basicInfo,
      // The demo profile ships with a placeholder owner; show the signed-in owner instead
      ownerName: venue.ownerName && venue.ownerName !== 'Rajesh Patel' ? venue.ownerName : (currentUser?.name || venue.ownerName),
      gstNumber: venue.gstNumber || businessSettings.basicInfo.gstNumber,
      panNumber: venue.panNumber || businessSettings.basicInfo.panNumber,
      businessName: venue.name || 'Turfigo Arena Anna Nagar',
      address: venue.address || 'Plot 42, 2nd Avenue, Anna Nagar East, Chennai 600102',
      phone: venue.phone || '+91 98401 22334',
      email: venue.email || 'chennai@turfigo.com'
    }
  }))
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [twoFactorSettings, setTwoFactorSettings] = useState({
    sms: false,
    email: false,
    authenticator: false
  })
  const [billingPlan, setBillingPlan] = useState({
    name: 'Professional Plan',
    price: 2999,
    currency: '₹',
    interval: 'month',
    nextBilling: 'January 15, 2024',
    features: ['Up to 10 turfs', 'Advanced analytics', 'Priority support']
  })
  const [amenities, setAmenities] = useState([
    { id: 1, name: 'Free WiFi', icon: Wifi, enabled: true },
    { id: 2, name: 'Parking', icon: Car, enabled: true },
    { id: 3, name: 'Cafeteria', icon: Coffee, enabled: false },
    { id: 4, name: 'Restaurant', icon: Utensils, enabled: true },
    { id: 5, name: 'Floodlights', icon: Zap, enabled: true },
    { id: 6, name: 'CCTV', icon: Camera, enabled: true },
    { id: 7, name: 'Sound System', icon: Music, enabled: false },
    { id: 8, name: 'Air Conditioning', icon: Wind, enabled: false }
  ])
  const [showAddAmenityDialog, setShowAddAmenityDialog] = useState(false)
  const [newAmenityName, setNewAmenityName] = useState('')
  const [showAddSportDialog, setShowAddSportDialog] = useState(false)
  const [newSportName, setNewSportName] = useState('')
  const [newSportPeakPrice, setNewSportPeakPrice] = useState(0)
  const [newSportOffPeakPrice, setNewSportOffPeakPrice] = useState(0)
  const [showAddCourtDialog, setShowAddCourtDialog] = useState(false)
  const [newCourtName, setNewCourtName] = useState('')
  const [newCourtSport, setNewCourtSport] = useState('')
  const [newCourtCapacity, setNewCourtCapacity] = useState(0)
  const [showEditCourtDialog, setShowEditCourtDialog] = useState(false)
  const [editingCourt, setEditingCourt] = useState<any>(null)
  const [editCourtName, setEditCourtName] = useState('')
  const [editCourtSport, setEditCourtSport] = useState('')
  const [editCourtCapacity, setEditCourtCapacity] = useState(0)
  const [showAddPaymentDialog, setShowAddPaymentDialog] = useState(false)
  const [showEditPaymentDialog, setShowEditPaymentDialog] = useState(false)
  const [editingPayment, setEditingPayment] = useState<any>(null)
  const [newCardNumber, setNewCardNumber] = useState('')
  const [newCardExpiry, setNewCardExpiry] = useState('')
  const [newCardCVC, setNewCardCVC] = useState('')
  const [newCardName, setNewCardName] = useState('')
  const [showTerminateDialog, setShowTerminateDialog] = useState(false)
  const [sessionToTerminate, setSessionToTerminate] = useState<{ index: number; session: any } | null>(null)
  const [loginSessions, setLoginSessions] = useState([
    { device: 'Chrome on Windows', location: 'Mumbai, India', time: '2 hours ago', current: true },
    { device: 'Safari on iPhone', location: 'Mumbai, India', time: '1 day ago', current: false },
    { device: 'Firefox on Mac', location: 'Delhi, India', time: '3 days ago', current: false }
  ])

  const [paymentMethods, setPaymentMethods] = useState([
    { id: '1', type: 'Visa', last4: '4242', expires: '12/25', default: true, holderName: 'John Doe' },
    { id: '2', type: 'Mastercard', last4: '8888', expires: '08/26', default: false, holderName: 'John Doe' }
  ])
  const [invoices] = useState([
    { id: 'INV-001', date: 'Dec 15, 2023', amount: '₹2,999', status: 'Paid', plan: 'Professional Plan' },
    { id: 'INV-002', date: 'Nov 15, 2023', amount: '₹2,999', status: 'Paid', plan: 'Professional Plan' },
    { id: 'INV-003', date: 'Oct 15, 2023', amount: '₹2,999', status: 'Paid', plan: 'Professional Plan' }
  ])

  const handleSave = () => {
    updateVenue({
      name: settings.basicInfo.businessName,
      address: settings.basicInfo.address,
      phone: settings.basicInfo.phone,
      email: settings.basicInfo.email,
      ownerName: settings.basicInfo.ownerName,
      gstNumber: settings.basicInfo.gstNumber,
      panNumber: settings.basicInfo.panNumber
    })
    toast.success('Turfigo venue settings saved successfully!')
  }

  const handlePasswordUpdate = () => {
    if (!currentPassword) {
      toast.error('Please enter your current password')
      return
    }
    if (!newPassword) {
      toast.error('Please enter a new password')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long')
      return
    }
    
    // Simulate password update
    setTimeout(() => {
      toast.success('Password updated successfully!')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    }, 1000)
  }

  const handleTwoFactorToggle = (type: 'sms' | 'email' | 'authenticator') => {
    setTwoFactorSettings(prev => ({
      ...prev,
      [type]: !prev[type]
    }))
    toast.success(`${type.toUpperCase()} authentication ${twoFactorSettings[type] ? 'disabled' : 'enabled'}`)
  }

  const handleSetupAuthenticator = () => {
    toast.info('Redirecting to authenticator setup...')
    // Add authenticator setup logic here
  }

  const handleTerminateSession = (sessionIndex: number) => {
    const session = loginSessions[sessionIndex]
    setSessionToTerminate({ index: sessionIndex, session })
    setShowTerminateDialog(true)
  }

  const confirmTerminateSession = () => {
    if (sessionToTerminate) {
      // Remove the session from the list
      setLoginSessions(prev => prev.filter((_, index) => index !== sessionToTerminate.index))
      
      toast.success(`Session on ${sessionToTerminate.session.device} terminated successfully`)
      
      setShowTerminateDialog(false)
      setSessionToTerminate(null)
    }
  }

  const cancelTerminateSession = () => {
    setShowTerminateDialog(false)
    setSessionToTerminate(null)
  }

  const handleManagePlan = () => {
    // Navigate to Billing & Subscription page
    if (onNavigate) {
      onNavigate('billing')
      toast.info('Redirecting to Billing & Subscription page...')
    }
  }

  const handleAddPaymentMethod = () => {
    setShowAddPaymentDialog(true)
  }

  const handleAddPayment = () => {
    if (!newCardNumber.trim() || newCardNumber.length < 16) {
      toast.error('Please enter a valid card number')
      return
    }
    if (!newCardExpiry.trim() || !/^\d{2}\/\d{2}$/.test(newCardExpiry)) {
      toast.error('Please enter a valid expiry date (MM/YY)')
      return
    }
    if (!newCardCVC.trim() || newCardCVC.length < 3) {
      toast.error('Please enter a valid CVC')
      return
    }
    if (!newCardName.trim()) {
      toast.error('Please enter cardholder name')
      return
    }

    const cardType = newCardNumber.startsWith('4') ? 'Visa' : 
                    newCardNumber.startsWith('5') ? 'Mastercard' : 
                    newCardNumber.startsWith('3') ? 'Amex' : 'Card'
    
    const newPayment = {
      id: Date.now().toString(),
      type: cardType,
      last4: newCardNumber.slice(-4),
      expires: newCardExpiry,
      default: paymentMethods.length === 0,
      holderName: newCardName
    }

    setPaymentMethods(prev => [...prev, newPayment])
    setNewCardNumber('')
    setNewCardExpiry('')
    setNewCardCVC('')
    setNewCardName('')
    setShowAddPaymentDialog(false)
    toast.success('Payment method added successfully!')
  }

  const handleEditPayment = (paymentId: string) => {
    const payment = paymentMethods.find(p => p.id === paymentId)
    if (payment) {
      setEditingPayment(payment)
      setNewCardExpiry(payment.expires)
      setNewCardName(payment.holderName)
      setShowEditPaymentDialog(true)
    }
  }

  const handleUpdatePayment = () => {
    if (!newCardExpiry.trim() || !/^\d{2}\/\d{2}$/.test(newCardExpiry)) {
      toast.error('Please enter a valid expiry date (MM/YY)')
      return
    }
    if (!newCardName.trim()) {
      toast.error('Please enter cardholder name')
      return
    }

    setPaymentMethods(prev => prev.map(payment => 
      payment.id === editingPayment.id
        ? { ...payment, expires: newCardExpiry, holderName: newCardName }
        : payment
    ))

    setNewCardExpiry('')
    setNewCardName('')
    setEditingPayment(null)
    setShowEditPaymentDialog(false)
    toast.success('Payment method updated successfully!')
  }

  const handleRemovePayment = (paymentId: string) => {
    setPaymentMethods(prev => prev.filter(p => p.id !== paymentId))
    toast.success('Payment method removed successfully!')
  }

  const handleSetDefaultPayment = (paymentId: string) => {
    setPaymentMethods(prev => prev.map(payment => ({
      ...payment,
      default: payment.id === paymentId
    })))
    toast.success('Default payment method updated!')
  }

  const handleDownloadInvoice = (invoiceId: string) => {
    // Simulate PDF download
    const invoice = invoices.find(inv => inv.id === invoiceId)
    if (invoice) {
      // Create a blob with sample PDF content
      const pdfContent = `Invoice ${invoice.id}\nDate: ${invoice.date}\nAmount: ${invoice.amount}\nPlan: ${invoice.plan}\nStatus: ${invoice.status}`
      const blob = new Blob([pdfContent], { type: 'text/plain' })
      const url = window.URL.createObjectURL(blob)
      
      // Create temporary download link
      const link = document.createElement('a')
      link.href = url
      link.download = `invoice-${invoice.id}.txt`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
      toast.success(`Invoice ${invoice.id} downloaded successfully!`)
    } else {
      toast.error('Invoice not found')
    }
  }

  const handleEditFacility = (facilityId: string) => {
    const facility = settings.facilities.find(f => f.id === facilityId)
    if (facility) {
      setEditingCourt(facility)
      setEditCourtName(facility.name)
      setEditCourtSport(facility.sport)
      setEditCourtCapacity(facility.capacity)
      setShowEditCourtDialog(true)
    }
  }

  const handleUpdateCourt = () => {
    if (!editCourtName.trim()) {
      toast.error('Please enter a court name')
      return
    }
    if (!editCourtSport.trim()) {
      toast.error('Please select a sport')
      return
    }
    if (editCourtCapacity <= 0) {
      toast.error('Please enter a valid capacity')
      return
    }
    
    setSettings(prev => ({
      ...prev,
      facilities: prev.facilities.map(facility => 
        facility.id === editingCourt.id
          ? {
              ...facility,
              name: editCourtName,
              sport: editCourtSport,
              capacity: editCourtCapacity
            }
          : facility
      )
    }))
    
    setEditCourtName('')
    setEditCourtSport('')
    setEditCourtCapacity(0)
    setEditingCourt(null)
    setShowEditCourtDialog(false)
    toast.success('Court updated successfully!')
  }

  const handleCancelEdit = () => {
    setEditCourtName('')
    setEditCourtSport('')
    setEditCourtCapacity(0)
    setEditingCourt(null)
    setShowEditCourtDialog(false)
  }

  const handleToggleAmenity = (amenityId: number) => {
    setAmenities(prev => prev.map(amenity => 
      amenity.id === amenityId 
        ? { ...amenity, enabled: !amenity.enabled }
        : amenity
    ))
    const amenity = amenities.find(a => a.id === amenityId)
    toast.success(`${amenity?.name} ${amenity?.enabled ? 'disabled' : 'enabled'}`)
  }

  const handleAddAmenity = () => {
    if (!newAmenityName.trim()) {
      toast.error('Please enter an amenity name')
      return
    }
    
    const newAmenity = {
      id: amenities.length + 1,
      name: newAmenityName,
      icon: Plus,
      enabled: true
    }
    
    setAmenities(prev => [...prev, newAmenity])
    setNewAmenityName('')
    setShowAddAmenityDialog(false)
    toast.success('Amenity added successfully!')
  }

  const handleAddSport = () => {
    if (!newSportName.trim()) {
      toast.error('Please enter a sport name')
      return
    }
    if (newSportPeakPrice <= 0) {
      toast.error('Please enter a valid peak price')
      return
    }
    if (newSportOffPeakPrice <= 0) {
      toast.error('Please enter a valid off-peak price')
      return
    }
    
    const sportKey = newSportName.toLowerCase().replace(/\s+/g, '')
    
    // Check if sport already exists
    if (settings.pricing[sportKey as keyof typeof settings.pricing]) {
      toast.error('This sport already exists')
      return
    }
    
    setSettings(prev => ({
      ...prev,
      pricing: {
        ...prev.pricing,
        [sportKey]: {
          peak: newSportPeakPrice,
          offPeak: newSportOffPeakPrice
        }
      }
    }))
    
    setNewSportName('')
    setNewSportPeakPrice(0)
    setNewSportOffPeakPrice(0)
    setShowAddSportDialog(false)
    toast.success('Sport added successfully!')
  }

  const handleRemoveSport = (sportKey: string) => {
    setSettings(prev => {
      const newPricing = { ...prev.pricing }
      delete newPricing[sportKey as keyof typeof newPricing]
      return {
        ...prev,
        pricing: newPricing
      }
    })
    toast.success('Sport removed successfully!')
  }

  const handleAddCourt = () => {
    if (!newCourtName.trim()) {
      toast.error('Please enter a court name')
      return
    }
    if (!newCourtSport.trim()) {
      toast.error('Please select a sport')
      return
    }
    if (newCourtCapacity <= 0) {
      toast.error('Please enter a valid capacity')
      return
    }
    
    const newCourt = {
      id: `court-${Date.now()}`,
      name: newCourtName,
      sport: newCourtSport,
      capacity: newCourtCapacity,
      status: 'Active'
    }
    
    setSettings(prev => ({
      ...prev,
      facilities: [...prev.facilities, newCourt]
    }))
    
    setNewCourtName('')
    setNewCourtSport('')
    setNewCourtCapacity(0)
    setShowAddCourtDialog(false)
    toast.success('Court added successfully!')
  }

  const handleRemoveCourt = (courtId: string) => {
    setSettings(prev => ({
      ...prev,
      facilities: prev.facilities.filter(facility => facility.id !== courtId)
    }))
    toast.success('Court removed successfully!')
  }

  const handleToggleCourtStatus = (courtId: string) => {
    setSettings(prev => ({
      ...prev,
      facilities: prev.facilities.map(facility => 
        facility.id === courtId 
          ? { ...facility, status: facility.status === 'Active' ? 'Inactive' : 'Active' }
          : facility
      )
    }))
    const court = settings.facilities.find(f => f.id === courtId)
    toast.success(`${court?.name} ${court?.status === 'Active' ? 'deactivated' : 'activated'}`)
  }

  const updateBasicInfo = (field: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      basicInfo: { ...prev.basicInfo, [field]: value }
    }))
  }

  const updateOperatingHours = (day: string, field: string, value: string | boolean) => {
    setSettings(prev => ({
      ...prev,
      operationalHours: {
        ...prev.operationalHours,
        [day]: { ...prev.operationalHours[day as keyof typeof prev.operationalHours], [field]: value }
      }
    }))
  }

  const updatePricing = (sport: string, type: string, value: number) => {
    setSettings(prev => ({
      ...prev,
      pricing: {
        ...prev.pricing,
        [sport]: { ...prev.pricing[sport as keyof typeof prev.pricing], [type]: value }
      }
    }))
  }

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Business Settings</h1>
          <p className="text-muted-foreground mt-1">Configure your business information and preferences</p>
        </div>
        <Button onClick={handleSave} className="gap-2">
          <Save size={16} />
          Save Changes
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto p-1 gap-1">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User size={16} />
            Profile
          </TabsTrigger>
          <TabsTrigger value="turf-info" className="flex items-center gap-2">
            <Building2 size={16} />
            Turf Info
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield size={16} />
            Security
          </TabsTrigger>
          <TabsTrigger value="billing" className="flex items-center gap-2">
            <CreditCard size={16} />
            Billing
          </TabsTrigger>
          <TabsTrigger value="api" className="flex items-center gap-2">
            <Code2 size={16} />
            API & Webhooks
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User size={20} />
                  Business Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business Name</Label>
                    <Input
                      id="businessName"
                      value={settings.basicInfo.businessName}
                      onChange={(e) => updateBasicInfo('businessName', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ownerName">Owner Name</Label>
                    <Input
                      id="ownerName"
                      value={settings.basicInfo.ownerName}
                      onChange={(e) => updateBasicInfo('ownerName', e.target.value)}
                    />
                  </div>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center gap-2">
                      <Mail size={14} />
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={settings.basicInfo.email}
                      onChange={(e) => updateBasicInfo('email', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="flex items-center gap-2">
                      <Phone size={14} />
                      Phone
                    </Label>
                    <Input
                      id="phone"
                      value={settings.basicInfo.phone}
                      onChange={(e) => updateBasicInfo('phone', e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="address" className="flex items-center gap-2">
                    <MapPin size={14} />
                    Address
                  </Label>
                  <Textarea
                    id="address"
                    value={settings.basicInfo.address}
                    onChange={(e) => updateBasicInfo('address', e.target.value)}
                  />
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="gst">GST Number</Label>
                    <Input
                      id="gst"
                      value={settings.basicInfo.gstNumber}
                      onChange={(e) => updateBasicInfo('gstNumber', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pan">PAN Number</Label>
                    <Input
                      id="pan"
                      value={settings.basicInfo.panNumber}
                      onChange={(e) => updateBasicInfo('panNumber', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Turf Info Tab */}
        <TabsContent value="turf-info" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Ground Locations & Multi-Venue Management */}
            <Card className="border border-border/80 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg font-bold">
                      <Building2 size={20} className="text-primary" />
                      Turf Ground Locations ({(locations || []).length})
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Manage registered turf venues, courts, and branch-specific configurations.
                    </p>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={() => {
                      if (onNavigate) {
                        onNavigate('add-ground')
                      } else {
                        setShowAddGroundDialog(true)
                      }
                    }}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-1.5 shadow-xs"
                  >
                    <Plus size={15} />
                    <span>Add New Ground</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {(locations || []).map(loc => {
                    const isActive = activeLocationId === loc.id
                    return (
                      <div 
                        key={loc.id} 
                        className={`p-4 rounded-xl border transition-all ${
                          isActive 
                            ? 'border-primary/50 bg-primary/5 shadow-xs' 
                            : 'border-border/70 bg-card hover:border-border'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-sm text-foreground">{loc.name}</h4>
                              {isActive ? (
                                <Badge className="text-[10px] h-4.5 px-2 bg-primary/20 text-primary border-0 font-bold">
                                  Current Active Ground
                                </Badge>
                              ) : null}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                              <MapPin size={13} className="text-muted-foreground/70" />
                              <span>{loc.area}, {loc.city}</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-3 text-muted-foreground">
                            <span><strong className="text-foreground">{(loc.courts || []).length}</strong> Courts</span>
                            <span>•</span>
                            <span>{loc.openTime} – {loc.closeTime}</span>
                          </div>

                          {!isActive && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => {
                                setActiveLocationId(loc.id)
                                toast.success(`Switched active ground to ${loc.name}`)
                              }}
                              className="h-7 text-xs font-medium"
                            >
                              Switch to this Ground
                            </Button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Operating Hours */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock size={20} />
                  Operating Hours
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {days.map((day) => {
                    const daySettings = settings.operationalHours[day as keyof typeof settings.operationalHours]
                    return (
                      <div key={day} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <Switch
                            checked={daySettings.isOpen}
                            onCheckedChange={(checked) => updateOperatingHours(day, 'isOpen', checked)}
                          />
                          <span className="font-medium capitalize">{day}</span>
                        </div>
                        {daySettings.isOpen && (
                          <div className="flex items-center gap-2">
                            <Input
                              type="time"
                              value={daySettings.open}
                              onChange={(e) => updateOperatingHours(day, 'open', e.target.value)}
                              className="w-32"
                            />
                            <span>to</span>
                            <Input
                              type="time"
                              value={daySettings.close}
                              onChange={(e) => updateOperatingHours(day, 'close', e.target.value)}
                              className="w-32"
                            />
                          </div>
                        )}
                        {!daySettings.isOpen && (
                          <span className="text-muted-foreground">Closed</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign size={20} />
                    Pricing Configuration
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setShowAddSportDialog(true)}>
                    <Plus size={14} className="mr-1" />
                    Add Sports
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {Object.entries(settings.pricing).map(([sport, pricing]) => (
                    <div key={sport} className="flex items-center justify-between p-4 border rounded-lg">
                      <span className="font-medium capitalize">{sport}</span>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`${sport}-peak`} className="text-sm">Peak:</Label>
                          <Input
                            id={`${sport}-peak`}
                            type="number"
                            value={pricing.peak}
                            onChange={(e) => updatePricing(sport, 'peak', parseInt(e.target.value))}
                            className="w-24"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`${sport}-off`} className="text-sm">Off-Peak:</Label>
                          <Input
                            id={`${sport}-off`}
                            type="number"
                            value={pricing.offPeak}
                            onChange={(e) => updatePricing(sport, 'offPeak', parseInt(e.target.value))}
                            className="w-24"
                          />
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleRemoveSport(sport)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Amenities */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Coffee size={20} />
                    Amenities
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setShowAddAmenityDialog(true)}>
                    <Plus size={14} className="mr-1" />
                    Add Amenity
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {amenities.map((amenity) => {
                    const IconComponent = amenity.icon
                    return (
                      <div key={amenity.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            amenity.enabled ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                          }`}>
                            <IconComponent size={20} />
                          </div>
                          <span className="font-medium">{amenity.name}</span>
                        </div>
                        <Switch
                          checked={amenity.enabled}
                          onCheckedChange={() => handleToggleAmenity(amenity.id)}
                        />
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Facilities */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 size={20} />
                    Facilities Management
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setShowAddCourtDialog(true)}>
                    <Plus size={14} className="mr-1" />
                    Add Court
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {settings.facilities.map((facility) => (
                    <div key={facility.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{facility.name}</h4>
                        <p className="text-sm text-muted-foreground">{facility.sport} • Capacity: {facility.capacity}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={facility.status === 'Active' ? 'default' : 'secondary'}>
                          {facility.status}
                        </Badge>
                        <Button variant="outline" size="sm" onClick={() => handleEditFacility(facility.id)}>
                          <Edit size={14} />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleToggleCourtStatus(facility.id)}
                        >
                          {facility.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleRemoveCourt(facility.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Password Change */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock size={20} />
                  Change Password
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                <Button onClick={handlePasswordUpdate} className="gap-2">
                  <Key size={16} />
                  Update Password
                </Button>
              </CardContent>
            </Card>

            {/* Two-Factor Authentication */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield size={20} />
                  Two-Factor Authentication
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">SMS Authentication</p>
                    <p className="text-sm text-muted-foreground">Get codes via SMS</p>
                  </div>
                  <Switch
                    checked={twoFactorSettings.sms}
                    onCheckedChange={() => handleTwoFactorToggle('sms')}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Email Authentication</p>
                    <p className="text-sm text-muted-foreground">Get codes via email</p>
                  </div>
                  <Switch
                    checked={twoFactorSettings.email}
                    onCheckedChange={() => handleTwoFactorToggle('email')}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Authenticator App</p>
                    <p className="text-sm text-muted-foreground">Use apps like Google Authenticator</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={twoFactorSettings.authenticator}
                      onCheckedChange={() => handleTwoFactorToggle('authenticator')}
                    />
                    {!twoFactorSettings.authenticator && (
                      <Button variant="outline" size="sm" onClick={handleSetupAuthenticator}>
                        Setup
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Login Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity size={20} />
                  Login Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {loginSessions.map((session, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <div>
                          <p className="font-medium">{session.device}</p>
                          <p className="text-sm text-muted-foreground">
                            {session.location} • {session.time}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {session.current && (
                          <Badge variant="outline">Current</Badge>
                        )}
                        {!session.current && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleTerminateSession(index)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Billing Tab */}
        <TabsContent value="billing" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Current Plan */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard size={20} />
                  Current Plan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold">{billingPlan.name}</h3>
                    <p className="text-muted-foreground">
                      {billingPlan.currency}{billingPlan.price.toLocaleString()}/{billingPlan.interval}
                    </p>
                  </div>
                  <Button onClick={handleManagePlan}>
                    Manage Plan
                  </Button>
                </div>
                
                <Separator />
                
                <div>
                  <p className="font-medium mb-2">Features included:</p>
                  <ul className="space-y-1">
                    {billingPlan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <CheckCircle size={14} className="text-green-500" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm">
                    <span className="font-medium">Next billing date:</span> {billingPlan.nextBilling}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Payment Methods */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard size={20} />
                    Payment Methods
                  </div>
                  <Button variant="outline" size="sm" onClick={handleAddPaymentMethod}>
                    <Plus size={14} className="mr-1" />
                    Add Method
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {paymentMethods.map((method) => (
                    <div key={method.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-6 bg-primary rounded flex items-center justify-center">
                          <span className="text-xs text-primary-foreground font-medium">{method.type}</span>
                        </div>
                        <div>
                          <p className="font-medium">•••• •••• •••• {method.last4}</p>
                          <p className="text-sm text-muted-foreground">
                            Expires {method.expires} • {method.holderName}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {method.default && (
                          <Badge variant="outline">Default</Badge>
                        )}
                        <Button variant="outline" size="sm" onClick={() => handleEditPayment(method.id)}>
                          <Edit size={14} />
                        </Button>
                        {!method.default && (
                          <Button variant="outline" size="sm" onClick={() => handleSetDefaultPayment(method.id)}>
                            Set Default
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleRemovePayment(method.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Billing History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity size={20} />
                    Billing History
                  </div>
                  <Button variant="outline" size="sm" onClick={() => {
                    if (onNavigate) {
                      onNavigate('billing')
                      toast.info('Redirecting to complete billing history...')
                    }
                  }}>
                    <Eye size={14} className="mr-1" />
                    View All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { id: 'inv-001', date: 'Dec 15, 2023', amount: `${billingPlan.currency}${billingPlan.price.toLocaleString()}`, plan: billingPlan.name, status: 'Paid' },
                    { id: 'inv-002', date: 'Nov 15, 2023', amount: `${billingPlan.currency}${billingPlan.price.toLocaleString()}`, plan: billingPlan.name, status: 'Paid' },
                    { id: 'inv-003', date: 'Oct 15, 2023', amount: `${billingPlan.currency}${billingPlan.price.toLocaleString()}`, plan: billingPlan.name, status: 'Paid' }
                  ].map((invoice, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{invoice.plan}</p>
                        <p className="text-sm text-muted-foreground">{invoice.date}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-green-600 border-green-200">
                          {invoice.status}
                        </Badge>
                        <p className="font-medium">{invoice.amount}</p>
                        <Button variant="outline" size="sm" onClick={() => handleDownloadInvoice(invoice.id)}>
                          <Download size={14} className="mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* API & Webhooks Tab (Scale Plan) */}
        <TabsContent value="api" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Header Card */}
            <Card className="border-border/70 bg-gradient-to-r from-card to-muted/20">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-xl font-bold">Developer API & Webhook Integrations</CardTitle>
                      <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">Scale Plan</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Integrate Turfigo real-time bookings, court availability, and payment webhooks with your custom mobile apps, WhatsApp chatbots, and accounting software.
                    </p>
                  </div>
                  <Button 
                    onClick={() => setShowNewKeyDialog(true)}
                    className="bg-primary hover:bg-primary/90 gap-2 flex-shrink-0"
                  >
                    <Plus size={16} />
                    Generate API Key
                  </Button>
                </div>
              </CardHeader>
            </Card>

            {/* API Keys Table */}
            <Card className="border-border/70">
              <CardHeader>
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Key size={18} className="text-primary" />
                  Active API Keys
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Use these secret bearer keys in the <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">Authorization: Bearer tf_live_...</code> header.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {apiKeys.map((apiKey) => (
                    <div 
                      key={apiKey.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-border/60 bg-muted/30 gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-foreground">{apiKey.name}</span>
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-600 border-emerald-200 text-xs py-0">
                            {apiKey.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-mono bg-background border border-border/80 px-2.5 py-1 rounded-md text-muted-foreground select-all">
                            {apiKey.key.slice(0, 10)}••••••••••••••••••••{apiKey.key.slice(-4)}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => handleCopyKey(apiKey.id, apiKey.key)}
                            title="Copy full API Key"
                          >
                            {copiedKeyId === apiKey.id ? (
                              <Check size={14} className="text-emerald-600" />
                            ) : (
                              <Copy size={14} className="text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Created {apiKey.createdAt} • Last used: {apiKey.lastUsed}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-destructive/10 text-xs h-8"
                          onClick={() => {
                            revokeApiKey(apiKey.id)
                            toast.success(`Revoked API Key "${apiKey.name}"`)
                          }}
                        >
                          <Trash2 size={13} className="mr-1" />
                          Revoke Key
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Webhook Configuration Card */}
            <Card className="border-border/70">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <Webhook size={18} className="text-primary" />
                      Webhook Subscriptions
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Receive instant HTTP POST payloads whenever a slot is booked, confirmed, or cancelled.
                    </p>
                  </div>
                  <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200 text-xs">
                    HTTPS Webhook
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="webhook-url" className="text-xs font-semibold">Endpoint URL</Label>
                  <Input
                    id="webhook-url"
                    value={webhookUrlInput}
                    onChange={(e) => setWebhookUrlInput(e.target.value)}
                    placeholder="https://api.yourturf.com/webhook"
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    Must be an HTTPS endpoint capable of returning a 200 OK within 5 seconds.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Subscribed Event Types</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {[
                      { id: 'booking.created', label: 'booking.created', desc: 'Triggered when a player books online or counter' },
                      { id: 'payment.received', label: 'payment.received', desc: 'Triggered on token advance or counter cash/UPI settlement' },
                      { id: 'booking.updated', label: 'booking.updated', desc: 'Triggered when slot time, court, or price is edited' },
                      { id: 'booking.cancelled', label: 'booking.cancelled', desc: 'Triggered when a slot is released or cancelled' }
                    ].map((evt) => {
                      const isChecked = selectedWebhookEvents.includes(evt.id)
                      return (
                        <div 
                          key={evt.id}
                          onClick={() => {
                            if (isChecked) {
                              setSelectedWebhookEvents(prev => prev.filter(e => e !== evt.id))
                            } else {
                              setSelectedWebhookEvents(prev => [...prev, evt.id])
                            }
                          }}
                          className={`p-3 rounded-xl border cursor-pointer transition-all ${
                            isChecked 
                              ? 'border-primary bg-primary/5' 
                              : 'border-border/60 hover:bg-muted/30'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Checkbox 
                              checked={isChecked}
                              onCheckedChange={() => {}}
                            />
                            <span className="font-mono text-xs font-semibold text-foreground">{evt.label}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 ml-6">{evt.desc}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="bg-muted/40 p-4 rounded-xl border border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-foreground">Webhook Signing Secret</p>
                    <code className="text-xs font-mono text-muted-foreground select-all">
                      {webhooks[0]?.secret || 'whsec_turfigo_prod_live_992837'}
                    </code>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs font-medium flex-shrink-0"
                    disabled={testingWebhookId !== null}
                    onClick={() => handleTestWebhook(webhooks[0]?.id || 'wh-1')}
                  >
                    <Terminal size={13} className="mr-1.5" />
                    {testingWebhookId ? 'Sending Ping...' : 'Test Webhook Payload'}
                  </Button>
                </div>

                <div className="flex justify-end pt-2">
                  <Button 
                    onClick={handleSaveWebhookEndpoint}
                    className="bg-primary hover:bg-primary/90 gap-1.5"
                  >
                    <Save size={16} />
                    Save Webhook Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>

      {/* Generate API Key Dialog */}
      <Dialog open={showNewKeyDialog} onOpenChange={setShowNewKeyDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key size={18} className="text-primary" />
              Generate Production API Key
            </DialogTitle>
            <DialogDescription>
              Create a new authenticated API secret key for custom backend or mobile integrations.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="key-name" className="text-xs font-semibold">Key Identifier / Name</Label>
              <Input
                id="key-name"
                placeholder="e.g. Mobile App Backend, WhatsApp Bot"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
              />
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300">
              Keep this key private and secure. Do not expose it in client-side public bundles.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewKeyDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateApiKey} className="bg-primary hover:bg-primary/90">
              Create Live Key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Sport Dialog */}
      <Dialog open={showAddSportDialog} onOpenChange={setShowAddSportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Sport</DialogTitle>
            <DialogDescription>Configure pricing for a new sport at your facility.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sportName">Sport Name</Label>
              <Input
                id="sportName"
                value={newSportName}
                onChange={(e) => setNewSportName(e.target.value)}
                placeholder="e.g., Basketball"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="peakPrice">Peak Price (₹)</Label>
                <Input
                  id="peakPrice"
                  type="number"
                  value={newSportPeakPrice}
                  onChange={(e) => setNewSportPeakPrice(Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="offPeakPrice">Off-Peak Price (₹)</Label>
                <Input
                  id="offPeakPrice"
                  type="number"
                  value={newSportOffPeakPrice}
                  onChange={(e) => setNewSportOffPeakPrice(Number(e.target.value))}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddSportDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddSport}>Add Sport</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Amenity Dialog */}
      <Dialog open={showAddAmenityDialog} onOpenChange={setShowAddAmenityDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Amenity</DialogTitle>
            <DialogDescription>Add a new amenity to your facility.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amenityName">Amenity Name</Label>
              <Input
                id="amenityName"
                value={newAmenityName}
                onChange={(e) => setNewAmenityName(e.target.value)}
                placeholder="e.g., Locker Room"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddAmenityDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddAmenity}>Add Amenity</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Court Dialog */}
      <Dialog open={showAddCourtDialog} onOpenChange={setShowAddCourtDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Court</DialogTitle>
            <DialogDescription>Add a new court or facility to your business.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="courtName">Court Name</Label>
              <Input
                id="courtName"
                value={newCourtName}
                onChange={(e) => setNewCourtName(e.target.value)}
                placeholder="e.g., Court A"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="courtSport">Sport</Label>
              <Select value={newCourtSport} onValueChange={setNewCourtSport}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a sport" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(settings.pricing).map((sport) => (
                    <SelectItem key={sport} value={sport}>
                      {sport.charAt(0).toUpperCase() + sport.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="courtCapacity">Capacity</Label>
              <Input
                id="courtCapacity"
                type="number"
                value={newCourtCapacity}
                onChange={(e) => setNewCourtCapacity(Number(e.target.value))}
                placeholder="e.g., 20"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddCourtDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCourt}>Add Court</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Court Dialog */}
      <Dialog open={showEditCourtDialog} onOpenChange={setShowEditCourtDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Court</DialogTitle>
            <DialogDescription>Update court information.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editCourtName">Court Name</Label>
              <Input
                id="editCourtName"
                value={editCourtName}
                onChange={(e) => setEditCourtName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editCourtSport">Sport</Label>
              <Select value={editCourtSport} onValueChange={setEditCourtSport}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(settings.pricing).map((sport) => (
                    <SelectItem key={sport} value={sport}>
                      {sport.charAt(0).toUpperCase() + sport.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="editCourtCapacity">Capacity</Label>
              <Input
                id="editCourtCapacity"
                type="number"
                value={editCourtCapacity}
                onChange={(e) => setEditCourtCapacity(Number(e.target.value))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelEdit}>
              Cancel
            </Button>
            <Button onClick={handleUpdateCourt}>Update Court</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Payment Method Dialog */}
      <Dialog open={showAddPaymentDialog} onOpenChange={setShowAddPaymentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Payment Method</DialogTitle>
            <DialogDescription>Add a new credit or debit card for payments.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cardNumber">Card Number</Label>
              <Input
                id="cardNumber"
                value={newCardNumber}
                onChange={(e) => setNewCardNumber(e.target.value)}
                placeholder="1234 5678 9012 3456"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cardExpiry">Expiry Date</Label>
                <Input
                  id="cardExpiry"
                  value={newCardExpiry}
                  onChange={(e) => setNewCardExpiry(e.target.value)}
                  placeholder="MM/YY"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cardCVC">CVC</Label>
                <Input
                  id="cardCVC"
                  value={newCardCVC}
                  onChange={(e) => setNewCardCVC(e.target.value)}
                  placeholder="123"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cardName">Cardholder Name</Label>
              <Input
                id="cardName"
                value={newCardName}
                onChange={(e) => setNewCardName(e.target.value)}
                placeholder="John Doe"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddPaymentDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddPayment}>Add Card</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Payment Method Dialog */}
      <Dialog open={showEditPaymentDialog} onOpenChange={setShowEditPaymentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Payment Method</DialogTitle>
            <DialogDescription>Update payment method information.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editCardExpiry">Expiry Date</Label>
              <Input
                id="editCardExpiry"
                value={newCardExpiry}
                onChange={(e) => setNewCardExpiry(e.target.value)}
                placeholder="MM/YY"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editCardName">Cardholder Name</Label>
              <Input
                id="editCardName"
                value={newCardName}
                onChange={(e) => setNewCardName(e.target.value)}
                placeholder="John Doe"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditPaymentDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdatePayment}>Update Card</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Session Termination Alert Dialog */}
      <AlertDialog open={showTerminateDialog} onOpenChange={setShowTerminateDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Terminate Session</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to terminate the session on{' '}
              <span className="font-medium">
                {sessionToTerminate?.session?.device}
              </span>
              ? This action will immediately log out this device and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelTerminateSession}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmTerminateSession}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Yes, Terminate Session
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Add New Turf Ground Location Dialog */}
      <AddGroundDialog 
        isOpen={showAddGroundDialog} 
        onClose={() => setShowAddGroundDialog(false)} 
      />
    </div>
  )
}