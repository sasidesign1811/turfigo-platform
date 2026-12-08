import React, { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  ArrowLeft, 
  ArrowRight,
  Sparkles, 
  DollarSign, 
  Wifi, 
  Car, 
  Coffee, 
  Utensils, 
  Zap, 
  Camera, 
  Music, 
  Wind, 
  Shield, 
  Activity, 
  ExternalLink,
  ChevronRight,
  CheckCircle2,
  Calendar
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Switch } from '../ui/switch'
import { Badge } from '../ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog'
import { useTurfigoStore, CourtItem, VenueLocation } from '../../context/TurfigoStore'
import { toast } from 'sonner'

interface AddGroundPageProps {
  onBack: () => void
  onComplete: (newLocationId: string) => void
}

interface AmenityItem {
  id: string
  name: string
  iconName: string
  enabled: boolean
}

const DEFAULT_AMENITIES_LIST: AmenityItem[] = [
  { id: 'wifi', name: 'Free WiFi', iconName: 'wifi', enabled: true },
  { id: 'parking', name: 'Parking', iconName: 'car', enabled: true },
  { id: 'cafeteria', name: 'Cafeteria', iconName: 'coffee', enabled: false },
  { id: 'restaurant', name: 'Restaurant', iconName: 'utensils', enabled: true },
  { id: 'floodlights', name: 'Floodlights', iconName: 'zap', enabled: true },
  { id: 'cctv', name: 'CCTV', iconName: 'camera', enabled: true },
  { id: 'sound', name: 'Sound System', iconName: 'music', enabled: false },
  { id: 'ac', name: 'Air Conditioning', iconName: 'wind', enabled: false },
  { id: 'showers', name: 'Changing Rooms & Showers', iconName: 'shield', enabled: true },
  { id: 'water', name: 'RO Purified Drinking Water', iconName: 'activity', enabled: true },
  { id: 'dugouts', name: 'Player Dugouts & Spectator Stand', iconName: 'building', enabled: true },
  { id: 'rental', name: 'Equipment Rental (Balls & Bibs)', iconName: 'sparkles', enabled: false }
]

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const WIZARD_STEPS = [
  { step: 1, title: 'Ground Identity', desc: 'Name & Address' },
  { step: 2, title: 'Operating Hours', desc: 'Weekly Schedule' },
  { step: 3, title: 'Courts & Pricing', desc: 'Facilities & Rates' },
  { step: 4, title: 'Amenities & Launch', desc: 'Features & Review' }
]

export const AddGroundPage: React.FC<AddGroundPageProps> = ({ onBack, onComplete }) => {
  const { addLocation } = useTurfigoStore()

  // Stepper state (Step 1 to 4)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1)

  // 1. Basic Ground Identity
  const [name, setName] = useState('')
  const [shortName, setShortName] = useState('')
  const [area, setArea] = useState('')
  const [city, setCity] = useState('Chennai')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [tokenAdvance, setTokenAdvance] = useState(200)

  // 2. Day-by-Day Operating Hours (Image 1)
  const [operatingHours, setOperatingHours] = useState<Record<string, { open: string; close: string; isOpen: boolean }>>({
    Monday: { open: '06:00', close: '22:00', isOpen: true },
    Tuesday: { open: '06:00', close: '22:00', isOpen: true },
    Wednesday: { open: '06:00', close: '22:00', isOpen: true },
    Thursday: { open: '06:00', close: '22:00', isOpen: true },
    Friday: { open: '06:00', close: '22:00', isOpen: true },
    Saturday: { open: '06:00', close: '23:00', isOpen: true },
    Sunday: { open: '07:00', close: '22:00', isOpen: true }
  })

  // 3. Pricing Configuration (Image 2)
  const [sportsPricing, setSportsPricing] = useState<Array<{ id: string; sport: string; peak: number; offPeak: number }>>([
    { id: 'sp-1', sport: 'Football', peak: 800, offPeak: 600 },
    { id: 'sp-2', sport: 'Basketball', peak: 600, offPeak: 450 },
    { id: 'sp-3', sport: 'Badminton', peak: 400, offPeak: 300 },
    { id: 'sp-4', sport: 'Tennis', peak: 700, offPeak: 500 }
  ])
  const [showAddSportDialog, setShowAddSportDialog] = useState(false)
  const [newSportName, setNewSportName] = useState('')
  const [newSportPeak, setNewSportPeak] = useState('1000')
  const [newSportOffPeak, setNewSportOffPeak] = useState('700')

  // 4. Amenities (Image 3)
  const [amenities, setAmenities] = useState<AmenityItem[]>(DEFAULT_AMENITIES_LIST)
  const [showAddAmenityDialog, setShowAddAmenityDialog] = useState(false)
  const [customAmenityName, setCustomAmenityName] = useState('')

  // 5. Facilities Management / Courts (Image 4)
  const [courts, setCourts] = useState<CourtItem[]>([
    { id: 1, name: 'Court A', sport: 'Football', capacity: 22, type: 'FIFA Astro Turf', priceOffPeak: 600, pricePeak: 800, status: 'Active', description: '5s / 7s match pitch' },
    { id: 2, name: 'Court B', sport: 'Basketball', capacity: 10, type: 'Multi-Sport Acrylic', priceOffPeak: 450, pricePeak: 600, status: 'Active', description: 'Standard court' },
    { id: 3, name: 'Court C', sport: 'Badminton', capacity: 4, type: 'BWF Cushion Flooring', priceOffPeak: 300, pricePeak: 400, status: 'Active', description: 'Indoor wooden mat' },
    { id: 4, name: 'Court D', sport: 'Tennis', capacity: 4, type: 'Synthetic Clay', priceOffPeak: 500, pricePeak: 700, status: 'Maintenance', description: 'Tournament standard' }
  ])
  const [showCourtDialog, setShowCourtDialog] = useState(false)
  const [editingCourtId, setEditingCourtId] = useState<number | null>(null)
  const [courtForm, setCourtForm] = useState({
    name: 'Court E',
    sport: 'Football',
    capacity: 14,
    type: 'FIFA Astro Turf',
    priceOffPeak: 600,
    pricePeak: 900,
    status: 'Active' as 'Active' | 'Maintenance'
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Auto slug generator
  const generatedSlug = (name || 'your-turf')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

  // Helper for 12-hour display
  const formatTime12Hour = (time24: string) => {
    if (!time24) return '06:00 AM'
    const [h, m] = time24.split(':').map(Number)
    const period = h >= 12 ? 'PM' : 'AM'
    const displayHour = h % 12 || 12
    return `${displayHour.toString().padStart(2, '0')}:${(m || 0).toString().padStart(2, '0')} ${period}`
  }

  // Operating Hours handlers
  const updateDaySchedule = (day: string, field: 'open' | 'close' | 'isOpen', value: any) => {
    setOperatingHours(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value }
    }))
  }

  const applyPresetHours = (preset: 'standard' | 'extended' | 'allday') => {
    const updated = { ...operatingHours }
    DAYS_OF_WEEK.forEach(day => {
      if (preset === 'standard') {
        updated[day] = { open: '06:00', close: '22:00', isOpen: true }
      } else if (preset === 'extended') {
        const isWeekend = day === 'Saturday' || day === 'Sunday'
        updated[day] = { open: '05:30', close: isWeekend ? '23:30' : '22:30', isOpen: true }
      } else if (preset === 'allday') {
        updated[day] = { open: '05:00', close: '23:59', isOpen: true }
      }
    })
    setOperatingHours(updated)
    toast.success('Applied operating hours preset across all days')
  }

  // Pricing handlers
  const handleAddSport = () => {
    if (!newSportName.trim()) {
      toast.error('Please enter a sport name')
      return
    }
    const newSport = {
      id: `sp-${Date.now()}`,
      sport: newSportName.trim(),
      peak: Number(newSportPeak) || 800,
      offPeak: Number(newSportOffPeak) || 600
    }
    setSportsPricing(prev => [...prev, newSport])
    setNewSportName('')
    setShowAddSportDialog(false)
    toast.success(`Sport "${newSport.sport}" added`)
  }

  const handleRemoveSport = (id: string) => {
    setSportsPricing(prev => prev.filter(s => s.id !== id))
  }

  const handleUpdateSportPrice = (id: string, field: 'peak' | 'offPeak', value: number) => {
    setSportsPricing(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s))
  }

  // Amenities handlers
  const toggleAmenity = (id: string) => {
    setAmenities(prev => prev.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a))
  }

  const handleAddCustomAmenity = () => {
    if (!customAmenityName.trim()) {
      toast.error('Please enter amenity title')
      return
    }
    const newAmenity: AmenityItem = {
      id: `am-${Date.now()}`,
      name: customAmenityName.trim(),
      iconName: 'sparkles',
      enabled: true
    }
    setAmenities(prev => [...prev, newAmenity])
    setCustomAmenityName('')
    setShowAddAmenityDialog(false)
    toast.success(`Custom amenity "${newAmenity.name}" added`)
  }

  const renderAmenityIcon = (iconName: string) => {
    switch (iconName) {
      case 'wifi': return <Wifi size={18} />
      case 'car': return <Car size={18} />
      case 'coffee': return <Coffee size={18} />
      case 'utensils': return <Utensils size={18} />
      case 'zap': return <Zap size={18} />
      case 'camera': return <Camera size={18} />
      case 'music': return <Music size={18} />
      case 'wind': return <Wind size={18} />
      case 'shield': return <Shield size={18} />
      case 'activity': return <Activity size={18} />
      default: return <Sparkles size={18} />
    }
  }

  // Facilities / Court handlers
  const handleOpenAddCourt = () => {
    setEditingCourtId(null)
    const nextLetter = String.fromCharCode(65 + courts.length)
    setCourtForm({
      name: `Court ${nextLetter}`,
      sport: 'Football',
      capacity: 14,
      type: 'FIFA Astro Turf',
      priceOffPeak: 600,
      pricePeak: 900,
      status: 'Active'
    })
    setShowCourtDialog(true)
  }

  const handleOpenEditCourt = (court: CourtItem) => {
    setEditingCourtId(court.id)
    setCourtForm({
      name: court.name,
      sport: court.sport,
      capacity: court.capacity,
      type: court.type || 'Standard Turf',
      priceOffPeak: court.priceOffPeak,
      pricePeak: court.pricePeak,
      status: court.status as any
    })
    setShowCourtDialog(true)
  }

  const handleSaveCourt = () => {
    if (!courtForm.name.trim()) {
      toast.error('Court name is required')
      return
    }

    if (editingCourtId !== null) {
      setCourts(prev => prev.map(c => c.id === editingCourtId ? {
        ...c,
        name: courtForm.name.trim(),
        sport: courtForm.sport,
        capacity: Number(courtForm.capacity),
        type: courtForm.type,
        priceOffPeak: Number(courtForm.priceOffPeak),
        pricePeak: Number(courtForm.pricePeak),
        status: courtForm.status
      } : c))
      toast.success(`Court "${courtForm.name}" updated`)
    } else {
      const newCourt: CourtItem = {
        id: Date.now(),
        name: courtForm.name.trim(),
        sport: courtForm.sport,
        capacity: Number(courtForm.capacity),
        type: courtForm.type,
        priceOffPeak: Number(courtForm.priceOffPeak),
        pricePeak: Number(courtForm.pricePeak),
        status: courtForm.status,
        description: `${courtForm.sport} court with ${courtForm.type}`
      }
      setCourts(prev => [...prev, newCourt])
      toast.success(`Court "${newCourt.name}" added`)
    }
    setShowCourtDialog(false)
  }

  const toggleCourtStatus = (id: number) => {
    setCourts(prev => prev.map(c => {
      if (c.id === id) {
        const nextStatus = c.status === 'Active' ? 'Maintenance' : 'Active'
        toast.info(`${c.name} is now ${nextStatus}`)
        return { ...c, status: nextStatus as any }
      }
      return c
    }))
  }

  const handleDeleteCourt = (id: number) => {
    if (courts.length <= 1) {
      toast.error('A turf ground must have at least one court')
      return
    }
    setCourts(prev => prev.filter(c => c.id !== id))
    toast.success('Court removed')
  }

  // Step Validation
  const validateStep = (stepNumber: number): boolean => {
    const errs: Record<string, string> = {}

    if (stepNumber === 1) {
      if (!name.trim()) errs.name = 'Ground name is required (e.g. Turfigo Arena Velachery)'
      if (!area.trim()) errs.area = 'Area / locality is required'
      if (!city.trim()) errs.city = 'City is required'
      if (!phone.trim()) {
        errs.phone = 'Contact phone number is required'
      } else if (phone.replace(/[^0-9]/g, '').length < 10) {
        errs.phone = 'Please enter a valid 10-digit phone number'
      }
    }

    if (stepNumber === 2) {
      const anyOpen = Object.values(operatingHours).some(h => h.isOpen)
      if (!anyOpen) {
        toast.error('Please keep at least one day open for bookings')
        return false
      }
    }

    if (stepNumber === 3) {
      if (courts.length === 0) {
        toast.error('Please add at least one court facility')
        return false
      }
    }

    setErrors(errs)
    if (Object.keys(errs).length > 0) {
      toast.error('Please complete the required fields marked in red')
      return false
    }
    return true
  }

  const handleNextStep = () => {
    if (!validateStep(currentStep)) return
    if (currentStep < 4) {
      setCurrentStep((currentStep + 1) as any)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as any)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // Final Submission
  const handleCreateGround = () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      toast.error('Please review prior steps and complete required fields')
      return
    }

    setIsSubmitting(true)
    try {
      const activeAmenities = amenities.filter(a => a.enabled).map(a => a.name)
      const pricingMap: Record<string, { peak: number; offPeak: number }> = {}
      sportsPricing.forEach(sp => {
        pricingMap[sp.sport.toLowerCase()] = { peak: sp.peak, offPeak: sp.offPeak }
      })

      const earliestOpen = Object.values(operatingHours).filter(h => h.isOpen)[0]?.open || '06:00'
      const latestClose = Object.values(operatingHours).filter(h => h.isOpen)[0]?.close || '23:00'

      const created: VenueLocation = addLocation({
        name: name.trim(),
        slug: generatedSlug,
        shortName: shortName.trim() || area.trim(),
        area: area.trim(),
        city: city.trim(),
        address: address.trim() || `${area.trim()}, ${city.trim()}`,
        phone: phone.trim(),
        email: email.trim() || `${generatedSlug}@turfigo.com`,
        openTime: earliestOpen,
        closeTime: latestClose,
        tokenAdvanceAmount: Number(tokenAdvance) || 200,
        amenities: activeAmenities,
        courts: courts,
        operationalHours: operatingHours,
        sportsPricing: pricingMap
      })

      toast.success(`🎉 Ground "${created.name}" created`, {
        description: `Your own booking link works now. It will appear in the Turfigo player app once our team approves it.`
      })

      onComplete(created.id)
    } catch (err: any) {
      toast.error('Failed to create turf ground: ' + (err?.message || 'Unknown error'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-full pb-28 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/70">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <button 
              onClick={onBack} 
              className="hover:text-foreground flex items-center gap-1 font-medium transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Back</span>
            </button>
            <ChevronRight size={12} className="opacity-50" />
            <span>Ground Management</span>
            <ChevronRight size={12} className="opacity-50" />
            <span className="text-foreground font-semibold">Add New Ground</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
            <Building2 className="text-primary w-7 h-7" />
            <span>Add New Turf Ground Location</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Complete the 4-step wizard to register your venue profile, operating hours, courts, and amenities.
          </p>
        </div>
      </div>

      {/* 4-STEP WIZARD PROGRESS BAR */}
      <div className="bg-card border border-border/70 rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {WIZARD_STEPS.map((s) => {
            const isCompleted = currentStep > s.step
            const isCurrent = currentStep === s.step
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  if (s.step < currentStep || validateStep(currentStep)) {
                    setCurrentStep(s.step as any)
                  }
                }}
                className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all relative border ${
                  isCurrent 
                    ? 'bg-primary/10 border-primary/40 shadow-xs' 
                    : isCompleted 
                    ? 'border-border/60 hover:bg-muted/40 cursor-pointer' 
                    : 'border-border/30 opacity-60 cursor-not-allowed'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 transition-colors ${
                  isCompleted 
                    ? 'bg-emerald-600 text-white' 
                    : isCurrent 
                    ? 'bg-primary text-primary-foreground shadow-xs' 
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {isCompleted ? <Check size={14} /> : s.step}
                </div>
                <div className="min-w-0">
                  <div className={`text-[11px] font-bold uppercase tracking-wider ${isCurrent ? 'text-primary' : 'text-muted-foreground'}`}>
                    Step {s.step}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-foreground truncate mt-0.5">
                    {s.title}
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate hidden sm:block">
                    {s.desc}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* STEP CONTENT CONTAINER */}
      <AnimatePresence mode="wait">
        {/* STEP 1: Ground Identity & Location (Image 5) */}
        {currentStep === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <Card className="border border-border/80 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-foreground">
                      Step 1 — Ground Identity & Location Details
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Core ground name, public booking link slug, physical location, and contact coordinates.
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label className="text-xs font-bold text-foreground">
                      Ground Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="e.g. Turfigo Arena Velachery"
                      value={name}
                      onChange={e => {
                        setName(e.target.value)
                        if (errors.name) setErrors(prev => ({ ...prev, name: '' }))
                      }}
                      className={`h-10 text-xs sm:text-sm ${errors.name ? 'border-red-500 bg-red-50/10' : ''}`}
                    />
                    {errors.name && <p className="text-[11px] text-red-500 font-semibold">{errors.name}</p>}
                    <p className="text-[11px] text-muted-foreground">
                      Public Booking URL: <span className="text-primary font-mono font-medium">yourturf.turfigo.com/{generatedSlug}</span>
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground">Short Label</Label>
                    <Input
                      placeholder="e.g. Velachery"
                      value={shortName}
                      onChange={e => setShortName(e.target.value)}
                      className="h-10 text-xs sm:text-sm"
                    />
                    <p className="text-[11px] text-muted-foreground">Used on top-bar badges</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground">
                      Area / Locality <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="e.g. Velachery Bypass Road"
                      value={area}
                      onChange={e => {
                        setArea(e.target.value)
                        if (errors.area) setErrors(prev => ({ ...prev, area: '' }))
                      }}
                      className={`h-10 text-xs sm:text-sm ${errors.area ? 'border-red-500' : ''}`}
                    />
                    {errors.area && <p className="text-[11px] text-red-500 font-semibold">{errors.area}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground">
                      City <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="e.g. Chennai"
                      value={city}
                      onChange={e => {
                        setCity(e.target.value)
                        if (errors.city) setErrors(prev => ({ ...prev, city: '' }))
                      }}
                      className={`h-10 text-xs sm:text-sm ${errors.city ? 'border-red-500' : ''}`}
                    />
                    {errors.city && <p className="text-[11px] text-red-500 font-semibold">{errors.city}</p>}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-foreground">Full Street Address</Label>
                  <Input
                    placeholder="e.g. Plot 42, 100 Feet Bypass Road, Velachery, Chennai - 600042"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    className="h-10 text-xs sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground">
                      Contact Phone <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="+91 98401 23456"
                      value={phone}
                      onChange={e => {
                        setPhone(e.target.value)
                        if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }))
                      }}
                      className={`h-10 text-xs sm:text-sm ${errors.phone ? 'border-red-500' : ''}`}
                    />
                    {errors.phone && <p className="text-[11px] text-red-500 font-semibold">{errors.phone}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground">Contact Email</Label>
                    <Input
                      placeholder="branch@turfigo.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="h-10 text-xs sm:text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-foreground">Token Advance (₹)</Label>
                    <Input
                      type="number"
                      min="0"
                      step="50"
                      value={tokenAdvance}
                      onChange={e => setTokenAdvance(Number(e.target.value))}
                      className="h-10 text-xs sm:text-sm"
                    />
                    <p className="text-[11px] text-muted-foreground">Required for public slot hold</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* STEP 2: Operating Hours (MATCHING IMAGE 1) */}
        {currentStep === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <Card className="border border-border/80 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      2
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-foreground">
                        Step 2 — Operating Hours (Day-by-Day)
                      </CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Set individual day opening and closing hours for bookings and staff shifts.
                      </p>
                    </div>
                  </div>

                  {/* Quick Presets */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Button 
                      type="button"
                      variant="outline" 
                      size="sm" 
                      onClick={() => applyPresetHours('standard')}
                      className="text-xs h-8 font-semibold"
                    >
                      6 AM – 10 PM All Days
                    </Button>
                    <Button 
                      type="button"
                      variant="outline" 
                      size="sm" 
                      onClick={() => applyPresetHours('extended')}
                      className="text-xs h-8 font-semibold"
                    >
                      Weekend Extended Hours
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                {DAYS_OF_WEEK.map((day) => {
                  const schedule = operatingHours[day]
                  return (
                    <div 
                      key={day} 
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:p-4 rounded-xl border transition-all gap-3 ${
                        schedule.isOpen 
                          ? 'border-border/80 bg-card' 
                          : 'border-border/40 bg-muted/20 opacity-70'
                      }`}
                    >
                      {/* Day Label with Toggle Switch */}
                      <div className="flex items-center gap-4">
                        <Switch
                          checked={schedule.isOpen}
                          onCheckedChange={(checked) => updateDaySchedule(day, 'isOpen', checked)}
                        />
                        <span className="font-semibold text-sm text-foreground w-28">
                          {day}
                        </span>
                      </div>

                      {/* Time Pickers or Closed State */}
                      {schedule.isOpen ? (
                        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
                          <div className="flex items-center gap-1.5 bg-muted/40 px-3 py-1.5 rounded-lg border border-border/60">
                            <Input
                              type="time"
                              value={schedule.open}
                              onChange={(e) => updateDaySchedule(day, 'open', e.target.value)}
                              className="h-8 w-28 text-xs font-mono bg-background border-0 p-1"
                            />
                            <Clock size={14} className="text-muted-foreground opacity-60" />
                          </div>

                          <span className="text-xs text-muted-foreground font-medium px-1">to</span>

                          <div className="flex items-center gap-1.5 bg-muted/40 px-3 py-1.5 rounded-lg border border-border/60">
                            <Input
                              type="time"
                              value={schedule.close}
                              onChange={(e) => updateDaySchedule(day, 'close', e.target.value)}
                              className="h-8 w-28 text-xs font-mono bg-background border-0 p-1"
                            />
                            <Clock size={14} className="text-muted-foreground opacity-60" />
                          </div>

                          <span className="text-xs text-primary font-semibold ml-2 hidden lg:inline">
                            ({formatTime12Hour(schedule.open)} – {formatTime12Hour(schedule.close)})
                          </span>
                        </div>
                      ) : (
                        <Badge variant="outline" className="text-xs text-muted-foreground self-start sm:self-center">
                          Closed
                        </Badge>
                      )}
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* STEP 3: Courts & Sports Pricing (MATCHING IMAGES 2 & 4) */}
        {currentStep === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Facilities Management / Courts (Image 4) */}
            <Card className="border border-border/80 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      3A
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-foreground">
                        Facilities Management (Courts)
                      </CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Configure individual courts, playing surfaces, player capacity, and operational status.
                      </p>
                    </div>
                  </div>

                  <Button 
                    type="button"
                    size="sm" 
                    onClick={handleOpenAddCourt}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs gap-1.5 shadow-xs"
                  >
                    <Plus size={15} />
                    <span>Add Court</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                {courts.map((court) => (
                  <div 
                    key={court.id} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:p-4 rounded-xl border border-border/80 bg-card hover:border-border transition-all gap-3"
                  >
                    {/* Court Info */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h4 className="font-bold text-sm text-foreground">{court.name}</h4>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          court.status === 'Active' 
                            ? 'bg-blue-600 text-white' 
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {court.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{court.sport} • Capacity: {court.capacity}</span>
                        <span>•</span>
                        <span>{court.type}</span>
                        <span>•</span>
                        <span className="font-semibold text-foreground">₹{court.priceOffPeak} / ₹{court.pricePeak} hr</span>
                      </div>
                    </div>

                    {/* Court Actions */}
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Button 
                        type="button"
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleOpenEditCourt(court)}
                        className="h-8 text-xs gap-1"
                      >
                        <Edit2 size={12} />
                        <span>Edit</span>
                      </Button>
                      <Button 
                        type="button"
                        variant="outline" 
                        size="sm" 
                        onClick={() => toggleCourtStatus(court.id)}
                        className="h-8 text-xs font-medium"
                      >
                        {court.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button 
                        type="button"
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleDeleteCourt(court.id)}
                        className="h-8 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                        title="Delete court"
                      >
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Pricing Configuration (Image 2) */}
            <Card className="border border-border/80 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      3B
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-foreground">
                        Pricing Configuration
                      </CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Set Peak (rush hours) and Off-Peak slot rates for each supported sport.
                      </p>
                    </div>
                  </div>

                  <Button 
                    type="button"
                    variant="outline" 
                    size="sm" 
                    onClick={() => setShowAddSportDialog(true)}
                    className="text-xs font-semibold gap-1.5"
                  >
                    <Plus size={14} />
                    <span>Add Sports</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                {sportsPricing.map((item) => (
                  <div 
                    key={item.id} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:p-4 rounded-xl border border-border/80 bg-card gap-3"
                  >
                    <span className="font-bold text-sm text-foreground capitalize w-36">
                      {item.sport}
                    </span>

                    <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
                      <div className="flex items-center gap-2">
                        <Label className="text-xs text-muted-foreground font-semibold">Peak:</Label>
                        <Input
                          type="number"
                          min="100"
                          step="50"
                          value={item.peak}
                          onChange={(e) => handleUpdateSportPrice(item.id, 'peak', Number(e.target.value))}
                          className="w-24 h-9 text-xs font-bold text-foreground"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <Label className="text-xs text-muted-foreground font-semibold">Off-Peak:</Label>
                        <Input
                          type="number"
                          min="100"
                          step="50"
                          value={item.offPeak}
                          onChange={(e) => handleUpdateSportPrice(item.id, 'offPeak', Number(e.target.value))}
                          className="w-24 h-9 text-xs font-bold text-foreground"
                        />
                      </div>

                      <Button 
                        type="button"
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleRemoveSport(item.id)}
                        className="h-9 text-destructive hover:text-destructive hover:bg-destructive/10"
                        title="Remove sport"
                      >
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* STEP 4: Amenities & Launch Review (MATCHING IMAGE 3 + SUMMARY) */}
        {currentStep === 4 && (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Amenities Grid (Image 3) */}
            <Card className="border border-border/80 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      4A
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-foreground">
                        Amenities & Facilities
                      </CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Highlighted features displayed on your public player reservation page.
                      </p>
                    </div>
                  </div>

                  <Button 
                    type="button"
                    variant="outline" 
                    size="sm" 
                    onClick={() => setShowAddAmenityDialog(true)}
                    className="text-xs font-semibold gap-1.5"
                  >
                    <Plus size={14} />
                    <span>Add Amenity</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {amenities.map((item) => (
                    <div 
                      key={item.id} 
                      className={`flex items-center justify-between p-3.5 sm:p-4 rounded-xl border transition-all ${
                        item.enabled 
                          ? 'border-primary/40 bg-card shadow-2xs' 
                          : 'border-border/50 bg-muted/20 opacity-80'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                          item.enabled 
                            ? 'bg-blue-600 text-white' 
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {renderAmenityIcon(item.iconName)}
                        </div>
                        <span className="font-semibold text-xs sm:text-sm text-foreground">
                          {item.name}
                        </span>
                      </div>

                      <Switch
                        checked={item.enabled}
                        onCheckedChange={() => toggleAmenity(item.id)}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Launch Review Summary Card */}
            <Card className="border border-primary/30 bg-primary/5 shadow-xs">
              <CardHeader className="pb-3 border-b border-primary/20">
                <CardTitle className="text-base font-bold flex items-center gap-2 text-foreground">
                  <Sparkles size={18} className="text-primary" />
                  <span>4B. Final Ground Launch Summary</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-background border border-border/70">
                  <div>
                    <span className="text-xs text-muted-foreground font-medium">Ground Name</span>
                    <p className="font-bold text-sm text-foreground mt-0.5">{name || 'Unnamed Venue'}</p>
                    <p className="text-xs text-muted-foreground">{area}, {city}</p>
                  </div>

                  <div>
                    <span className="text-xs text-muted-foreground font-medium">Facilities & Rates</span>
                    <p className="font-bold text-sm text-foreground mt-0.5">
                      {courts.length} Courts • {sportsPricing.length} Sports
                    </p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      Rates from ₹{Math.min(...sportsPricing.map(s => s.offPeak))}/hr
                    </p>
                  </div>

                  <div>
                    <span className="text-xs text-muted-foreground font-medium">Public Booking URL</span>
                    <p className="font-mono text-xs text-primary font-bold mt-0.5 truncate">
                      yourturf.turfigo.com/{generatedSlug}
                    </p>
                    <p className="text-xs text-muted-foreground">Token Advance: ₹{tokenAdvance}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">Included Amenities ({amenities.filter(a => a.enabled).length}):</span>
                  {amenities.filter(a => a.enabled).slice(0, 6).map(a => (
                    <Badge key={a.id} variant="outline" className="text-[11px]">
                      {a.name}
                    </Badge>
                  ))}
                  {amenities.filter(a => a.enabled).length > 6 && (
                    <span className="text-xs">+{amenities.filter(a => a.enabled).length - 6} more</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Bottom Navigation Bar */}
      <div className="sticky bottom-4 z-20 p-4 bg-background/95 backdrop-blur-md rounded-2xl border border-border/80 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge className="bg-primary/10 text-primary border-primary/20 font-bold px-2 py-0.5">
            Step {currentStep} of 4
          </Badge>
          <span>•</span>
          <span className="font-semibold text-foreground">{WIZARD_STEPS[currentStep - 1].title}</span>
          <span className="hidden md:inline">({courts.length} Courts • {sportsPricing.length} Sports)</span>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          {currentStep > 1 && (
            <Button 
              type="button"
              variant="outline" 
              onClick={handlePrevStep}
              className="text-xs font-semibold h-10 px-4 gap-1.5"
            >
              <ArrowLeft size={14} />
              <span>Previous Step</span>
            </Button>
          )}

          {currentStep < 4 ? (
            <Button 
              type="button"
              onClick={handleNextStep}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs h-10 px-6 shadow-sm gap-2"
            >
              <span>Next: {WIZARD_STEPS[currentStep].title}</span>
              <ArrowRight size={15} />
            </Button>
          ) : (
            <Button 
              type="button"
              onClick={handleCreateGround}
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs h-10 px-6 shadow-sm gap-2"
            >
              <CheckCircle2 size={16} />
              <span>{isSubmitting ? 'Creating Ground...' : 'Create & Launch Ground'}</span>
            </Button>
          )}
        </div>
      </div>

      {/* DIALOG 1: Add/Edit Court */}
      <Dialog open={showCourtDialog} onOpenChange={setShowCourtDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingCourtId !== null ? 'Edit Court' : 'Add New Court'}</DialogTitle>
            <DialogDescription>
              Configure court name, sport type, and player capacity.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Court Name *</Label>
              <Input
                placeholder="e.g. Court A"
                value={courtForm.name}
                onChange={e => setCourtForm(prev => ({ ...prev, name: e.target.value }))}
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Sport</Label>
                <Select value={courtForm.sport} onValueChange={v => setCourtForm(prev => ({ ...prev, sport: v }))}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {['Football', 'Cricket', 'Badminton', 'Basketball', 'Tennis'].map(s => (
                      <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Player Capacity</Label>
                <Input
                  type="number"
                  min="2"
                  value={courtForm.capacity}
                  onChange={e => setCourtForm(prev => ({ ...prev, capacity: Number(e.target.value) }))}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Turf / Surface Type</Label>
              <Input
                placeholder="e.g. FIFA 2-Star Astro Turf"
                value={courtForm.type}
                onChange={e => setCourtForm(prev => ({ ...prev, type: e.target.value }))}
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Off-Peak Rate (₹)</Label>
                <Input
                  type="number"
                  value={courtForm.priceOffPeak}
                  onChange={e => setCourtForm(prev => ({ ...prev, priceOffPeak: Number(e.target.value) }))}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Peak Rate (₹)</Label>
                <Input
                  type="number"
                  value={courtForm.pricePeak}
                  onChange={e => setCourtForm(prev => ({ ...prev, pricePeak: Number(e.target.value) }))}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Status</Label>
              <Select value={courtForm.status} onValueChange={(v: any) => setCourtForm(prev => ({ ...prev, status: v }))}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active" className="text-xs">Active (Available for booking)</SelectItem>
                  <SelectItem value="Maintenance" className="text-xs">Maintenance (Blocked)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowCourtDialog(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSaveCourt} className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
              Save Court
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DIALOG 2: Add Sports Pricing */}
      <Dialog open={showAddSportDialog} onOpenChange={setShowAddSportDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>+ Add Sport Pricing</DialogTitle>
            <DialogDescription>
              Configure peak and off-peak pricing for an additional sport.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Sport Name *</Label>
              <Input
                placeholder="e.g. Pickleball / Volleyball"
                value={newSportName}
                onChange={e => setNewSportName(e.target.value)}
                className="h-9 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Peak Rate (₹/hr)</Label>
                <Input
                  type="number"
                  min="100"
                  step="50"
                  value={newSportPeak}
                  onChange={e => setNewSportPeak(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Off-Peak Rate (₹/hr)</Label>
                <Input
                  type="number"
                  min="100"
                  step="50"
                  value={newSportOffPeak}
                  onChange={e => setNewSportOffPeak(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowAddSportDialog(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleAddSport} className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
              Add Sport
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DIALOG 3: Add Custom Amenity */}
      <Dialog open={showAddAmenityDialog} onOpenChange={setShowAddAmenityDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>+ Add Custom Amenity</DialogTitle>
            <DialogDescription>
              Add a specialized amenity or facility available at this venue.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Amenity Name *</Label>
              <Input
                placeholder="e.g. EV Charging Station / Lockers"
                value={customAmenityName}
                onChange={e => setCustomAmenityName(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowAddAmenityDialog(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleAddCustomAmenity} className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
              Add Amenity
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
