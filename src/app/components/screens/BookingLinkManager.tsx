import React, { useState, useMemo } from 'react'
import { motion } from 'motion/react'
import {
  Link2,
  Copy,
  Check,
  ExternalLink,
  QrCode,
  Share2,
  MapPin,
  Eye,
  TrendingUp,
  Calendar,
  Users,
  IndianRupee,
  MessageCircle,
  Globe,
  Instagram,
  Facebook,
  Twitter,
  Download,
  Smartphone,
  Monitor,
  RefreshCw,
  Info
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'
import { toast } from 'sonner'
import { useTurfigoStore } from '../../context/TurfigoStore'

interface BookingLinkManagerProps {
  currentUser: {
    role: string
    businessName?: string
  }
  section: string
  onNavigate?: (section: string) => void
  searchQuery?: string
}

export const BookingLinkManager: React.FC<BookingLinkManagerProps> = ({
  currentUser,
  section,
  onNavigate
}) => {
  const { locations, bookings, activeLocationId, activeVenue, stats } = useTurfigoStore()
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [showQrDialog, setShowQrDialog] = useState(false)
  const [qrLocation, setQrLocation] = useState<any>(null)
  const [activeTab, setActiveTab] = useState('links')

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://turfigo.app'

  // Generate booking link for a location
  const getBookingLink = (slug: string) => `${baseUrl}/book/${slug}`

  // Get booking stats per location
  const locationStats = useMemo(() => {
    const statsMap: Record<string, { total: number; publicLink: number; revenue: number; thisWeek: number }> = {}

    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const weekAgoStr = weekAgo.toISOString().split('T')[0]

    ;(locations || []).forEach(loc => {
      const locBookings = (bookings || []).filter(b => {
        const court = (loc.courts || []).find(c => c.name === b.courtName)
        return !!court
      })

      const publicBookings = locBookings.filter(b => b.bookedVia === 'public_link')
      const thisWeekPublic = publicBookings.filter(b => b.date >= weekAgoStr)
      const publicRevenue = publicBookings.reduce((sum, b) => sum + (b.amount || 0), 0)

      statsMap[loc.id] = {
        total: locBookings.length,
        publicLink: publicBookings.length,
        revenue: publicRevenue,
        thisWeek: thisWeekPublic.length
      }
    })

    return statsMap
  }, [locations, bookings])

  // Total stats across all locations
  const totalPublicBookings = Object.values(locationStats).reduce((sum, s) => sum + s.publicLink, 0)
  const totalPublicRevenue = Object.values(locationStats).reduce((sum, s) => sum + s.revenue, 0)
  const totalThisWeek = Object.values(locationStats).reduce((sum, s) => sum + s.thisWeek, 0)

  const handleCopyLink = async (locationId: string, slug: string) => {
    const link = getBookingLink(slug)
    try {
      await navigator.clipboard.writeText(link)
      setCopiedId(locationId)
      toast.success('Booking link copied to clipboard!')
      setTimeout(() => setCopiedId(null), 2500)
    } catch {
      // Fallback for environments without clipboard API
      const textArea = document.createElement('textarea')
      textArea.value = link
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      setCopiedId(locationId)
      toast.success('Booking link copied!')
      setTimeout(() => setCopiedId(null), 2500)
    }
  }

  const handleWhatsAppShare = (slug: string, name: string) => {
    const link = getBookingLink(slug)
    const message = encodeURIComponent(
      `🏟️ Book your slot at ${name}!\n\n` +
      `✅ Check available time slots\n` +
      `✅ Choose your preferred court\n` +
      `✅ Instant booking confirmation\n\n` +
      `👉 Book now: ${link}`
    )
    window.open(`https://wa.me/?text=${message}`, '_blank')
  }

  const handleSocialShare = (platform: string, slug: string, name: string) => {
    const link = getBookingLink(slug)
    const text = encodeURIComponent(`Book your sports slot at ${name}! Check available time slots and book instantly.`)

    const urls: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`🏟️ Book your slot at ${name}!\n\n✅ Check available time slots\n✅ Choose your preferred court\n✅ Instant booking confirmation\n\n👉 Book now: ${link}`)}`,
      instagram: link, // Instagram doesn't have a share URL API — copy link instead
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}&quote=${text}`,
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(link)}`,
    }

    if (platform === 'instagram') {
      handleCopyLink('instagram-copy', slug)
      toast.info('Link copied! Paste it in your Instagram bio or story.')
      return
    }

    window.open(urls[platform], '_blank')
  }

  const handleShowQr = (location: any) => {
    setQrLocation(location)
    setShowQrDialog(true)
  }

  const handleOpenBookingPage = (slug: string) => {
    window.open(`/book/${slug}`, '_blank')
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
            <Link2 className="text-primary" size={24} />
            Booking Link Manager
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Generate, share, and track your public booking links for each ground location
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 self-start"
          onClick={() => handleOpenBookingPage((locations || [])[0]?.slug || 'turfigo-anna-nagar')}
        >
          <Eye size={14} />
          Preview Booking Page
        </Button>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/40 dark:to-blue-900/20 border-blue-200/50 dark:border-blue-800/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center">
                <Globe size={20} className="text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Active Links</p>
                <p className="text-xl font-bold text-foreground">{(locations || []).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/40 dark:to-green-900/20 border-green-200/50 dark:border-green-800/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-500/15 flex items-center justify-center">
                <Users size={20} className="text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Online Bookings</p>
                <p className="text-xl font-bold text-foreground">{totalPublicBookings}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/40 dark:to-purple-900/20 border-purple-200/50 dark:border-purple-800/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center">
                <TrendingUp size={20} className="text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">This Week</p>
                <p className="text-xl font-bold text-foreground">{totalThisWeek}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/40 dark:to-amber-900/20 border-amber-200/50 dark:border-amber-800/30">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
                <IndianRupee size={20} className="text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Online Revenue</p>
                <p className="text-xl font-bold text-foreground">₹{totalPublicRevenue.toLocaleString('en-IN')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs: Links / How It Works */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/50">
          <TabsTrigger value="links" className="text-xs sm:text-sm">
            <Link2 size={14} className="mr-1.5" />
            Booking Links
          </TabsTrigger>
          <TabsTrigger value="guide" className="text-xs sm:text-sm">
            <Info size={14} className="mr-1.5" />
            How It Works
          </TabsTrigger>
        </TabsList>

        {/* Links Tab */}
        <TabsContent value="links" className="mt-4 space-y-4">
          {(locations || []).length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center">
                <MapPin size={40} className="mx-auto text-muted-foreground mb-3" />
                <h3 className="font-semibold text-foreground mb-1">No Grounds Added Yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Add your first ground location to generate a booking link.
                </p>
                <Button onClick={() => onNavigate?.('add-ground')} className="gap-2">
                  <MapPin size={14} />
                  Add Ground
                </Button>
              </CardContent>
            </Card>
          ) : (
            (locations || []).map((location) => {
              const link = getBookingLink(location.slug)
              const lStats = locationStats[location.id] || { total: 0, publicLink: 0, revenue: 0, thisWeek: 0 }
              const isCopied = copiedId === location.id

              return (
                <motion.div
                  key={location.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className={`transition-all duration-200 hover:shadow-md ${
                    activeLocationId === location.id ? 'ring-2 ring-primary/30 border-primary/40' : ''
                  }`}>
                    <CardContent className="p-4 sm:p-5">
                      {/* Location Header */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <MapPin size={20} className="text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground text-base">{location.name}</h3>
                            <p className="text-xs text-muted-foreground">
                              {location.area} • {(location.courts || []).length} Courts
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-400 dark:border-green-800">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse" />
                            Live
                          </Badge>
                          {activeLocationId === location.id && (
                            <Badge className="text-[10px] bg-primary/15 text-primary border-0">Active Ground</Badge>
                          )}
                        </div>
                      </div>

                      {/* Booking Link URL Bar */}
                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex-1 flex items-center gap-2 bg-muted/50 rounded-lg border border-border/60 px-3 py-2.5 overflow-hidden">
                          <Link2 size={14} className="text-muted-foreground flex-shrink-0" />
                          <span className="text-sm text-foreground truncate font-mono">
                            {link}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant={isCopied ? 'default' : 'outline'}
                          className={`gap-1.5 flex-shrink-0 min-w-[90px] ${isCopied ? 'bg-green-600 hover:bg-green-700 text-white' : ''}`}
                          onClick={() => handleCopyLink(location.id, location.slug)}
                        >
                          {isCopied ? <Check size={14} /> : <Copy size={14} />}
                          {isCopied ? 'Copied!' : 'Copy'}
                        </Button>
                      </div>

                      {/* Action Buttons Row */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-xs h-8"
                          onClick={() => handleOpenBookingPage(location.slug)}
                        >
                          <ExternalLink size={13} />
                          Open Page
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-xs h-8"
                          onClick={() => handleShowQr(location)}
                        >
                          <QrCode size={13} />
                          QR Code
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-xs h-8 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950"
                          onClick={() => handleWhatsAppShare(location.slug, location.name)}
                        >
                          <MessageCircle size={13} />
                          WhatsApp
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-xs h-8"
                          onClick={() => handleSocialShare('facebook', location.slug, location.name)}
                        >
                          <Facebook size={13} />
                          Facebook
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-xs h-8"
                          onClick={() => handleSocialShare('twitter', location.slug, location.name)}
                        >
                          <Twitter size={13} />
                          X/Twitter
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 text-xs h-8"
                          onClick={() => handleSocialShare('instagram', location.slug, location.name)}
                        >
                          <Instagram size={13} />
                          Instagram
                        </Button>
                      </div>

                      {/* Booking Stats for this Location */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-border/50">
                        <div className="text-center">
                          <p className="text-lg font-bold text-foreground">{lStats.total}</p>
                          <p className="text-[11px] text-muted-foreground">Total Bookings</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{lStats.publicLink}</p>
                          <p className="text-[11px] text-muted-foreground">Via Link</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-green-600 dark:text-green-400">{lStats.thisWeek}</p>
                          <p className="text-[11px] text-muted-foreground">This Week</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-amber-600 dark:text-amber-400">₹{lStats.revenue.toLocaleString('en-IN')}</p>
                          <p className="text-[11px] text-muted-foreground">Link Revenue</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })
          )}
        </TabsContent>

        {/* How It Works Guide Tab */}
        <TabsContent value="guide" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">How Booking Links Work</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Step-by-step guide */}
              <div className="space-y-4">
                {[
                  {
                    step: 1,
                    title: 'Copy Your Booking Link',
                    description: 'Each ground location has a unique booking link. Click "Copy" to grab it.',
                    icon: Copy
                  },
                  {
                    step: 2,
                    title: 'Share on Social Media & WhatsApp',
                    description: 'Pin the link on your Instagram bio, WhatsApp status, Facebook page, or share directly with customers.',
                    icon: Share2
                  },
                  {
                    step: 3,
                    title: 'Customers Book Online',
                    description: 'Customers open the link, check available slots, pick a court and time, and pay the token advance to confirm.',
                    icon: Calendar
                  },
                  {
                    step: 4,
                    title: 'Bookings Sync to Your Dashboard',
                    description: 'Every online booking appears instantly in your Bookings Calendar, Staff Dashboard, and Financial Reports. No manual entry needed.',
                    icon: RefreshCw
                  }
                ].map((item) => (
                  <div key={item.step} className="flex gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground text-sm">{item.title}</h4>
                      <p className="text-sm text-muted-foreground mt-0.5">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tips */}
              <div className="bg-blue-50 dark:bg-blue-950/30 rounded-xl p-4 border border-blue-200/50 dark:border-blue-800/30">
                <h4 className="font-semibold text-sm text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
                  <TrendingUp size={16} />
                  Pro Tips to Maximize Bookings
                </h4>
                <ul className="space-y-1.5 text-sm text-blue-700 dark:text-blue-400">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    Pin the booking link in your Instagram bio and WhatsApp business profile
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    Share the link in local sports community WhatsApp groups
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    Print the QR code and display it at your turf entrance
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    Post stories with the link during peak inquiry hours (5-8 PM)
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    Add the link to your Google Business Profile
                  </li>
                </ul>
              </div>

              {/* Device Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/40">
                  <Smartphone size={20} className="text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Mobile Optimized</p>
                    <p className="text-xs text-muted-foreground">Booking page works perfectly on all phones</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/40">
                  <Monitor size={20} className="text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Desktop Ready</p>
                    <p className="text-xs text-muted-foreground">Full experience on laptops and desktops too</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* QR Code Dialog */}
      <Dialog open={showQrDialog} onOpenChange={setShowQrDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode size={20} className="text-primary" />
              QR Code — {qrLocation?.name}
            </DialogTitle>
            <DialogDescription>
              Print this QR code and display it at your turf for instant bookings.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            {/* QR Code generated via Google Charts API */}
            {qrLocation && (
              <div className="bg-white p-4 rounded-xl shadow-sm border">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(getBookingLink(qrLocation.slug))}`}
                  alt={`QR code for ${qrLocation.name}`}
                  className="w-[250px] h-[250px]"
                />
              </div>
            )}
            <p className="text-sm text-muted-foreground text-center max-w-xs">
              Customers scan this code with their phone camera to instantly open the booking page.
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() => {
                  if (qrLocation) {
                    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(getBookingLink(qrLocation.slug))}`
                    window.open(qrUrl, '_blank')
                    toast.success('QR code opened — right-click to save the image')
                  }
                }}
              >
                <Download size={14} />
                Download QR
              </Button>
              <Button
                size="sm"
                className="gap-1.5"
                onClick={() => {
                  if (qrLocation) {
                    handleCopyLink(qrLocation.id, qrLocation.slug)
                  }
                }}
              >
                <Copy size={14} />
                Copy Link
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
