import React from 'react'
import { motion } from 'motion/react'
import { MapPin, ChevronRight, Calendar, Users, Bell, Star, Heart, IndianRupee } from 'lucide-react'
import { Button } from '../ui/button'
import { Card, CardContent } from '../ui/card'
import { Badge } from '../ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar'
import { ImageWithFallback } from '../figma/ImageWithFallback'
import { turfs, events } from '../../data/mockData'

interface HomeScreenProps {
  userLocation: string
  onTabChange: (tab: string) => void
  onTurfSelect: (turf: any) => void
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ userLocation, onTabChange, onTurfSelect }) => {
  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-[#104DE8] text-white p-6 rounded-b-3xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-blue-100">Good evening</p>
            <h2 className="text-xl">Ready to play?</h2>
          </div>
          <div className="flex items-center gap-3">
            <Button size="sm" variant="ghost" className="text-white">
              <Bell size={20} />
            </Button>
            <Avatar>
              <AvatarImage src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <MapPin size={16} className="text-blue-200" />
          <span className="text-blue-100">{userLocation}</span>
          <ChevronRight size={16} className="text-blue-200" />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button 
              onClick={() => onTabChange('turfs')}
              className="w-full bg-white/20 backdrop-blur-sm text-white border-0 py-6 rounded-2xl hover:bg-white/30"
            >
              <div className="text-center">
                <Calendar className="mx-auto mb-2" size={24} />
                <div>Book a Turf</div>
              </div>
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button 
              onClick={() => onTabChange('events')}
              className="w-full bg-white/20 backdrop-blur-sm text-white border-0 py-6 rounded-2xl hover:bg-white/30"
            >
              <div className="text-center">
                <Users className="mx-auto mb-2" size={24} />
                <div>Join Events</div>
              </div>
            </Button>
          </motion.div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Recommendations */}
        <div>
          <h3 className="text-xl mb-4 text-gray-900">Recommended for you</h3>
          <div className="space-y-4">
            {turfs.slice(0, 2).map((turf) => (
              <motion.div key={turf.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card 
                  className="overflow-hidden border-0 shadow-lg cursor-pointer"
                  onClick={() => onTurfSelect(turf)}
                >
                  <div className="relative">
                    <ImageWithFallback
                      src={turf.image}
                      alt={turf.name}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-4 right-4">
                      <Button size="sm" variant="ghost" className="bg-white/90 backdrop-blur-sm">
                        <Heart size={16} />
                      </Button>
                    </div>
                    <div className="absolute bottom-4 left-4">
                      <Badge className="bg-[#104DE8] text-white">{turf.sport}</Badge>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg mb-1">{turf.name}</h4>
                        <p className="text-gray-600 text-sm mb-2">{turf.location}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <Star size={14} className="text-yellow-500 fill-current" />
                            <span>{turf.rating}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin size={14} className="text-gray-400" />
                            <span className="text-gray-600">{turf.distance}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-lg">
                          <IndianRupee size={16} />
                          <span>{turf.pricePerHour}</span>
                        </div>
                        <p className="text-sm text-gray-600">per hour</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Upcoming Events */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl text-gray-900">Trending Events</h3>
            <Button variant="ghost" size="sm" onClick={() => onTabChange('events')}>
              View All
            </Button>
          </div>
          <div className="grid gap-4">
            {events.slice(0, 2).map((event) => (
              <Card key={event.id} className="overflow-hidden border-0 shadow-lg">
                <div className="flex">
                  <ImageWithFallback
                    src={event.image}
                    alt={event.title}
                    className="w-24 h-24 object-cover"
                  />
                  <CardContent className="flex-1 p-4">
                    <h4 className="mb-1">{event.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">{event.venue}</p>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        <div>{event.date} • {event.time}</div>
                        <div>{event.participants}/{event.maxParticipants} players</div>
                      </div>
                      <Button size="sm" className="bg-[#104DE8] hover:bg-[#0A2FB4]">
                        Join
                      </Button>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}