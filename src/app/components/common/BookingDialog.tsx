import React, { useState } from 'react'
import { 
  Calendar as CalendarIcon, 
  User,
  Phone,
  Mail,
  CreditCard,
  FileText,
  Clock,
  ShieldAlert
} from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import { Textarea } from '../ui/textarea'
import { format } from 'date-fns'
import { useTurfigoStore } from '../../context/TurfigoStore'
import { toast } from 'sonner'

interface BookingDialogProps {
  isOpen: boolean
  onClose: () => void
  selectedTurf?: any
}

export const BookingDialog: React.FC<BookingDialogProps> = ({ isOpen, onClose }) => {
  const { venue, locationCourts, activeVenue, addBooking, checkSlotConflict } = useTurfigoStore()

  const availableCourts = React.useMemo(() => {
    if (locationCourts && locationCourts.length > 0) return locationCourts
    if (venue?.courts && venue.courts.length > 0) return venue.courts
    return [
      { id: 1, name: 'Court A', sport: 'Football', type: 'Turf', capacity: 14, priceOffPeak: 800, pricePeak: 1200, status: 'Active' as const, description: 'Standard Turf' }
    ]
  }, [locationCourts, venue?.courts])

  const [booking, setBooking] = useState({
    courtName: availableCourts[0]?.name || 'Court A',
    sport: availableCourts[0]?.sport || 'Football',
    customerName: '',
    phone: '',
    email: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    timeSlot: '6:00 PM - 7:00 PM',
    amount: 1400,
    advancePaid: 200,
    paymentMethod: 'UPI' as 'UPI' | 'Cash' | 'Card',
    notes: ''
  })
  
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Keep court selection synced with available courts for active location
  React.useEffect(() => {
    if (availableCourts.length > 0 && !availableCourts.some(c => c.name === booking.courtName)) {
      setBooking(prev => ({
        ...prev,
        courtName: availableCourts[0].name,
        sport: availableCourts[0].sport
      }))
    }
  }, [availableCourts])

  // Update amount when court or timeslot changes
  const handleCourtChange = (courtName: string) => {
    const foundCourt = availableCourts.find(c => c.name === courtName)
    const isPeak = booking.timeSlot.includes('PM') && parseInt(booking.timeSlot) >= 5
    const amount = foundCourt ? (isPeak ? foundCourt.pricePeak : foundCourt.priceOffPeak) : 1000
    setBooking(prev => ({
      ...prev,
      courtName,
      sport: foundCourt?.sport || 'Football',
      amount,
      advancePaid: Math.min(amount, 200)
    }))
  }

  // Handle slot change
  const handleSlotChange = (timeSlot: string) => {
    const isPeak = timeSlot.includes('PM') && !timeSlot.startsWith('12:')
    const foundCourt = availableCourts.find(c => c.name === booking.courtName)
    const amount = foundCourt ? (isPeak ? foundCourt.pricePeak : foundCourt.priceOffPeak) : 1000
    setBooking(prev => ({
      ...prev,
      timeSlot,
      amount,
      advancePaid: Math.min(amount, 200)
    }))
  }

  // Validate booking form
  const validateBookingForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!booking.customerName.trim()) {
      newErrors.customerName = 'Customer name is required'
    }
    
    const cleanPhone = booking.phone.replace(/\D/g, '')
    if (!cleanPhone || cleanPhone.length < 10) {
      newErrors.phone = 'Please enter a valid 10-digit mobile number'
    }
    
    if (!booking.date) {
      newErrors.date = 'Date is required'
    }
    
    if (!booking.timeSlot) {
      newErrors.timeSlot = 'Time slot is required'
    }

    if (booking.amount <= 0) {
      newErrors.amount = 'Valid amount is required'
    }

    // Check slot conflict
    if (checkSlotConflict(booking.courtName, booking.date, booking.timeSlot)) {
      newErrors.timeSlot = `Slot is already booked for ${booking.courtName} on this date`
    }
    
    return newErrors
  }

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const validationErrors = validateBookingForm()
    setErrors(validationErrors)
    
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    const remainingBalance = Math.max(0, booking.amount - booking.advancePaid)
    const paymentStatus = remainingBalance === 0 ? 'paid' : (booking.advancePaid > 0 ? 'partial' : 'pending')

    addBooking({
      customerName: booking.customerName.trim(),
      customerPhone: booking.phone.trim(),
      customerEmail: booking.email.trim() || undefined,
      sport: booking.sport,
      courtName: booking.courtName,
      date: booking.date,
      timeSlot: booking.timeSlot,
      duration: 60,
      amount: Number(booking.amount),
      advancePaid: Number(booking.advancePaid),
      remainingBalance,
      paymentStatus,
      paymentMethod: booking.paymentMethod,
      status: 'confirmed',
      bookedVia: 'staff_counter',
      notes: booking.notes.trim() || undefined
    })

    toast.success(`Booking created successfully for ${booking.courtName}!`)
    
    // Reset form and close dialog
    setBooking({
      courtName: availableCourts[0]?.name || 'Court A',
      sport: availableCourts[0]?.sport || 'Football',
      customerName: '',
      phone: '',
      email: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      timeSlot: '6:00 PM - 7:00 PM',
      amount: 1400,
      advancePaid: 200,
      paymentMethod: 'UPI',
      notes: ''
    })
    setErrors({})
    onClose()
  }

  const standardTimeSlots = [
    "6:00 AM - 7:00 AM", "7:00 AM - 8:00 AM", "8:00 AM - 9:00 AM", "9:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM", "11:00 AM - 12:00 PM", "12:00 PM - 1:00 PM", "1:00 PM - 2:00 PM",
    "2:00 PM - 3:00 PM", "3:00 PM - 4:00 PM", "4:00 PM - 5:00 PM", "5:00 PM - 6:00 PM",
    "6:00 PM - 7:00 PM", "7:00 PM - 8:00 PM", "8:00 PM - 9:00 PM", "9:00 PM - 10:00 PM", "10:00 PM - 11:00 PM"
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-xl font-bold text-foreground">
            + Create New Turf Reservation
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Staff counter booking with automatic slot conflict check and CRM sync.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Court & Date Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Select Court <span className="text-red-500">*</span></Label>
              <Select value={booking.courtName} onValueChange={handleCourtChange}>
                <SelectTrigger className="h-10 text-xs">
                  <SelectValue placeholder="Choose court" />
                </SelectTrigger>
                <SelectContent>
                  {availableCourts.map(c => (
                    <SelectItem key={c.id} value={c.name} className="text-xs">
                      {c.name} ({c.sport}) - ₹{c.pricePeak}/hr
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Date <span className="text-red-500">*</span></Label>
              <Input
                type="date"
                value={booking.date}
                onChange={e => setBooking(prev => ({ ...prev, date: e.target.value }))}
                className="h-10 text-xs"
                required
              />
            </div>
          </div>

          {/* Time Slot Selection */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Time Slot <span className="text-red-500">*</span></Label>
            <Select value={booking.timeSlot} onValueChange={handleSlotChange}>
              <SelectTrigger className={`h-10 text-xs ${errors.timeSlot ? 'border-red-500 ring-1 ring-red-500' : ''}`}>
                <SelectValue placeholder="Choose time slot" />
              </SelectTrigger>
              <SelectContent>
                {standardTimeSlots.map(slot => {
                  const isConflict = checkSlotConflict(booking.courtName, booking.date, slot)
                  return (
                    <SelectItem key={slot} value={slot} disabled={isConflict} className="text-xs">
                      {slot} {isConflict ? '(Booked - Conflict)' : ''}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
            {errors.timeSlot && <p className="text-[11px] text-red-500">{errors.timeSlot}</p>}
          </div>

          {/* Customer Name & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Customer Name <span className="text-red-500">*</span></Label>
              <Input
                placeholder="e.g. Vignesh Sundaram"
                value={booking.customerName}
                onChange={e => setBooking(prev => ({ ...prev, customerName: e.target.value }))}
                className={`h-10 text-xs ${errors.customerName ? 'border-red-500' : ''}`}
                required
              />
              {errors.customerName && <p className="text-[11px] text-red-500">{errors.customerName}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Mobile Number <span className="text-red-500">*</span></Label>
              <Input
                placeholder="e.g. 98402 11223"
                value={booking.phone}
                onChange={e => setBooking(prev => ({ ...prev, phone: e.target.value }))}
                className={`h-10 text-xs ${errors.phone ? 'border-red-500' : ''}`}
                required
              />
              {errors.phone && <p className="text-[11px] text-red-500">{errors.phone}</p>}
            </div>
          </div>

          {/* Payment & Token Advance Breakdown */}
          <div className="p-3 bg-muted/40 border border-border rounded-xl space-y-3">
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <Label className="text-[11px] text-muted-foreground block mb-1">Total Fee (₹)</Label>
                <Input
                  type="number"
                  value={booking.amount}
                  onChange={e => setBooking(prev => ({ ...prev, amount: Number(e.target.value) }))}
                  className="h-9 text-xs font-bold"
                />
              </div>

              <div>
                <Label className="text-[11px] text-muted-foreground block mb-1">Advance Paid (₹)</Label>
                <Input
                  type="number"
                  value={booking.advancePaid}
                  onChange={e => setBooking(prev => ({ ...prev, advancePaid: Number(e.target.value) }))}
                  className="h-9 text-xs font-bold text-green-600"
                />
              </div>

              <div>
                <Label className="text-[11px] text-muted-foreground block mb-1">Balance Due (₹)</Label>
                <div className="h-9 flex items-center px-2.5 bg-card border rounded-md font-bold text-amber-600 text-xs">
                  ₹{Math.max(0, booking.amount - booking.advancePaid)}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-border/60 text-xs">
              <span className="text-muted-foreground">Payment Mode:</span>
              <div className="flex items-center gap-1.5">
                {(['UPI', 'Cash', 'Card'] as const).map(mode => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setBooking(prev => ({ ...prev, paymentMethod: mode }))}
                    className={`px-2.5 py-1 text-xs rounded-md font-medium border transition-all ${
                      booking.paymentMethod === mode 
                        ? 'bg-primary text-primary-foreground border-primary' 
                        : 'bg-card text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Special Instructions (Optional)</Label>
            <Input
              placeholder="e.g. Need 1 football & tournament bibs"
              value={booking.notes}
              onChange={e => setBooking(prev => ({ ...prev, notes: e.target.value }))}
              className="h-9 text-xs"
            />
          </div>

          <DialogFooter className="pt-2 gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="h-10 text-xs">
              Cancel
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-10 text-xs">
              Confirm & Book Slot
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
