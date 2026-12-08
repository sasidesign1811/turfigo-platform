import React, { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Button } from '../ui/button'
import { Card, CardContent } from '../ui/card'
import { Badge } from '../ui/badge'
import { userRoles } from '../../data/mockData'

interface OnboardingScreenProps {
  onGetStarted: () => void
  onRoleSelection?: (role: string) => void
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onGetStarted, onRoleSelection }) => {
  const [showRoleSelection, setShowRoleSelection] = useState(false)

  const roleOptions = [
    {
      role: userRoles.CUSTOMER,
      title: 'Sports Enthusiast',
      description: 'Book turfs, join events, connect with players',
      icon: '🏃‍♂️',
      color: 'bg-blue-500'
    },
    {
      role: userRoles.TURF_OWNER,
      title: 'Turf Owner',
      description: 'Manage your turf business, staff, and bookings',
      icon: '🏢',
      color: 'bg-green-500'
    },
    {
      role: userRoles.MANAGER,
      title: 'Manager',
      description: 'Handle bookings, customers, and operations',
      icon: '👨‍💼',
      color: 'bg-purple-500'
    },
    {
      role: userRoles.GROUND_STAFF,
      title: 'Ground Staff',
      description: 'Check-in customers and manage payments',
      icon: '⚽',
      color: 'bg-orange-500'
    }
  ]

  const handleRoleSelect = (role: string) => {
    if (onRoleSelection) {
      onRoleSelection(role)
    } else {
      onGetStarted()
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center">
          <AnimatePresence mode="wait">
            {!showRoleSelection ? (
              <motion.div
                key="welcome"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="mb-8"
              >
                <div className="text-6xl mb-6">🏟️</div>
                <h2 className="text-3xl mb-4 text-gray-900">Welcome to Turfigo</h2>
                <p className="text-gray-600 text-lg mb-8">
                  Book instantly. Join events. Track your sports life. 
                  Connect with a vibrant community of players.
                </p>

                <div className="space-y-4">
                  <Button 
                    onClick={() => setShowRoleSelection(true)}
                    className="w-full bg-[#104DE8] hover:bg-[#0A2FB4] text-white py-4 text-lg rounded-xl"
                  >
                    Get Started
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full py-4 text-lg rounded-xl border-[#104DE8] text-[#104DE8]"
                    onClick={() => setShowRoleSelection(true)}
                  >
                    Sign In
                  </Button>
                </div>

                <p className="text-sm text-gray-500 mt-6">
                  By continuing, you agree to our Terms & Privacy Policy
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="role-selection"
                initial={{ x: 300, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -300, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                <div className="mb-8">
                  <h2 className="text-2xl mb-2 text-gray-900">Choose Your Role</h2>
                  <p className="text-gray-600">
                    Select how you'll be using Turfigo
                  </p>
                </div>

                <div className="space-y-4">
                  {roleOptions.map((option, index) => (
                    <motion.div
                      key={option.role}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card 
                        className="cursor-pointer border-2 border-gray-200 hover:border-[#104DE8] transition-all duration-200"
                        onClick={() => handleRoleSelect(option.role)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl ${option.color} flex items-center justify-center text-2xl`}>
                              {option.icon}
                            </div>
                            <div className="flex-1 text-left">
                              <h3 className="font-medium text-lg text-gray-900">
                                {option.title}
                              </h3>
                              <p className="text-sm text-gray-600 mt-1">
                                {option.description}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                <Button 
                  variant="outline" 
                  onClick={() => setShowRoleSelection(false)}
                  className="w-full mt-6 py-3 text-gray-600 border-gray-300"
                >
                  Back
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}