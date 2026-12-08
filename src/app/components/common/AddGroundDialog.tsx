import React, { useState } from 'react'
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Plus, 
  Check, 
  Sparkles 
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '../ui/dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { useTurfigoStore, CourtItem } from '../../context/TurfigoStore'
import { toast } from 'sonner'

interface AddGroundDialogProps {
  isOpen: boolean
  onClose: () => void
}

const AVAILABLE_AMENITIES = [
  'FIFA Astro Turf',
  'High-Mast Floodlights (1000 Lux)',
  'Air-Conditioned Changing Rooms',
  'Showers & Lockers',
  'RO Purified Water Station',
  'Player Dugouts',
  'Spectator Gallery',
  'Beverage & Snacks Lounge',
  'Dedicated Car & Bike Parking',
  'Equipment Rental (Balls & Bibs)',
  'EV Charging'
]

export const AddGroundDialog: React.FC<AddGroundDialogProps> = ({ isOpen, onClose }) => {
  const { addLocation } = useTurfigoStore()

  const [name, setName] = useState('')
  const [shortName, setShortName] = useState('')
  const [area, setArea] = useState('')
  const [city, setCity] = useState('Chennai')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [openTime, setOpenTime] = useState('06:00')
  const [closeTime, setCloseTime] = useState('23:00')
  const [courtsCount, setCourtsCount] = useState(2)
  const [primarySport, setPrimarySport] = useState('Football')
  const [priceOffPeak, setPriceOffPeak] = useState(800)
  const [pricePeak, setPricePeak] = useState(1300)
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([
    'High-Mast Floodlights (1000 Lux)',
    'RO Purified Water Station',
    'Dedicated Car & Bike Parking'
  ])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    )
  }

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = 'Ground name is required (e.g. Turfigo Arena Velachery)'
    if (!area.trim()) errs.area = 'Area / locality is required (e.g. Velachery)'
    if (!city.trim()) errs.city = 'City is required'
    if (!phone.trim()) {
      errs.phone = 'Contact phone number is required'
    } else if (phone.replace(/[^0-9]/g, '').length < 10) {
      errs.phone = 'Please enter a valid 10-digit phone number'
    }
    if (priceOffPeak <= 0) errs.priceOffPeak = 'Must be greater than 0'
    if (pricePeak <= 0) errs.pricePeak = 'Must be greater than 0'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)
    try {
      // Auto-generate initial courts
      const courtLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']
      const courts: CourtItem[] = Array.from({ length: Math.min(courtsCount, 8) }, (_, i) => ({
        id: i + 1,
        name: `Court ${courtLetters[i] || i + 1}`,
        sport: primarySport,
        type: `${primarySport} Standard Turf`,
        capacity: primarySport === 'Football' ? 14 : primarySport === 'Cricket' ? 16 : 4,
        priceOffPeak: Number(priceOffPeak),
        pricePeak: Number(pricePeak),
        status: 'Active',
        description: `High-quality ${primarySport.toLowerCase()} court with floodlights`
      }))

      const createdSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      const short = shortName.trim() || area.trim()

      const created = addLocation({
        name: name.trim(),
        slug: createdSlug,
        shortName: short,
        area: area.trim(),
        city: city.trim(),
        address: address.trim() || `${area.trim()}, ${city.trim()}`,
        phone: phone.trim(),
        email: email.trim() || `${short.toLowerCase()}@turfigo.com`,
        openTime,
        closeTime,
        tokenAdvanceAmount: 200,
        amenities: selectedAmenities,
        courts
      })

      toast.success(`🎉 New Ground Added!`, {
        description: `"${created.name}" has ${created.courts.length} courts. It appears in the Turfigo player app once approved.`
      })

      // Reset
      setName('')
      setShortName('')
      setArea('')
      setAddress('')
      setPhone('')
      setEmail('')
      setErrors({})
      onClose()
    } catch (err: any) {
      toast.error('Failed to create new ground: ' + (err?.message || 'Unknown error'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[620px] max-h-[92vh] overflow-y-auto p-0">
        <DialogHeader className="p-6 pb-4 bg-muted/30 border-b border-border/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <Building2 size={20} />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-foreground">
                Add New Turf Ground Location
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Register a new sports venue branch with courts, operating hours, and live booking link.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Ground Name & Short Name */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1.5">
              <Label className="text-xs font-semibold">
                Ground Name <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="e.g. Turfigo Arena Velachery"
                value={name}
                onChange={e => {
                  setName(e.target.value)
                  if (errors.name) setErrors(prev => ({ ...prev, name: '' }))
                }}
                className={`h-9 text-xs ${errors.name ? 'border-red-500' : ''}`}
              />
              {errors.name && <p className="text-[11px] text-red-500 font-medium">{errors.name}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Short Label</Label>
              <Input
                placeholder="e.g. Velachery"
                value={shortName}
                onChange={e => setShortName(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          {/* Area, City & Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                Area / Suburb <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="e.g. Velachery Bypass Road"
                value={area}
                onChange={e => {
                  setArea(e.target.value)
                  if (errors.area) setErrors(prev => ({ ...prev, area: '' }))
                }}
                className={`h-9 text-xs ${errors.area ? 'border-red-500' : ''}`}
              />
              {errors.area && <p className="text-[11px] text-red-500 font-medium">{errors.area}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                City <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="e.g. Chennai"
                value={city}
                onChange={e => {
                  setCity(e.target.value)
                  if (errors.city) setErrors(prev => ({ ...prev, city: '' }))
                }}
                className={`h-9 text-xs ${errors.city ? 'border-red-500' : ''}`}
              />
              {errors.city && <p className="text-[11px] text-red-500 font-medium">{errors.city}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Full Ground Address</Label>
            <Input
              placeholder="e.g. Plot 42, 100 Feet Bypass Road, Velachery, Chennai - 600042"
              value={address}
              onChange={e => setAddress(e.target.value)}
              className="h-9 text-xs"
            />
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                Contact Phone <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="+91 98401 23456"
                value={phone}
                onChange={e => {
                  setPhone(e.target.value)
                  if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }))
                }}
                className={`h-9 text-xs ${errors.phone ? 'border-red-500' : ''}`}
              />
              {errors.phone && <p className="text-[11px] text-red-500 font-medium">{errors.phone}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Contact Email</Label>
              <Input
                placeholder="branch@turfigo.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          {/* Operating Hours */}
          <div className="p-3.5 bg-muted/40 rounded-xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Clock size={14} className="text-primary" />
              <span>Operating Hours</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">Opening Time</Label>
                <Input
                  type="time"
                  value={openTime}
                  onChange={e => setOpenTime(e.target.value)}
                  className="h-9 text-xs bg-background"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">Closing Time</Label>
                <Input
                  type="time"
                  value={closeTime}
                  onChange={e => setCloseTime(e.target.value)}
                  className="h-9 text-xs bg-background"
                />
              </div>
            </div>
          </div>

          {/* Initial Courts Setup */}
          <div className="p-3.5 bg-muted/40 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Sparkles size={14} className="text-primary" />
                <span>Courts & Pricing Setup</span>
              </div>
              <span className="text-[11px] text-muted-foreground">Auto-generates initial courts</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">Number of Courts</Label>
                <Select value={String(courtsCount)} onValueChange={v => setCourtsCount(Number(v))}>
                  <SelectTrigger className="h-9 text-xs bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6].map(n => (
                      <SelectItem key={n} value={String(n)} className="text-xs">
                        {n} {n === 1 ? 'Court (Court A)' : `Courts (Court A–${String.fromCharCode(64 + n)})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">Primary Sport</Label>
                <Select value={primarySport} onValueChange={setPrimarySport}>
                  <SelectTrigger className="h-9 text-xs bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {['Football', 'Cricket', 'Badminton', 'Tennis', 'Basketball'].map(s => (
                      <SelectItem key={s} value={s} className="text-xs">
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">Off-Peak Rate (₹/hr)</Label>
                <Input
                  type="number"
                  min="300"
                  step="50"
                  value={priceOffPeak}
                  onChange={e => setPriceOffPeak(Number(e.target.value))}
                  className="h-9 text-xs bg-background"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">Peak Rate (₹/hr)</Label>
                <Input
                  type="number"
                  min="400"
                  step="50"
                  value={pricePeak}
                  onChange={e => setPricePeak(Number(e.target.value))}
                  className="h-9 text-xs bg-background"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">Token Advance (₹)</Label>
                <Input
                  type="number"
                  defaultValue="200"
                  disabled
                  className="h-9 text-xs bg-background opacity-80"
                />
              </div>
            </div>
          </div>

          {/* Amenities Selector */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold">Venue Amenities</Label>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_AMENITIES.map(amenity => {
                const isSelected = selectedAmenities.includes(amenity)
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 ${
                      isSelected
                        ? 'bg-primary/10 border-primary/40 text-primary font-medium'
                        : 'bg-muted/40 border-border/60 text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {isSelected && <Check size={12} />}
                    <span>{amenity}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <DialogFooter className="pt-2 border-t border-border/60 flex items-center justify-between sm:justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-4"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : '+ Create Turf Ground'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

