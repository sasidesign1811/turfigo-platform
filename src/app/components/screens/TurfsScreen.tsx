import React, { useState } from 'react'
import { motion } from 'motion/react'
import { Search, Filter, Star, Heart, Share2, MapPin, IndianRupee } from 'lucide-react'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Card, CardContent } from '../ui/card'
import { Badge } from '../ui/badge'
import { ImageWithFallback } from '../figma/ImageWithFallback'
import { turfs, sportsCategories } from '../../data/mockData'

interface TurfsScreenProps {
  onTurfSelect: (turf: any) => void
  onBookingOpen: (turf: any) => void
}

export const TurfsScreen: React.FC<TurfsScreenProps> = ({ onTurfSelect, onBookingOpen }) => {
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="pb-20">
      <div className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              placeholder="Search turfs, sports, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 py-3 rounded-xl border-gray-200"
            />
          </div>
          <Button variant="outline" size="sm" className="px-4 py-3 rounded-xl">
            <Filter size={20} />
          </Button>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto">
          {sportsCategories.map((sport) => (
            <Badge 
              key={sport}
              variant={sport === 'All' ? 'default' : 'outline'}
              className={`px-4 py-2 whitespace-nowrap cursor-pointer ${
                sport === 'All' ? 'bg-[#104DE8] text-white' : 'border-gray-300'
              }`}
            >
              {sport}
            </Badge>
          ))}
        </div>

        <div className="space-y-4">
          {turfs.map((turf) => (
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
                  <div className="absolute top-4 right-4 flex gap-2">
                    <Button size="sm" variant="ghost" className="bg-white/90 backdrop-blur-sm">
                      <Heart size={16} />
                    </Button>
                    <Button size="sm" variant="ghost" className="bg-white/90 backdrop-blur-sm">
                      <Share2 size={16} />
                    </Button>
                  </div>
                  <div className="absolute bottom-4 left-4 flex gap-2">
                    <Badge className="bg-[#104DE8] text-white">{turf.sport}</Badge>
                    {turf.isOpen ? (
                      <Badge className="bg-green-500 text-white">Open</Badge>
                    ) : (
                      <Badge className="bg-red-500 text-white">Closed</Badge>
                    )}
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="text-lg mb-1">{turf.name}</h4>
                      <p className="text-gray-600 text-sm mb-2">{turf.location}</p>
                      <div className="flex items-center gap-4 text-sm mb-3">
                        <div className="flex items-center gap-1">
                          <Star size={14} className="text-yellow-500 fill-current" />
                          <span>{turf.rating}</span>
                          <span className="text-gray-500">({turf.reviews})</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin size={14} className="text-gray-400" />
                          <span className="text-gray-600">{turf.distance}</span>
                        </div>
                      </div>
                      <div className="flex gap-1 flex-wrap">
                        {turf.amenities.slice(0, 3).map((amenity) => (
                          <Badge key={amenity} variant="outline" className="text-xs">
                            {amenity}
                          </Badge>
                        ))}
                        {turf.amenities.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{turf.amenities.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-lg">
                        <IndianRupee size={16} />
                        <span>{turf.pricePerHour}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">per hour</p>
                      <Button 
                        size="sm" 
                        className="bg-[#104DE8] hover:bg-[#0A2FB4]"
                        onClick={(e) => {
                          e.stopPropagation()
                          onBookingOpen(turf)
                        }}
                      >
                        Book Now
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}