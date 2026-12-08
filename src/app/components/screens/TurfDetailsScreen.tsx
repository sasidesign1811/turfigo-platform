import React from 'react'
import { ArrowLeft, Heart, Share2, Star, MapPin, IndianRupee, Camera } from 'lucide-react'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { ImageWithFallback } from '../figma/ImageWithFallback'

interface TurfDetailsScreenProps {
  selectedTurf: any
  onBack: () => void
  onBookingOpen: () => void
}

export const TurfDetailsScreen: React.FC<TurfDetailsScreenProps> = ({ 
  selectedTurf, 
  onBack, 
  onBookingOpen 
}) => {
  if (!selectedTurf) return null

  return (
    <div className="min-h-screen bg-white">
      <div className="relative">
        <ImageWithFallback
          src={selectedTurf.image}
          alt={selectedTurf.name}
          className="w-full h-64 object-cover"
        />
        <div className="absolute top-4 left-4">
          <Button 
            size="sm" 
            variant="ghost" 
            className="bg-white/90 backdrop-blur-sm"
            onClick={onBack}
          >
            <ArrowLeft size={20} />
          </Button>
        </div>
        <div className="absolute top-4 right-4 flex gap-2">
          <Button size="sm" variant="ghost" className="bg-white/90 backdrop-blur-sm">
            <Heart size={16} />
          </Button>
          <Button size="sm" variant="ghost" className="bg-white/90 backdrop-blur-sm">
            <Share2 size={16} />
          </Button>
        </div>
        <div className="absolute bottom-4 left-4 flex gap-2">
          <Badge className="bg-[#104DE8] text-white">{selectedTurf.sport}</Badge>
          {selectedTurf.isOpen ? (
            <Badge className="bg-green-500 text-white">Open Now</Badge>
          ) : (
            <Badge className="bg-red-500 text-white">Closed</Badge>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl mb-2">{selectedTurf.name}</h1>
          <p className="text-gray-600 mb-3">{selectedTurf.location}</p>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1">
              <Star size={16} className="text-yellow-500 fill-current" />
              <span>{selectedTurf.rating}</span>
              <span className="text-gray-500">({selectedTurf.reviews} reviews)</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin size={16} className="text-gray-400" />
              <span className="text-gray-600">{selectedTurf.distance}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-2xl">
            <IndianRupee size={20} />
            <span>{selectedTurf.pricePerHour}</span>
            <span className="text-sm text-gray-600 ml-1">per hour</span>
          </div>
        </div>

        <div>
          <h3 className="text-lg mb-3">Amenities</h3>
          <div className="grid grid-cols-2 gap-2">
            {selectedTurf.amenities.map((amenity: string) => (
              <div key={amenity} className="flex items-center gap-2 py-2">
                <div className="w-2 h-2 bg-[#104DE8] rounded-full" />
                <span className="text-sm">{amenity}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-lg mb-3">Gallery</h3>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((index) => (
              <div key={index} className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                <Camera size={24} className="text-gray-400" />
              </div>
            ))}
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t">
          <Button 
            className="w-full bg-[#104DE8] hover:bg-[#0A2FB4] py-4 text-lg rounded-xl"
            onClick={onBookingOpen}
          >
            Book Now - ₹{selectedTurf.pricePerHour}/hr
          </Button>
        </div>
      </div>
    </div>
  )
}