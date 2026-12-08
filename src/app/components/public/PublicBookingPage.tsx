import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { 
  MapPin, 
  Clock, 
  Phone, 
  Share2, 
  CheckCircle2, 
  Calendar as CalendarIcon, 
  ShieldCheck, 
  Zap, 
  Users, 
  ArrowRight, 
  ChevronRight, 
  Sparkles, 
  Copy, 
  Check, 
  ExternalLink,
  MessageCircle, 
  RotateCcw,
  Sun,
  Moon,
  Sunrise,
  Star,
  Shield,
  Navigation,
  CheckCircle,
  CreditCard,
  Lock,
  Layers,
  HelpCircle,
  Flame,
  Award
} from 'lucide-react'
import { format, addDays, isToday, isTomorrow, parseISO } from 'date-fns'
import { useTurfigoStore, CourtItem, BookingItem } from '../../context/TurfigoStore'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card'
import { Badge } from '../ui/badge'
import { toast } from 'sonner'
import * as platform from '../../platform/store'
import { createLinkBooking, verifyBooker } from '../../platform/linkBooking'
import { parseSlotString, slotLabel } from '../../platform/utils'

export const PublicBookingPage: React.FC = () => {
  const { venue, bookings, checkSlotConflict, locations, getWhatsAppShareLink } = useTurfigoStore()

  // Location selector for multi-venue booking
  // The link names the venue (/book/<slug>); open that one, not always the first
  const urlSlug = useMemo(() => (window.location.pathname.match(/^\/book\/([^/?#]+)/)?.[1] ?? '').toLowerCase(), [])
  const [selectedLocationId, setSelectedLocationId] = useState<string>(() => {
    const hit = Array.isArray(locations) ? locations.find(l => (l.slug || '').toLowerCase() === urlSlug) : undefined
    return hit?.id || 'loc-1'
  })
  const platformState = platform.usePlatform()
  useEffect(() => { void platform.hydrate() }, [])
  const baseVenue = useMemo(() => {
    const list = Array.isArray(locations) && locations.length > 0 ? locations : [
      {
        id: "loc-1",
        name: "Turfigo Arena Anna Nagar",
        slug: "turfigo-anna-nagar",
        shortName: "Anna Nagar",
        area: "Anna Nagar West Extension",
        city: "Chennai",
        address: "12, 4th Main Road, Anna Nagar West Extension, Chennai 600040",
        phone: "+91 98401 23456",
        email: "annanagar@turfigo.com",
        openTime: "06:00",
        closeTime: "23:00",
        tokenAdvanceAmount: 200,
        amenities: ["FIFA 2-Star Astro Turf", "High-Mast Floodlights", "RO Purified Water", "Changing Rooms & Showers"],
        courts: [
          { id: 1, name: "Court A", sport: "Football", type: "FIFA 5s Turf", capacity: 20, priceOffPeak: 900, pricePeak: 1400, status: "Active" as const, description: "5-a-side AstroTurf with rubber in-fills" }
        ]
      }
    ]
    return list.find(l => l.id === selectedLocationId) || list[0]
  }, [locations, selectedLocationId])

  // Courts, prices, hours and advance come from the platform's own record of this venue: it is what the server prices and locks bookings against
  const platformTurf = platformState.turfs.find(t => t.locationId === baseVenue?.id && t.status === 'approved')
  const turfSig = platformTurf ? JSON.stringify([platformTurf.id, platformTurf.name, platformTurf.openHour, platformTurf.closeHour, platformTurf.advancePerSlot, platformTurf.courts]) : ''
  const currentVenue = useMemo(() => {
    if (!platformTurf) return baseVenue
    const pad = (h: number) => `${String(h).padStart(2, '0')}:00`
    return {
      ...baseVenue,
      name: platformTurf.name, openTime: pad(platformTurf.openHour), closeTime: pad(platformTurf.closeHour), tokenAdvanceAmount: platformTurf.advancePerSlot,
      courts: platformTurf.courts.map(c => ({ id: c.id, name: c.name, sport: c.sport, type: c.type, capacity: c.capacity, priceOffPeak: c.priceOffPeak, pricePeak: c.pricePeak, status: 'Active' as const })),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseVenue, turfSig])

  // A slot is taken if the server says so (bookings from any device) — the server also re-checks when you confirm
  const isSlotTaken = (courtName: string, date: string, slot: string) => {
    if (!platformTurf) return checkSlotConflict(courtName, date, slot)
    return parseSlotString(slot).some(h => platformState.blocks.some(b => b.turfId === platformTurf.id && b.courtName === courtName && b.date === date && b.hour === h))
  }

  // Booking Flow State
  const [selectedSport, setSelectedSport] = useState<string>('All')
  const [selectedCourt, setSelectedCourt] = useState<CourtItem>(() => {
    return (currentVenue?.courts && currentVenue.courts[0]) || { id: 1, name: 'Court A', sport: 'Football', type: 'Turf', capacity: 10, priceOffPeak: 800, pricePeak: 1200, status: 'Active' as const }
  })
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'))
  const [selectedSlots, setSelectedSlots] = useState<string[]>([])
  const [timeFilterPeriod, setTimeFilterPeriod] = useState<'all' | 'morning' | 'afternoon' | 'evening'>('all')

  // 10-minute slot hold countdown timer
  const [holdSeconds, setHoldSeconds] = useState(600)

  useEffect(() => {
    if (selectedSlots.length === 0) {
      setHoldSeconds(600)
      return
    }
    const timer = setInterval(() => {
      setHoldSeconds(prev => {
        if (prev <= 1) {
          setSelectedSlots([])
          toast.warning("Slot hold expired. Slots released back to availability.")
          return 600
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [selectedSlots.length])

  // Reset court when location changes
  useEffect(() => {
    if (currentVenue?.courts && currentVenue.courts.length > 0) {
      setSelectedCourt(currentVenue.courts[0])
    }
    setSelectedSlots([])
  }, [currentVenue])

  // Checkout Modal State
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [playerName, setPlayerName] = useState('')
  const [playerPhone, setPlayerPhone] = useState('')
  const [playerOtp, setPlayerOtp] = useState('')
  const [paymentOption, setPaymentOption] = useState<'advance' | 'full'>('advance')
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card'>('UPI')
  const [isProcessing, setIsProcessing] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null)
  const [copiedLink, setCopiedLink] = useState(false)

  // Filtered courts based on sport and current venue
  const filteredCourts = useMemo(() => {
    const list = currentVenue?.courts || []
    if (selectedSport === 'All') return list
    return list.filter(c => c.sport.toLowerCase() === selectedSport.toLowerCase())
  }, [currentVenue?.courts, selectedSport])

  // Unique sports available at current ground
  const availableSports = useMemo(() => {
    const sports = new Set<string>()
    ;(currentVenue?.courts || []).forEach(c => sports.add(c.sport))
    return ['All', ...Array.from(sports)]
  }, [currentVenue?.courts])

  // Generate 7-day quick date picker items
  const quickDates = useMemo(() => {
    const dates = []
    const today = new Date()
    for (let i = 0; i < 7; i++) {
      const d = addDays(today, i)
      const dayNum = d.getDay() // 0 = Sun, 6 = Sat
      dates.push({
        dateStr: format(d, 'yyyy-MM-dd'),
        dayName: isToday(d) ? 'Today' : isTomorrow(d) ? 'Tomorrow' : format(d, 'EEE'),
        shortDay: format(d, 'EEE'),
        dayNum: format(d, 'dd'),
        monthName: format(d, 'MMM'),
        isWeekend: dayNum === 0 || dayNum === 6
      })
    }
    return dates
  }, [])

  // Time slots definition (6 AM to 11 PM) grouped by period
  const timeSlots = useMemo(() => [
    { id: 't1', slot: "6:00 AM - 7:00 AM", period: 'morning', isPeak: false, label: 'Early Bird' },
    { id: 't2', slot: "7:00 AM - 8:00 AM", period: 'morning', isPeak: false, label: 'Morning' },
    { id: 't3', slot: "8:00 AM - 9:00 AM", period: 'morning', isPeak: false, label: 'Morning' },
    { id: 't4', slot: "9:00 AM - 10:00 AM", period: 'morning', isPeak: false, label: 'Morning' },
    { id: 't5', slot: "10:00 AM - 11:00 AM", period: 'morning', isPeak: false, label: 'Morning' },
    { id: 't6', slot: "11:00 AM - 12:00 PM", period: 'morning', isPeak: false, label: 'Midday' },
    { id: 't7', slot: "12:00 PM - 1:00 PM", period: 'afternoon', isPeak: false, label: 'Afternoon' },
    { id: 't8', slot: "1:00 PM - 2:00 PM", period: 'afternoon', isPeak: false, label: 'Afternoon' },
    { id: 't9', slot: "2:00 PM - 3:00 PM", period: 'afternoon', isPeak: false, label: 'Afternoon' },
    { id: 't10', slot: "3:00 PM - 4:00 PM", period: 'afternoon', isPeak: false, label: 'Afternoon' },
    { id: 't11', slot: "4:00 PM - 5:00 PM", period: 'afternoon', isPeak: false, label: 'Evening Kickoff' },
    { id: 't12', slot: "5:00 PM - 6:00 PM", period: 'evening', isPeak: true, label: 'Prime Floodlight' },
    { id: 't13', slot: "6:00 PM - 7:00 PM", period: 'evening', isPeak: true, label: 'Prime Floodlight' },
    { id: 't14', slot: "7:00 PM - 8:00 PM", period: 'evening', isPeak: true, label: 'Prime Floodlight' },
    { id: 't15', slot: "8:00 PM - 9:00 PM", period: 'evening', isPeak: true, label: 'Prime Floodlight' },
    { id: 't16', slot: "9:00 PM - 10:00 PM", period: 'evening', isPeak: true, label: 'Night Match' },
    { id: 't17', slot: "10:00 PM - 11:00 PM", period: 'evening', isPeak: false, label: 'Late Night' }
  ], [])

  // Filtered slots by period
  const displayedSlots = useMemo(() => {
    if (timeFilterPeriod === 'all') return timeSlots
    return timeSlots.filter(s => s.period === timeFilterPeriod)
  }, [timeSlots, timeFilterPeriod])

  // Calculate pricing
  const totalPricing = useMemo(() => {
    let total = 0
    selectedSlots.forEach(s => {
      const slotDef = timeSlots.find(t => t.slot === s)
      const isPeak = slotDef ? slotDef.isPeak : false
      total += isPeak ? selectedCourt.pricePeak : selectedCourt.priceOffPeak
    })
    const perSlotAdvance = currentVenue?.tokenAdvanceAmount || 200
    const tokenAdvance = Math.min(total, perSlotAdvance * (selectedSlots.length || 1))
    const remainingAtVenue = Math.max(0, total - tokenAdvance)
    return {
      total,
      tokenAdvance,
      remainingAtVenue
    }
  }, [selectedSlots, selectedCourt, timeSlots, currentVenue?.tokenAdvanceAmount])

  // Handle slot selection
  const handleToggleSlot = (slotStr: string, isBooked: boolean) => {
    if (isBooked) return
    setSelectedSlots(prev => 
      prev.includes(slotStr) ? prev.filter(s => s !== slotStr) : [...prev, slotStr]
    )
  }

  // Format 12-hour time helper
  const formatTime12h = (t: string) => {
    if (!t) return ''
    if (t.includes('AM') || t.includes('PM')) return t
    const [h, m] = t.split(':').map(Number)
    if (isNaN(h)) return t
    const period = h >= 12 ? 'PM' : 'AM'
    const hour12 = h % 12 || 12
    return `${hour12}:${(m || 0).toString().padStart(2, '0')} ${period}`
  }

  // Copy shareable booking link
  const handleCopyLink = () => {
    const link = `${window.location.origin}/book/${currentVenue?.slug || 'turfigo-anna-nagar'}`
    navigator.clipboard.writeText(link)
    setCopiedLink(true)
    toast.success("Public booking link copied to clipboard!")
    setTimeout(() => setCopiedLink(false), 2000)
  }

  // Handle Booking Submission: a real booking, saved on the server and locked against double-booking
  const handleConfirmReservation = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!playerName.trim()) { toast.error("Please enter your name"); return }
    if (!playerPhone.trim() || playerPhone.replace(/\D/g, '').length < 10) { toast.error("Please enter a valid 10-digit mobile number"); return }
    if (selectedSlots.length === 0) { toast.error("Please select at least one available slot"); return }
    if (!platformTurf) { toast.error("Online booking isn't open for this venue yet. Please contact the venue."); return }
    for (const slot of selectedSlots) {
      if (isSlotTaken(selectedCourt.name, selectedDate, slot)) { toast.error(`Slot ${slot} was just booked by another player. Please choose a different slot.`); return }
    }

    setIsProcessing(true)
    const v = await verifyBooker(playerPhone, playerOtp, playerName.trim())
    if (!v.ok) { setIsProcessing(false); toast.error(v.error ?? 'Could not verify your number'); return }
    const hours = selectedSlots.flatMap(sl => parseSlotString(sl))
    const r = await createLinkBooking({ turfId: platformTurf.id, courtName: selectedCourt.name, date: selectedDate, hours, payOption: paymentOption, customerName: playerName.trim() })
    setIsProcessing(false)
    if (!r.ok || !r.booking) { void platform.hydrate(); toast.error(r.error ?? 'Could not confirm the booking. Please try again.'); return }

    const pb = r.booking
    setConfirmedBooking({
      id: pb.id,
      bookingId: pb.code,
      locationId: currentVenue.id,
      locationName: platformTurf.name,
      customerName: pb.customerName,
      customerPhone: pb.customerPhone,
      sport: pb.sport,
      courtName: pb.courtName,
      date: pb.date,
      timeSlot: pb.hours.map(slotLabel).join(', '),
      duration: 60 * pb.hours.length,
      amount: pb.amount,
      advancePaid: pb.onlinePaid,
      remainingBalance: pb.payAtVenue,
      paymentStatus: pb.payAtVenue === 0 ? 'paid' : 'partial',
      paymentMethod: 'Online',
      status: 'confirmed',
      bookedVia: 'public_link',
      createdAt: pb.createdAt,
    })
    setIsCheckoutOpen(false)
    setSelectedSlots([])
    setPlayerOtp('')
    void platform.hydrate()
    toast.success("Slot Confirmed! Your digital booking ticket is ready.")
  }

  // Sport Icon/Emoji Helper
  const getSportEmoji = (sport: string) => {
    switch (sport.toLowerCase()) {
      case 'football': return '⚽'
      case 'cricket': return '🏏'
      case 'badminton': return '🏸'
      case 'basketball': return '🏀'
      case 'tennis': return '🎾'
      default: return '🏅'
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/80 dark:bg-background text-foreground antialiased selection:bg-primary/20 pb-36">
      
      {/* 1. TOP NAVBAR / BRAND STRIP */}
      <header className="sticky top-0 z-30 bg-card/95 backdrop-blur-md border-b border-border/70 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center font-black text-white text-lg shadow-sm tracking-tighter">
              T
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-foreground text-base tracking-tight">Turfigo</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800">
                  <ShieldCheck size={12} className="text-blue-600 dark:text-blue-400" />
                  Verified Arena
                </span>
              </div>
              <p className="text-xs text-muted-foreground hidden sm:block">Instant Slot Booking & WhatsApp Digital Pass</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="gap-1.5 text-xs h-9 rounded-xl border-border/80 font-medium hover:bg-muted/60"
            >
              {copiedLink ? <Check size={14} className="text-emerald-600" /> : <Share2 size={14} />}
              <span className="hidden sm:inline">{copiedLink ? 'Link Copied' : 'Share Arena'}</span>
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => window.location.href = '/'}
              className="text-xs h-9 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-primary dark:hover:bg-primary/90 font-semibold px-3.5 shadow-xs"
            >
              Turf Owner Login
            </Button>
          </div>
        </div>
      </header>

      {/* 2. VENUE SHOWCASE & GROUND SWITCHER HERO */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-4">
        
        {/* Ground Selector Tabs (When multiple grounds exist) */}
        {locations.length > 1 && (
          <div className="flex items-center justify-between bg-card border border-border/80 rounded-2xl p-2 shadow-xs flex-wrap gap-2">
            <div className="flex items-center gap-2 pl-2 text-xs font-bold text-muted-foreground">
              <MapPin size={14} className="text-primary" />
              <span>Select Venue Branch:</span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 max-w-full">
              {locations.map(loc => {
                const isCurrent = selectedLocationId === loc.id
                return (
                  <button
                    key={loc.id}
                    onClick={() => setSelectedLocationId(loc.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
                      isCurrent
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>{loc.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                      isCurrent ? 'bg-white/20 text-white' : 'bg-background text-muted-foreground'
                    }`}>
                      {(loc.courts || []).length} Courts
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Hero Venue Details Card */}
        <div className="bg-gradient-to-br from-card via-card to-blue-50/20 dark:to-blue-950/10 border border-border/80 rounded-3xl p-5 sm:p-7 shadow-xs relative overflow-hidden">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-6">
            
            {/* Left Venue Summary */}
            <div className="space-y-3.5 flex-1 min-w-0">
              {/* Trust Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-2.5 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Instant Confirmation
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 dark:border-amber-800 px-2.5 py-1 rounded-full">
                  ⚡ ₹{currentVenue?.tokenAdvanceAmount || 200} Token Advance Hold
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-muted text-muted-foreground px-2.5 py-1 rounded-full border border-border/60">
                  <Star size={12} className="text-amber-500 fill-amber-500" />
                  4.9 Rating (140+ Matches)
                </span>
              </div>

              {/* Venue Name & Address */}
              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
                  {currentVenue.name}
                </h1>
                <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs sm:text-sm text-muted-foreground mt-2">
                  <span className="flex items-center gap-1.5 font-medium text-foreground">
                    <MapPin size={15} className="text-primary flex-shrink-0" />
                    <span>{currentVenue.address}</span>
                  </span>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(currentVenue.name + ' ' + currentVenue.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline font-bold text-xs"
                  >
                    <span>Directions</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>

              {/* Operating Hours & Contact */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-muted-foreground pt-1 border-t border-border/50">
                <span className="flex items-center gap-1.5 font-medium">
                  <Clock size={14} className="text-primary" />
                  <span>Hours: <strong className="text-foreground">{formatTime12h(currentVenue.openTime)} – {formatTime12h(currentVenue.closeTime)}</strong></span>
                </span>
                <span className="text-border">•</span>
                <a 
                  href={`tel:${currentVenue.phone.replace(/\s+/g, '')}`} 
                  className="flex items-center gap-1.5 text-foreground hover:text-primary transition-colors font-semibold"
                >
                  <Phone size={14} className="text-primary" />
                  <span>{currentVenue.phone}</span>
                </a>
              </div>

              {/* Amenities Pills */}
              <div className="pt-2">
                <div className="flex flex-wrap gap-1.5">
                  {(currentVenue?.amenities || []).map(amenity => (
                    <span 
                      key={amenity} 
                      className="inline-flex items-center gap-1 text-[11px] font-medium bg-muted/50 hover:bg-muted text-muted-foreground px-2.5 py-1 rounded-lg border border-border/50 transition-colors"
                    >
                      <Check size={11} className="text-primary" />
                      <span>{amenity}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Booking Value Box */}
            <div className="w-full lg:w-72 bg-card border border-border rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xs relative overflow-hidden flex-shrink-0">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-xl pointer-events-none" />
              
              <div className="space-y-2 relative">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary">Turfigo Player Pass</span>
                  <Badge variant="outline" className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200">
                    Verified
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Lock your favorite match slot with a <strong>₹{currentVenue?.tokenAdvanceAmount || 200} token advance</strong>. Pay remaining balance directly at the turf counter via Cash or UPI.
                </p>
              </div>

              <div className="pt-4 border-t border-border/80 mt-4 relative">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-muted-foreground font-medium">Slots Starting At</span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-foreground">
                      ₹{(currentVenue?.courts && currentVenue.courts.length > 0) ? Math.min(...currentVenue.courts.map(c => c.priceOffPeak)) : 600}
                    </span>
                    <span className="text-xs text-muted-foreground font-medium"> /hour</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. MAIN INTERACTIVE BOOKING FLOW */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        
        {/* STEP 1: SPORT & COURT SELECTION */}
        <section className="bg-card border border-border/80 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground font-black text-xs flex items-center justify-center shadow-xs">
                  1
                </span>
                <h2 className="text-xl font-extrabold text-foreground tracking-tight">
                  Select Sport & Court
                </h2>
              </div>
              <p className="text-xs text-muted-foreground mt-1 ml-9">
                Choose your game and select the preferred pitch or playing surface.
              </p>
            </div>

            {/* Sport Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              {availableSports.map(sport => {
                const isSelected = selectedSport.toLowerCase() === sport.toLowerCase()
                return (
                  <button
                    key={sport}
                    onClick={() => setSelectedSport(sport)}
                    className={`px-3.5 py-1.5 text-xs rounded-xl font-bold transition-all flex items-center gap-1.5 flex-shrink-0 ${
                      isSelected 
                        ? 'bg-primary text-primary-foreground shadow-xs' 
                        : 'bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/50'
                    }`}
                  >
                    <span>{getSportEmoji(sport)}</span>
                    <span>{sport}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Court Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCourts.map(court => {
              const isSelected = selectedCourt.id === court.id
              return (
                <div
                  key={court.id}
                  onClick={() => {
                    setSelectedCourt(court)
                    setSelectedSlots([]) // reset slot selection on court change
                  }}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all relative flex flex-col justify-between ${
                    isSelected 
                      ? 'border-primary bg-primary/5 dark:bg-primary/10 shadow-md ring-2 ring-primary/20' 
                      : 'border-border/80 bg-card hover:border-primary/40 hover:shadow-xs'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{getSportEmoji(court.sport)}</span>
                        <div>
                          <h3 className="font-extrabold text-base text-foreground flex items-center gap-1.5">
                            {court.name}
                          </h3>
                          <span className="text-xs text-muted-foreground font-medium">{court.type}</span>
                        </div>
                      </div>

                      {/* Selected Radio / Check Indicator */}
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs transition-colors flex-shrink-0 ${
                        isSelected 
                          ? 'bg-primary text-primary-foreground shadow-xs' 
                          : 'border border-border/80 bg-muted/30'
                      }`}>
                        {isSelected ? <Check size={14} strokeWidth={3} /> : null}
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {(court as { description?: string }).description || 'Championship turf with shock-absorbent cushioning and player dugouts.'}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
                      <Users size={14} className="text-primary" />
                      <span>Up to {court.capacity} players</span>
                    </span>
                    <div className="text-right">
                      <span className="font-extrabold text-foreground text-sm">₹{court.priceOffPeak}</span>
                      <span className="text-[11px] text-muted-foreground"> – ₹{court.pricePeak}/hr</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* STEP 2: CHOOSE RESERVATION DATE */}
        <section className="bg-card border border-border/80 rounded-3xl p-5 sm:p-7 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground font-black text-xs flex items-center justify-center shadow-xs">
                  2
                </span>
                <h2 className="text-xl font-extrabold text-foreground tracking-tight">
                  Choose Reservation Date
                </h2>
              </div>
              <p className="text-xs text-muted-foreground mt-1 ml-9">
                Book for today, tomorrow, or up to 7 days in advance.
              </p>
            </div>

            <div className="text-xs font-bold text-primary flex items-center gap-1.5 ml-9 sm:ml-0 bg-primary/10 px-3 py-1.5 rounded-xl border border-primary/20">
              <CalendarIcon size={14} />
              <span>{format(parseISO(selectedDate), 'EEEE, MMMM d, yyyy')}</span>
            </div>
          </div>

          {/* 7-Day Date Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 pt-2">
            {quickDates.map((item) => {
              const isSelected = selectedDate === item.dateStr
              return (
                <button
                  key={item.dateStr}
                  onClick={() => {
                    setSelectedDate(item.dateStr)
                    setSelectedSlots([]) // reset slot selection on date change
                  }}
                  className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 text-center transition-all relative ${
                    isSelected 
                      ? 'border-primary bg-primary text-primary-foreground shadow-md ring-2 ring-primary/20' 
                      : 'border-border/80 bg-card hover:bg-muted/40 hover:border-primary/30 text-foreground'
                  }`}
                >
                  <span className={`text-[11px] font-extrabold uppercase tracking-wider ${
                    isSelected ? 'text-primary-foreground' : 'text-muted-foreground'
                  }`}>
                    {item.dayName}
                  </span>
                  
                  <span className="text-2xl font-black mt-1 tracking-tight">
                    {item.dayNum}
                  </span>
                  
                  <span className={`text-[11px] font-semibold mt-0.5 ${
                    isSelected ? 'text-primary-foreground/90' : 'text-muted-foreground'
                  }`}>
                    {item.monthName}
                  </span>

                  {item.isWeekend && !isSelected && (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-500" title="Weekend Slots" />
                  )}
                </button>
              )
            })}
          </div>
        </section>

        {/* STEP 3: AVAILABLE TIME SLOTS */}
        <section className="bg-card border border-border/80 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground font-black text-xs flex items-center justify-center shadow-xs">
                  3
                </span>
                <h2 className="text-xl font-extrabold text-foreground tracking-tight">
                  Select Time Slots — <span className="text-primary">{selectedCourt.name}</span>
                </h2>
              </div>
              <p className="text-xs text-muted-foreground mt-1 ml-9">
                Select 1 hour or click multiple slots for consecutive playtime.
              </p>
            </div>

            {/* Time of Day Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 ml-9 lg:ml-0">
              <button
                onClick={() => setTimeFilterPeriod('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  timeFilterPeriod === 'all' 
                    ? 'bg-slate-900 text-white dark:bg-primary dark:text-primary-foreground shadow-xs' 
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                }`}
              >
                All Day ({timeSlots.length})
              </button>
              <button
                onClick={() => setTimeFilterPeriod('morning')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  timeFilterPeriod === 'morning' 
                    ? 'bg-slate-900 text-white dark:bg-primary dark:text-primary-foreground shadow-xs' 
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                }`}
              >
                <Sunrise size={13} className="text-amber-500" />
                <span>Morning</span>
              </button>
              <button
                onClick={() => setTimeFilterPeriod('afternoon')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  timeFilterPeriod === 'afternoon' 
                    ? 'bg-slate-900 text-white dark:bg-primary dark:text-primary-foreground shadow-xs' 
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                }`}
              >
                <Sun size={13} className="text-yellow-500" />
                <span>Afternoon</span>
              </button>
              <button
                onClick={() => setTimeFilterPeriod('evening')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                  timeFilterPeriod === 'evening' 
                    ? 'bg-slate-900 text-white dark:bg-primary dark:text-primary-foreground shadow-xs' 
                    : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                }`}
              >
                <Moon size={13} className="text-indigo-500" />
                <span>Evening & Lights</span>
              </button>
            </div>
          </div>

          {/* Slot Legend Indicator */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1 pb-1 border-b border-border/50">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-card border border-border shadow-xs" />
              <span>Available</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-amber-500/15 border border-amber-500/50" />
              <span className="text-amber-700 dark:text-amber-400 font-semibold">⚡ Prime Floodlights</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-primary text-white flex items-center justify-center text-[10px]">✓</span>
              <span className="text-primary font-bold">Selected</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-muted/80 border border-muted opacity-60" />
              <span>Booked</span>
            </span>
          </div>

          {/* Time Slots Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
            {displayedSlots.map(({ slot, isPeak, label }) => {
              const isBooked = isSlotTaken(selectedCourt.name, selectedDate, slot)
              const isSelected = selectedSlots.includes(slot)
              const rate = isPeak ? selectedCourt.pricePeak : selectedCourt.priceOffPeak

              return (
                <button
                  key={slot}
                  disabled={isBooked}
                  onClick={() => handleToggleSlot(slot, isBooked)}
                  className={`relative p-3.5 rounded-2xl border-2 text-left flex flex-col justify-between transition-all ${
                    isBooked 
                      ? 'bg-muted/40 border-border/40 text-muted-foreground/60 cursor-not-allowed opacity-50' 
                      : isSelected 
                        ? 'bg-primary text-primary-foreground border-primary shadow-md ring-2 ring-primary/20 scale-[1.01]' 
                        : isPeak 
                          ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50 hover:border-amber-400 hover:shadow-xs' 
                          : 'bg-card border-border/80 hover:border-primary/50 hover:bg-muted/20 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <span className="font-extrabold text-xs sm:text-sm tracking-tight">{slot}</span>
                    {isBooked ? (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                        Booked
                      </span>
                    ) : isPeak ? (
                      <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded-full font-bold flex items-center gap-0.5 ${
                        isSelected 
                          ? 'bg-white/20 text-white' 
                          : 'bg-amber-500/20 text-amber-700 dark:text-amber-400'
                      }`}>
                        <Flame size={10} /> Prime
                      </span>
                    ) : isSelected ? (
                      <span className="w-5 h-5 rounded-full bg-white text-primary flex items-center justify-center font-bold text-xs shadow-xs">
                        ✓
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-baseline justify-between pt-2 border-t border-current/10">
                    <span className={`font-black text-sm ${isSelected ? 'text-primary-foreground' : 'text-foreground'}`}>
                      {isBooked ? 'Unavailable' : `₹${rate}`}
                    </span>
                    {!isBooked && (
                      <span className={`text-[11px] font-medium ${isSelected ? 'text-primary-foreground/90' : 'text-muted-foreground'}`}>
                        1 Hour Match
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </section>

      </main>

      {/* 4. HIGH-CONVERSION STICKY CHECKOUT BAR */}
      <AnimatePresence>
        {selectedSlots.length > 0 && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-xl border-t border-border shadow-2xl p-4"
          >
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4">
              
              {/* Left Slot Details */}
              <div className="flex items-center justify-between w-full md:w-auto gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-primary/10 text-primary border-primary/20 font-bold text-xs">
                      {selectedCourt.name} ({selectedCourt.sport})
                    </Badge>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {selectedSlots.length} slot{selectedSlots.length > 1 ? 's' : ''} selected
                    </span>
                  </div>
                  <p className="text-xs text-foreground font-semibold truncate max-w-sm">
                    {selectedSlots.join(', ')} • {format(parseISO(selectedDate), 'EEE, MMM d')}
                  </p>
                </div>

                {/* Mobile Hold Countdown */}
                <div className="flex md:hidden items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 text-amber-700 dark:text-amber-400 rounded-xl text-xs font-mono font-bold">
                  <Clock size={12} />
                  <span>{Math.floor(holdSeconds / 60)}:{(holdSeconds % 60).toString().padStart(2, '0')}</span>
                </div>
              </div>

              {/* Right Financial Breakdown & CTA */}
              <div className="flex items-center justify-between w-full md:w-auto gap-5">
                
                {/* Desktop Hold Countdown */}
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 text-amber-700 dark:text-amber-400 rounded-xl text-xs font-mono font-bold border border-amber-500/20">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span>Held for: {Math.floor(holdSeconds / 60)}:{(holdSeconds % 60).toString().padStart(2, '0')}</span>
                </div>

                {/* Total / Token Advance Breakup */}
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">
                    Total: <strong className="text-foreground">₹{totalPricing.total}</strong>
                  </div>
                  <div className="text-sm sm:text-base font-extrabold text-foreground">
                    Pay Now Advance: <span className="text-primary font-black text-lg">₹{totalPricing.tokenAdvance}</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    (₹{totalPricing.remainingAtVenue} balance at venue)
                  </div>
                </div>

                <Button
                  onClick={() => setIsCheckoutOpen(true)}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 sm:px-8 h-12 rounded-xl text-sm gap-2 shadow-lg hover:shadow-primary/25 transition-all flex-shrink-0"
                >
                  <span>Proceed to Book</span>
                  <ArrowRight size={16} />
                </Button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. CHECKOUT DRAWER / MODAL */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card border border-border rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-border/80 flex items-center justify-between bg-muted/20">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                    <Lock size={16} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-lg text-foreground tracking-tight">Confirm Reservation</h3>
                    <p className="text-xs text-muted-foreground">{currentVenue.name} • {selectedCourt.name}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsCheckoutOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted font-bold transition-colors"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleConfirmReservation} className="p-6 overflow-y-auto space-y-4 flex-1">
                
                {/* Match Summary Strip */}
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">Turf & Sport:</span>
                    <span className="font-bold text-foreground">{selectedCourt.name} ({selectedCourt.sport})</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">Match Date:</span>
                    <span className="font-bold text-foreground">{format(parseISO(selectedDate), 'EEEE, MMMM d, yyyy')}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">Selected Slots:</span>
                    <span className="font-bold text-foreground">{selectedSlots.join(', ')} ({selectedSlots.length} Hour{selectedSlots.length > 1 ? 's' : ''})</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-primary/15 text-sm">
                    <span className="text-muted-foreground font-semibold">Total Slot Fee:</span>
                    <span className="font-black text-foreground text-base">₹{totalPricing.total}</span>
                  </div>
                </div>

                {/* Player Information Inputs */}
                <div className="space-y-3.5 pt-1">
                  <div>
                    <label className="text-xs font-bold text-foreground block mb-1.5">
                      Player Full Name <span className="text-red-500">*</span>
                    </label>
                    <Input
                      placeholder="e.g. Karthik Narayanan"
                      value={playerName}
                      onChange={e => setPlayerName(e.target.value)}
                      required
                      className="h-11 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-foreground block mb-1.5">
                      WhatsApp Mobile Number <span className="text-red-500">*</span>
                      <span className="text-[11px] font-normal text-muted-foreground ml-1">(Digital pass will be sent here)</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">+91</span>
                      <Input
                        type="tel"
                        maxLength={10}
                        placeholder="98402 11223"
                        value={playerPhone}
                        onChange={e => setPlayerPhone(e.target.value.replace(/\D/g, ''))}
                        required
                        className="pl-12 h-11 rounded-xl text-sm font-semibold tracking-wide"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-foreground block mb-1.5">
                      Verification code (OTP) <span className="text-red-500">*</span>
                      <span className="text-[11px] font-normal text-muted-foreground ml-1">Confirms this number is yours</span>
                    </label>
                    <Input
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="6-digit code"
                      value={playerOtp}
                      onChange={e => setPlayerOtp(e.target.value.replace(/\D/g, ''))}
                      className="h-11 rounded-xl text-sm font-semibold tracking-widest"
                      aria-label="OTP"
                    />
                    <p className="text-[11px] text-muted-foreground mt-1">SMS delivery is being connected. For now use the demo code 123456.</p>
                  </div>
                </div>

                {/* Payment Option Selector */}
                <div className="pt-2 border-t border-border/80 space-y-2.5">
                  <label className="text-xs font-extrabold text-foreground block">
                    Choose Advance Mode
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentOption('advance')}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                        paymentOption === 'advance' 
                          ? 'border-primary bg-primary/10 ring-2 ring-primary/20 shadow-xs' 
                          : 'border-border/80 bg-card hover:bg-muted/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-foreground">Token Advance</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 rounded-full">
                          Recommended
                        </span>
                      </div>
                      <p className="text-lg font-black text-primary mt-1">₹{totalPricing.tokenAdvance}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">Pay ₹{totalPricing.remainingAtVenue} balance at venue (Cash/UPI)</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentOption('full')}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                        paymentOption === 'full' 
                          ? 'border-primary bg-primary/10 ring-2 ring-primary/20 shadow-xs' 
                          : 'border-border/80 bg-card hover:bg-muted/40'
                      }`}
                    >
                      <span className="text-xs font-bold text-foreground">100% Full Payment</span>
                      <p className="text-lg font-black text-primary mt-1">₹{totalPricing.total}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">Zero counter balance on match arrival</p>
                    </button>
                  </div>
                </div>

                {/* Simulated UPI Channel Strip */}
                <div className="p-3.5 bg-muted/40 border border-border/70 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground flex items-center gap-1.5">
                      <CreditCard size={14} className="text-primary" />
                      <span>Instant UPI Payment</span>
                    </span>
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <ShieldCheck size={13} />
                      Zero Convenience Fee
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="px-3 py-1 bg-card rounded-lg border text-xs font-bold text-foreground shadow-2xs">Google Pay</span>
                    <span className="px-3 py-1 bg-card rounded-lg border text-xs font-bold text-foreground shadow-2xs">PhonePe</span>
                    <span className="px-3 py-1 bg-card rounded-lg border text-xs font-bold text-foreground shadow-2xs">Paytm UPI</span>
                    <span className="px-3 py-1 bg-card rounded-lg border text-xs font-bold text-foreground shadow-2xs">BHIM</span>
                  </div>
                </div>

                {/* Submit Action */}
                <div className="pt-2 space-y-2">
                  <Button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-12 text-sm rounded-xl shadow-lg"
                  >
                    {isProcessing ? (
                      <span className="flex items-center gap-2">
                        <RotateCcw className="animate-spin" size={16} /> Confirming Reservation & Locking Slot...
                      </span>
                    ) : (
                      `Pay ₹${paymentOption === 'advance' ? totalPricing.tokenAdvance : totalPricing.total} & Confirm Booking`
                    )}
                  </Button>
                  <p className="text-[11px] text-center text-muted-foreground">
                    🔒 Instant slot hold synced in real-time with groundskeeper and calendar counter.
                  </p>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. CONFIRMATION & DIGITAL PASS MODAL */}
      <AnimatePresence>
        {confirmedBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card border border-border rounded-3xl w-full max-w-md shadow-2xl overflow-hidden p-6 text-center space-y-4"
            >
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 size={36} />
              </div>

              <div>
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs px-3 py-1 rounded-full font-bold mb-1.5">
                  RESERVATION CONFIRMED
                </span>
                <h3 className="text-2xl font-black text-foreground tracking-tight">Your Slot is Locked!</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Booking ID: <strong className="font-mono text-foreground">{confirmedBooking.bookingId}</strong></p>
              </div>

              {/* Digital Pass Card */}
              <div className="bg-muted/30 border border-border/80 rounded-2xl p-4 text-left space-y-2.5 text-xs relative">
                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                  <span className="text-muted-foreground font-medium">Turf Venue:</span>
                  <span className="font-bold text-foreground">{confirmedBooking.locationName || currentVenue.name}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                  <span className="text-muted-foreground font-medium">Court & Sport:</span>
                  <span className="font-bold text-foreground">{confirmedBooking.courtName} ({confirmedBooking.sport})</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                  <span className="text-muted-foreground font-medium">Date:</span>
                  <span className="font-bold text-foreground">{format(parseISO(confirmedBooking.date), 'EEEE, MMMM dd, yyyy')}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                  <span className="text-muted-foreground font-medium">Time Slot:</span>
                  <span className="font-bold text-foreground">{confirmedBooking.timeSlot}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-border/60">
                  <span className="text-muted-foreground font-medium">Booked For:</span>
                  <span className="font-bold text-foreground">{confirmedBooking.customerName} ({confirmedBooking.customerPhone})</span>
                </div>
                <div className="flex justify-between items-center pt-1 text-sm">
                  <span className="text-muted-foreground font-semibold">Advance Paid:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{confirmedBooking.advancePaid} (Confirmed)</span>
                </div>
                {confirmedBooking.remainingBalance > 0 && (
                  <div className="flex justify-between items-center text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 p-2.5 rounded-xl border border-amber-500/30">
                    <span>Balance Due at Turf:</span>
                    <span>₹{confirmedBooking.remainingBalance} (Cash / Counter UPI)</span>
                  </div>
                )}
              </div>

              <div className="space-y-2.5 pt-2">
                <Button
                  onClick={() => {
                    const url = getWhatsAppShareLink(confirmedBooking)
                    window.open(url, '_blank')
                    toast.success("WhatsApp pass opened!")
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold gap-2 h-12 rounded-xl text-sm shadow-md"
                >
                  <MessageCircle size={18} /> Share Digital Pass on WhatsApp
                </Button>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      const query = encodeURIComponent(`${currentVenue.name} ${currentVenue.address}`)
                      window.open(`https://maps.google.com/?q=${query}`, '_blank')
                    }}
                    className="flex-1 h-10 text-xs font-semibold rounded-xl gap-1.5"
                  >
                    <Navigation size={13} />
                    <span>Get Directions</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setConfirmedBooking(null)}
                    className="flex-1 h-10 text-xs font-semibold rounded-xl"
                  >
                    Book Another Slot
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  )
}
