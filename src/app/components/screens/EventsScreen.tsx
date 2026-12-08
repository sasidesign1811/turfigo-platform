import React, { useState } from 'react'
import { motion } from 'motion/react'
import { Plus, Calendar, Users, Trophy, MapPin, Clock, Star, Filter, Search, X, Edit, Trash2, CheckCircle, BarChart3, TrendingUp, Upload, Image } from 'lucide-react'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Input } from '../ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog'
import { Label } from '../ui/label'
import { Textarea } from '../ui/textarea'
import { toast } from 'sonner'
import { Progress } from '../ui/progress'

interface EventsScreenProps {
  currentUser: any
  onNavigate?: (screen: string) => void
  searchQuery?: string
  section?: string
}

export const EventsScreen: React.FC<EventsScreenProps> = ({ 
  currentUser, 
  onNavigate,
  searchQuery = '',
  section = 'events'
}) => {
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [localSearch, setLocalSearch] = useState('')
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<any>(null)
  const [editingEvent, setEditingEvent] = useState<any>(null)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [eventToDelete, setEventToDelete] = useState<any>(null)
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    type: 'tournament',
    date: '',
    time: '',
    venue: '',
    maxParticipants: '',
    entryFee: '',
    prize: '',
    tags: '',
    photo: null as File | null,
    photoPreview: ''
  })

  // Add reference for date input
  const dateInputRef = React.useRef<HTMLInputElement>(null)

  // Mock events data
  const events = [
    {
      id: '1',
      title: 'Weekly Football Tournament',
      description: 'Competitive football tournament for all skill levels',
      type: 'tournament',
      status: 'upcoming',
      date: '2024-01-15',
      time: '18:00',
      duration: '3 hours',
      participants: 24,
      maxParticipants: 32,
      venue: 'Main Field A',
      organizer: 'Elite Sports Complex',
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=200&fit=crop',
      prize: '₹5,000',
      entryFee: '₹200',
      tags: ['Football', 'Tournament', 'Weekly']
    },
    {
      id: '2',
      title: 'Cricket Skills Workshop',
      description: 'Learn from professional coaches',
      type: 'workshop',
      status: 'ongoing',
      date: '2024-01-12',
      time: '16:00',
      duration: '2 hours',
      participants: 15,
      maxParticipants: 20,
      venue: 'Cricket Ground',
      organizer: 'Pro Cricket Academy',
      image: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=400&h=200&fit=crop',
      prize: 'Certificate',
      entryFee: '₹500',
      tags: ['Cricket', 'Workshop', 'Skills']
    },
    {
      id: '3',
      title: 'Community Fun Day',
      description: 'Family-friendly sports activities',
      type: 'community',
      status: 'completed',
      date: '2024-01-08',
      time: '10:00',
      duration: '6 hours',
      participants: 45,
      maxParticipants: 50,
      venue: 'All Fields',
      organizer: 'Community Sports Club',
      image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=200&fit=crop',
      prize: 'Fun & Prizes',
      entryFee: 'Free',
      tags: ['Community', 'Family', 'Fun']
    }
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800'
      case 'ongoing': return 'bg-green-100 text-green-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'tournament': return Trophy
      case 'workshop': return Star
      case 'community': return Users
      default: return Calendar
    }
  }

  const filteredEvents = events.filter(event => {
    const matchesFilter = selectedFilter === 'all' || event.status === selectedFilter
    const matchesSearch = event.title.toLowerCase().includes(localSearch.toLowerCase()) ||
                         event.description.toLowerCase().includes(localSearch.toLowerCase())
    return matchesFilter && matchesSearch
  })

  // Event handlers
  const handleCreateEvent = () => {
    setNewEvent({
      title: '',
      description: '',
      type: 'tournament',
      date: '',
      time: '',
      venue: '',
      maxParticipants: '',
      entryFee: '',
      prize: '',
      tags: '',
      photo: null,
      photoPreview: ''
    })
    setShowCreateDialog(true)
  }

  const handleViewDetails = (event: any) => {
    setSelectedEvent(event)
    setShowDetailsDialog(true)
  }

  const handleSubmitEvent = () => {
    if (!newEvent.title || !newEvent.description || !newEvent.date || !newEvent.time) {
      toast.error('Please fill in all required fields')
      return
    }

    // Simulate event creation
    toast.success(`${newEvent.type === 'tournament' ? 'Tournament' : newEvent.type === 'workshop' ? 'Workshop' : 'Event'} "${newEvent.title}" created successfully!`)
    setShowCreateDialog(false)
    setNewEvent({
      title: '',
      description: '',
      type: 'tournament',
      date: '',
      time: '',
      venue: '',
      maxParticipants: '',
      entryFee: '',
      prize: '',
      tags: '',
      photo: null,
      photoPreview: ''
    })
  }

  const handleJoinEvent = (event: any) => {
    if (event.participants >= event.maxParticipants) {
      toast.error('Event is full!')
      return
    }
    toast.success(`Successfully registered for "${event.title}"!`)
    setShowDetailsDialog(false)
  }

  const handleCancelRegistration = (event: any) => {
    toast.success(`Registration cancelled for "${event.title}"`)
    setShowDetailsDialog(false)
  }

  const handleEditEvent = (event: any) => {
    setEditingEvent({
      ...event,
      tags: Array.isArray(event.tags) ? event.tags.join(', ') : event.tags,
      photo: null,
      photoPreview: ''
    })
    setShowEditDialog(true)
  }

  const handleDeleteEvent = (event: any) => {
    setEventToDelete(event)
    setShowDeleteDialog(true)
  }

  const handleConfirmDelete = () => {
    if (eventToDelete) {
      toast.success(`Event "${eventToDelete.title}" deleted successfully!`)
      setShowDeleteDialog(false)
      setEventToDelete(null)
      // Here you would typically remove the event from your data source
    }
  }

  const handleSaveEdit = () => {
    if (!editingEvent.title || !editingEvent.description || !editingEvent.date || !editingEvent.time) {
      toast.error('Please fill in all required fields')
      return
    }

    toast.success(`Event "${editingEvent.title}" updated successfully!`)
    setShowEditDialog(false)
    setEditingEvent(null)
    // Here you would typically update the event in your data source
  }

  const handleCancelEdit = () => {
    setShowEditDialog(false)
    setEditingEvent(null)
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file')
        return
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB')
        return
      }

      // Create preview URL
      const previewUrl = URL.createObjectURL(file)
      setNewEvent(prev => ({
        ...prev,
        photo: file,
        photoPreview: previewUrl
      }))
      toast.success('Photo uploaded successfully!')
    }
  }

  const handleRemovePhoto = () => {
    if (newEvent.photoPreview) {
      URL.revokeObjectURL(newEvent.photoPreview)
    }
    setNewEvent(prev => ({
      ...prev,
      photo: null,
      photoPreview: ''
    }))
    toast.success('Photo removed')
  }

  // Handle calendar icon click to open date picker
  const handleDateIconClick = () => {
    if (dateInputRef.current) {
      dateInputRef.current.focus()
      // Try to show the picker, fallback to click for compatibility
      try {
        if (dateInputRef.current.showPicker) {
          dateInputRef.current.showPicker()
        } else {
          dateInputRef.current.click()
        }
      } catch (error) {
        // Fallback to click if showPicker is not supported
        dateInputRef.current.click()
      }
    }
  }

  // Handle date change with validation
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedDate = e.target.value
    const today = new Date().toISOString().split('T')[0]
    
    if (selectedDate >= today) {
      setNewEvent({ ...newEvent, date: selectedDate })
    } else {
      toast.error('Please select a current or future date')
      e.target.value = ''
    }
  }

  return (
    <div className="h-full bg-gray-50">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {section === 'tournaments' && 'Tournament Management'}
              {section === 'community-programs' && 'Community Programs'}
              {section === 'event-calendar' && 'Event Calendar'}
              {section === 'event-analytics' && 'Event Analytics'}
              {section === 'participant-management' && 'Participant Management'}
              {section === 'events' && 'Community & Events'}
            </h1>
            <p className="text-gray-600 mt-1">
              {section === 'tournaments' && 'Organize and manage competitive tournaments'}
              {section === 'community-programs' && 'Community outreach and engagement programs'}
              {section === 'event-calendar' && 'View and manage all scheduled events'}
              {section === 'event-analytics' && 'Analyze event performance and engagement'}
              {section === 'participant-management' && 'Manage event participants and registrations'}
              {section === 'events' && 'Manage tournaments, workshops, and community activities'}
            </p>
          </div>
          <Button 
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={handleCreateEvent}
          >
            <Plus size={16} className="mr-2" />
            {section === 'tournaments' ? 'Create Tournament' : 
             section === 'community-programs' ? 'Create Program' : 
             'Create Event'}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <Card>
            <CardContent className="p-3 sm:p-4">
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar size={20} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Events</p>
                  <p className="text-xl font-bold text-gray-900">24</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3 sm:p-4">
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Trophy size={20} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Active Events</p>
                  <p className="text-xl font-bold text-gray-900">8</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3 sm:p-4">
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Users size={20} className="text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Participants</p>
                  <p className="text-xl font-bold text-gray-900">156</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-3 sm:p-4">
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Star size={20} className="text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">This Month</p>
                  <p className="text-xl font-bold text-gray-900">12</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search events..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={selectedFilter} onValueChange={setSelectedFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter size={16} className="mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Events</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="ongoing">Ongoing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Events Tabs */}
        <Tabs defaultValue="list" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="list">List View</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="space-y-4 mt-6">
            <div className="grid gap-4">
              {filteredEvents.map((event) => {
                const TypeIcon = getTypeIcon(event.type)
                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex flex-col lg:flex-row gap-4">
                          <div className="w-full lg:w-64 h-32 rounded-lg overflow-hidden">
                            <img 
                              src={event.image} 
                              alt={event.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <TypeIcon size={20} className="text-gray-600" />
                                <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-foreground break-words">{event.title}</h3>
                              </div>
                              <Badge className={`${getStatusColor(event.status)} shrink-0`}>
                                {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                              </Badge>
                            </div>
                            
                            <p className="text-gray-600 mb-3">{event.description}</p>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-4">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Calendar size={14} />
                                <span>{event.date}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Clock size={14} />
                                <span>{event.time}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <MapPin size={14} />
                                <span>{event.venue}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Users size={14} />
                                <span>{event.participants}/{event.maxParticipants}</span>
                              </div>
                            </div>
                            
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <div className="flex flex-wrap gap-2">
                                {event.tags.map((tag) => (
                                  <Badge key={tag} variant="secondary" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                              <div className="flex flex-wrap items-center gap-3">
                                <span className="text-sm font-medium text-gray-900">
                                  Entry: {event.entryFee}
                                </span>
                                <div className="flex flex-wrap items-center gap-2">
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => handleEditEvent(event)}
                                    className="text-blue-600 border-blue-200 hover:bg-blue-50"
                                  >
                                    <Edit size={14} className="mr-1" />
                                    Edit
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => handleDeleteEvent(event)}
                                    className="text-red-600 border-red-200 hover:bg-red-50"
                                  >
                                    <Trash2 size={14} className="mr-1" />
                                    Delete
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => handleViewDetails(event)}
                                  >
                                    View Details
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="calendar" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar size={20} className="text-primary" />
                    Event Calendar
                  </div>
                  <div className="flex items-center gap-2">
                    <Select defaultValue="month">
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="month">Month</SelectItem>
                        <SelectItem value="week">Week</SelectItem>
                        <SelectItem value="day">Day</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm">
                      Today
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Month Navigation */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </Button>
                      <h3 className="text-lg font-semibold text-gray-900">January 2024</h3>
                      <Button variant="outline" size="sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-gray-600">Tournament</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-gray-600">Workshop</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                        <span className="text-gray-600">Community</span>
                      </div>
                    </div>
                  </div>

                  {/* Calendar Header */}
                  <div className="grid grid-cols-7 gap-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                      <div key={day} className="p-3 text-center text-sm font-medium text-gray-600 border-b">
                        {day}
                      </div>
                    ))}
                  </div>
                  
                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 gap-2">
                    {Array.from({ length: 35 }, (_, index) => {
                      const day = index - 6
                      const isValid = day > 0 && day <= 31
                      const isToday = day === 15
                      
                      // Get events for this day
                      const dayEvents = events.filter(event => {
                        const eventDate = new Date(event.date)
                        return eventDate.getDate() === day
                      })
                      
                      const hasEvents = dayEvents.length > 0
                      
                      return (
                        <motion.div
                          key={index}
                          whileHover={isValid ? { scale: 1.02 } : {}}
                          className={`
                            h-24 p-2 border rounded-lg cursor-pointer transition-all duration-200 relative overflow-hidden
                            ${!isValid ? 'bg-gray-50 text-gray-300 cursor-not-allowed' : 'bg-white hover:bg-gray-50 hover:shadow-sm'}
                            ${isToday ? 'bg-primary/10 border-primary ring-1 ring-primary/20' : 'border-gray-200'}
                            ${hasEvents ? 'border-l-4 border-l-primary' : ''}
                          `}
                          onClick={() => {
                            if (hasEvents) {
                              // If single event, show details directly
                              if (dayEvents.length === 1) {
                                handleViewDetails(dayEvents[0])
                              } else {
                                // If multiple events, show first event details with context
                                handleViewDetails(dayEvents[0])
                                toast.info(`${dayEvents.length} events on this day. Showing: "${dayEvents[0].title}"`)
                              }
                            }
                          }}
                        >
                          {isValid && (
                            <>
                              {/* Day number */}
                              <div className={`text-sm font-medium ${isToday ? 'text-primary' : 'text-gray-900'}`}>
                                {day}
                              </div>
                              
                              {/* Event indicators */}
                              {hasEvents && (
                                <div className="mt-1 space-y-1">
                                  {dayEvents.slice(0, 2).map((event, idx) => {
                                    const eventColor = event.type === 'tournament' ? 'bg-blue-500' : 
                                                    event.type === 'workshop' ? 'bg-green-500' : 'bg-purple-500'
                                    return (
                                      <div key={idx} className="flex items-center gap-1">
                                        <div className={`w-2 h-2 rounded-full ${eventColor}`}></div>
                                        <span className="text-xs text-gray-600 truncate" title={event.title}>
                                          {event.title.substring(0, 8)}...
                                        </span>
                                      </div>
                                    )
                                  })}
                                  {dayEvents.length > 2 && (
                                    <div className="text-xs text-primary font-medium">
                                      +{dayEvents.length - 2} more
                                    </div>
                                  )}
                                </div>
                              )}
                              
                              {/* Today indicator */}
                              {isToday && (
                                <div className="absolute top-1 right-1">
                                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                                </div>
                              )}
                            </>
                          )}
                        </motion.div>
                      )
                    })}
                  </div>
                  
                  {/* Event Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Trophy size={18} className="text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Tournaments</p>
                          <p className="text-lg font-semibold text-gray-900">
                            {events.filter(e => e.type === 'tournament').length}
                          </p>
                        </div>
                      </div>
                    </Card>
                    
                    <Card className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <Star size={18} className="text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Workshops</p>
                          <p className="text-lg font-semibold text-gray-900">
                            {events.filter(e => e.type === 'workshop').length}
                          </p>
                        </div>
                      </div>
                    </Card>
                    
                    <Card className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Users size={18} className="text-purple-600" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Community Events</p>
                          <p className="text-lg font-semibold text-gray-900">
                            {events.filter(e => e.type === 'community').length}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </div>
                  
                  {/* Upcoming Events This Week */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-gray-900">Upcoming Events This Week</h3>
                      <Button variant="outline" size="sm" onClick={() => handleViewDetails(events[0])}>
                        View All
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {filteredEvents.filter(e => e.status === 'upcoming').slice(0, 3).map(event => {
                        const TypeIcon = getTypeIcon(event.type)
                        const typeColor = event.type === 'tournament' ? 'text-blue-600' : 
                                        event.type === 'workshop' ? 'text-green-600' : 'text-purple-600'
                        return (
                          <motion.div 
                            key={event.id} 
                            className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                            whileHover={{ scale: 1.01 }}
                            onClick={() => handleViewDetails(event)}
                          >
                            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm">
                              <TypeIcon size={20} className={typeColor} />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <div>
                                  <span className="font-medium text-sm text-gray-900">{event.title}</span>
                                  <p className="text-xs text-gray-600 mt-1">{event.venue}</p>
                                </div>
                                <div className="text-right">
                                  <span className="text-xs text-gray-600">{event.date}</span>
                                  <p className="text-xs text-gray-600">{event.time}</p>
                                </div>
                              </div>
                            </div>
                            <Badge className={getStatusColor(event.status)}>
                              {event.status}
                            </Badge>
                          </motion.div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 size={20} className="text-primary" />
                    Event Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                      <div>
                        <p className="text-sm text-green-600">Participation Rate</p>
                        <p className="text-2xl font-bold text-green-700">87%</p>
                      </div>
                      <TrendingUp className="text-green-600" size={24} />
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                      <div>
                        <p className="text-sm text-blue-600">Average Rating</p>
                        <p className="text-2xl font-bold text-blue-700">4.6/5</p>
                      </div>
                      <Star className="text-blue-600" size={24} />
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                      <div>
                        <p className="text-sm text-purple-600">Revenue Generated</p>
                        <p className="text-2xl font-bold text-purple-700">₹45,200</p>
                      </div>
                      <Trophy className="text-purple-600" size={24} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Popular Event Types</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Tournaments</span>
                        <span className="text-sm font-medium">45%</span>
                      </div>
                      <Progress value={45} className="h-2" />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Workshops</span>
                        <span className="text-sm font-medium">30%</span>
                      </div>
                      <Progress value={30} className="h-2" />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Community Events</span>
                        <span className="text-sm font-medium">25%</span>
                      </div>
                      <Progress value={25} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* View Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar size={20} className="text-primary" />
              Event Details
            </DialogTitle>
            <DialogDescription>
              View comprehensive information about this event including date, time, venue, participants, and registration options.
            </DialogDescription>
          </DialogHeader>

          {selectedEvent && (
            <div className="space-y-6">
              {/* Event Image */}
              <div className="w-full h-48 rounded-lg overflow-hidden">
                <img 
                  src={selectedEvent.image} 
                  alt={selectedEvent.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Event Info */}
              <div className="grid gap-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      {React.createElement(getTypeIcon(selectedEvent.type), { size: 24, className: "text-primary" })}
                      <h2 className="text-2xl font-bold text-gray-900">{selectedEvent.title}</h2>
                    </div>
                    <Badge className={`${getStatusColor(selectedEvent.status)} mb-4`}>
                      {selectedEvent.status.charAt(0).toUpperCase() + selectedEvent.status.slice(1)}
                    </Badge>
                  </div>
                </div>

                <p className="text-gray-700 text-lg leading-relaxed">{selectedEvent.description}</p>

                {/* Event Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Calendar size={18} className="text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Date</p>
                        <p className="font-semibold text-gray-900">{selectedEvent.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <Clock size={18} className="text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Time & Duration</p>
                        <p className="font-semibold text-gray-900">{selectedEvent.time} ({selectedEvent.duration})</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <MapPin size={18} className="text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Venue</p>
                        <p className="font-semibold text-gray-900">{selectedEvent.venue}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Users size={18} className="text-orange-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Participants</p>
                        <p className="font-semibold text-gray-900">{selectedEvent.participants}/{selectedEvent.maxParticipants} registered</p>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${(selectedEvent.participants / selectedEvent.maxParticipants) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <Star size={18} className="text-yellow-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Entry Fee</p>
                        <p className="font-semibold text-gray-900">{selectedEvent.entryFee}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                        <Trophy size={18} className="text-pink-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Prize/Reward</p>
                        <p className="font-semibold text-gray-900">{selectedEvent.prize}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Organizer Info */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {selectedEvent.organizer.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm text-gray-600">Organized by</p>
                      <p className="font-semibold text-gray-900">{selectedEvent.organizer}</p>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <p className="text-sm text-gray-600 mb-2">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedEvent.tags.map((tag: string) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
              Close
            </Button>
            {selectedEvent && selectedEvent.status === 'upcoming' && (
              <div className="flex gap-2">
                <Button 
                  onClick={() => handleJoinEvent(selectedEvent)}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <CheckCircle size={16} className="mr-2" />
                  Join Event
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleCancelRegistration(selectedEvent)}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  Cancel Registration
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Event Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit size={20} className="text-blue-600" />
              Edit Event
            </DialogTitle>
            <DialogDescription>
              Update the event information below.
            </DialogDescription>
          </DialogHeader>

          {editingEvent && (
            <div className="grid gap-4 py-4">
              {/* Event Type */}
              <div className="space-y-2">
                <Label htmlFor="edit-type">Event Type</Label>
                <Select
                  value={editingEvent.type}
                  onValueChange={(value) => setEditingEvent({ ...editingEvent, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tournament">Tournament</SelectItem>
                    <SelectItem value="workshop">Workshop</SelectItem>
                    <SelectItem value="community">Community Event</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Event Title */}
              <div className="space-y-2">
                <Label htmlFor="edit-title">Event Title *</Label>
                <Input
                  id="edit-title"
                  value={editingEvent.title}
                  onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                  placeholder="Enter event title"
                  required
                />
              </div>

              {/* Event Description */}
              <div className="space-y-2">
                <Label htmlFor="edit-description">Description *</Label>
                <Textarea
                  id="edit-description"
                  value={editingEvent.description}
                  onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                  placeholder="Describe the event"
                  className="h-24"
                  required
                />
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-date">Date *</Label>
                  <div className="relative">
                    <Calendar 
                      size={16} 
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 z-10 cursor-pointer hover:text-primary transition-colors" 
                    />
                    <Input
                      id="edit-date"
                      type="date"
                      value={editingEvent.date}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                      className="pl-10 cursor-pointer"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-time">Time *</Label>
                  <Input
                    id="edit-time"
                    type="time"
                    value={editingEvent.time}
                    onChange={(e) => setEditingEvent({ ...editingEvent, time: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Venue and Participants */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-venue">Venue</Label>
                  <Input
                    id="edit-venue"
                    value={editingEvent.venue}
                    onChange={(e) => setEditingEvent({ ...editingEvent, venue: e.target.value })}
                    placeholder="Event venue"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-maxParticipants">Max Participants</Label>
                  <Input
                    id="edit-maxParticipants"
                    type="number"
                    value={editingEvent.maxParticipants}
                    onChange={(e) => setEditingEvent({ ...editingEvent, maxParticipants: e.target.value })}
                    placeholder="Maximum participants"
                    min="1"
                  />
                </div>
              </div>

              {/* Entry Fee and Prize */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-entryFee">Entry Fee</Label>
                  <Input
                    id="edit-entryFee"
                    value={editingEvent.entryFee}
                    onChange={(e) => setEditingEvent({ ...editingEvent, entryFee: e.target.value })}
                    placeholder="e.g., ₹200 or Free"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-prize">Prize/Reward</Label>
                  <Input
                    id="edit-prize"
                    value={editingEvent.prize}
                    onChange={(e) => setEditingEvent({ ...editingEvent, prize: e.target.value })}
                    placeholder="e.g., ₹5,000 or Certificate"
                  />
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <Label htmlFor="edit-tags">Tags</Label>
                <Input
                  id="edit-tags"
                  value={editingEvent.tags}
                  onChange={(e) => setEditingEvent({ ...editingEvent, tags: e.target.value })}
                  placeholder="Enter tags separated by commas (e.g., Football, Tournament, Weekly)"
                />
                <p className="text-xs text-gray-600">Separate multiple tags with commas</p>
              </div>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={handleCancelEdit}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} className="bg-blue-600 hover:bg-blue-700 text-white">
              <CheckCircle size={16} className="mr-2" />
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 size={20} />
              Delete Event
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this event? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {eventToDelete && (
            <div className="py-4">
              <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <Trophy size={20} className="text-red-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{eventToDelete.title}</p>
                    <p className="text-sm text-gray-600">{eventToDelete.date} • {eventToDelete.time}</p>
                    <p className="text-sm text-gray-600">{eventToDelete.participants} participants registered</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <Trash2 size={16} className="mr-2" />
              Delete Event
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Event Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus size={20} className="text-primary" />
              Create New Event
            </DialogTitle>
            <DialogDescription>
              Fill in the details below to create a new event.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Event Type */}
            <div className="space-y-2">
              <Label htmlFor="type">Event Type</Label>
              <Select
                value={newEvent.type}
                onValueChange={(value) => setNewEvent({ ...newEvent, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tournament">Tournament</SelectItem>
                  <SelectItem value="workshop">Workshop</SelectItem>
                  <SelectItem value="community">Community Event</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Event Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Event Title *</Label>
              <Input
                id="title"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                placeholder="Enter event title"
                required
              />
            </div>

            {/* Event Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                placeholder="Describe the event"
                className="h-24"
                required
              />
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <div className="relative">
                  <Calendar 
                    size={16} 
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 z-10 cursor-pointer hover:text-primary transition-colors" 
                    onClick={handleDateIconClick}
                  />
                  <Input
                    ref={dateInputRef}
                    id="date"
                    type="date"
                    value={newEvent.date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={handleDateChange}
                    className="pl-10 cursor-pointer"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time *</Label>
                <Input
                  id="time"
                  type="time"
                  value={newEvent.time}
                  onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Venue and Participants */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="venue">Venue</Label>
                <Input
                  id="venue"
                  value={newEvent.venue}
                  onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                  placeholder="Event venue"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxParticipants">Max Participants</Label>
                <Input
                  id="maxParticipants"
                  type="number"
                  value={newEvent.maxParticipants}
                  onChange={(e) => setNewEvent({ ...newEvent, maxParticipants: e.target.value })}
                  placeholder="Maximum participants"
                  min="1"
                />
              </div>
            </div>

            {/* Entry Fee and Prize */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="entryFee">Entry Fee</Label>
                <Input
                  id="entryFee"
                  value={newEvent.entryFee}
                  onChange={(e) => setNewEvent({ ...newEvent, entryFee: e.target.value })}
                  placeholder="e.g., ₹200 or Free"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prize">Prize/Reward</Label>
                <Input
                  id="prize"
                  value={newEvent.prize}
                  onChange={(e) => setNewEvent({ ...newEvent, prize: e.target.value })}
                  placeholder="e.g., ₹5,000 or Certificate"
                />
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Input
                id="tags"
                value={newEvent.tags}
                onChange={(e) => setNewEvent({ ...newEvent, tags: e.target.value })}
                placeholder="Enter tags separated by commas (e.g., Football, Tournament, Weekly)"
              />
              <p className="text-xs text-gray-600">Separate multiple tags with commas</p>
            </div>

            {/* Photo Upload */}
            <div className="space-y-2">
              <Label htmlFor="photo">Event Photo</Label>
              {newEvent.photoPreview ? (
                <div className="relative">
                  <img 
                    src={newEvent.photoPreview} 
                    alt="Event preview" 
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleRemovePhoto}
                    className="absolute top-2 right-2"
                  >
                    <X size={16} />
                  </Button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-4">
                    <Label htmlFor="photo-upload" className="cursor-pointer">
                      <span className="mt-2 block text-sm font-medium text-gray-900">
                        Click to upload event photo
                      </span>
                      <span className="mt-1 block text-xs text-gray-600">
                        PNG, JPG, GIF up to 5MB
                      </span>
                    </Label>
                    <Input
                      id="photo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitEvent} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <CheckCircle size={16} className="mr-2" />
              Create Event
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}