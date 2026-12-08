import React, { useState } from 'react'
import { motion } from 'motion/react'
import { 
  Eye, 
  EyeOff, 
  Building2, 
  Shield, 
  Users, 
  BarChart3, 
  Lock, 
  Mail, 
  Zap, 
  AlertCircle, 
  Sparkles, 
  Award, 
  TrendingUp,
  User,
  Phone,
  MapPin,
  Calendar,
  CheckCircle,
  ArrowLeft,
  Crown,
  Target
} from 'lucide-react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Alert, AlertDescription } from '../ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Badge } from '../ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Textarea } from '../ui/textarea'
import { ImageWithFallback } from '../figma/ImageWithFallback'

interface SignUpScreenProps {
  onSignUp: (userData: any) => { success: boolean; error?: string }
  onBackToLogin: () => void
}

export const SignUpScreen: React.FC<SignUpScreenProps> = ({ onSignUp, onBackToLogin }) => {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    // Personal Info
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    
    // Business Info
    businessName: '',
    businessType: '',
    location: '',
    description: '',
    
    // Role Selection
    role: 'owner'
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (error) setError('')
  }

  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
          setError('Please fill in all personal information fields')
          return false
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          setError('Please enter a valid email address')
          return false
        }
        break
      case 2:
        if (!formData.password || !formData.confirmPassword) {
          setError('Please enter and confirm your password')
          return false
        }
        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters long')
          return false
        }
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match')
          return false
        }
        break
      case 3:
        if (!formData.businessName || !formData.businessType || !formData.location) {
          setError('Please fill in all business information fields')
          return false
        }
        break
    }
    setError('')
    return true
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1)
    }
  }

  const handleBack = () => {
    setCurrentStep(prev => prev - 1)
    setError('')
  }

  const handleSubmit = async () => {
    if (!validateStep(3)) return
    
    setIsLoading(true)
    
    const result = onSignUp(formData)
    
    if (!result.success) {
      setError(result.error || 'Registration failed')
    }
    
    setIsLoading(false)
  }

  const businessTypes = [
    'Sports Complex',
    'Football Club',
    'Basketball Club',
    'Tennis Club',
    'Multi-Sport Facility',
    'Cricket Ground',
    'Badminton Center',
    'Fitness Center',
    'Academy/Training Center'
  ]

  const roleOptions = [
    {
      value: 'owner',
      title: 'Business Owner',
      description: 'Complete control and management',
      icon: Crown,
      features: ['Full Analytics', 'Staff Management', 'Financial Control', 'System Administration']
    },
    {
      value: 'manager',
      title: 'Facility Manager',
      description: 'Operations and team management',
      icon: Users,
      features: ['Booking Management', 'Staff Coordination', 'Customer Service', 'Reporting']
    },
    {
      value: 'staff',
      title: 'Ground Staff',
      description: 'Day-to-day operations',
      icon: Shield,
      features: ['Customer Check-ins', 'Payment Processing', 'Facility Maintenance', 'Basic Reporting']
    }
  ]

  const progressSteps = [
    { id: 1, title: 'Personal Info', icon: User },
    { id: 2, title: 'Security', icon: Lock },
    { id: 3, title: 'Business Details', icon: Building2 },
    { id: 4, title: 'Complete', icon: CheckCircle }
  ]

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background with sports imagery */}
      <div className="absolute inset-0">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1603380530253-c7e4694869f2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcG9ydHMlMjBmaWVsZCUyMHN0YWRpdW0lMjBhZXJpYWwlMjB2aWV3fGVufDF8fHx8MTc1NTY3NDc3NHww&ixlib=rb-4.1.0&q=80&w=1080"
          alt="Sports Stadium"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-slate-800/90 to-slate-900/95" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.15),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.15),transparent)]" />
      </div>
      
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white/20 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1.5, 0],
            }}
            transition={{
              duration: 4 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 4,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-7xl grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Side - Branding & Features */}
          <motion.div 
            className="space-y-10 lg:pr-12"
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {/* Logo and Header */}
            <div className="space-y-8">
              <motion.div 
                className="flex items-center gap-5"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
              >
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 via-purple-600 to-blue-700 rounded-3xl flex items-center justify-center shadow-2xl">
                    <span className="text-white text-3xl font-bold">T</span>
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-5xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
                    Join Turfigo
                  </h1>
                  <p className="text-xl text-slate-300 font-medium">Start Your Sports Business Journey</p>
                </div>
              </motion.div>
              
              <motion.div 
                className="space-y-4"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
              >
                <p className="text-2xl text-slate-200 leading-relaxed">
                  Create your professional sports facility account
                </p>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-blue-300 bg-clip-text text-transparent">
                  In Just 3 Minutes
                </p>
                <p className="text-lg text-slate-300 leading-relaxed max-w-xl">
                  Join over 500+ sports facilities already using Turfigo to streamline operations and boost revenue.
                </p>
              </motion.div>
            </div>

            {/* Sports Images Showcase */}
            <motion.div 
              className="grid grid-cols-2 gap-4"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <div className="relative group">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1655926678720-a48dcf625fe1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmb290YmFsbCUyMHNvY2NlciUyMGZpZWxkJTIwZ3Jhc3N8ZW58MXx8fHwxNzU1Njc0Nzc4fDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Football Field"
                  className="w-full h-32 object-cover rounded-xl border border-white/20 group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-xl" />
                <div className="absolute bottom-3 left-3 text-white">
                  <p className="font-semibold">Football Fields</p>
                  <p className="text-sm text-slate-300">Natural & Artificial Grass</p>
                </div>
              </div>
              
              <div className="relative group">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1710378844976-93a6538671ef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYXNrZXRiYWxsJTIwY291cnQlMjBpbmRvb3IlMjBzcG9ydHN8ZW58MXx8fHwxNzU1Njc0NzgzfDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Basketball Court"
                  className="w-full h-32 object-cover rounded-xl border border-white/20 group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-xl" />
                <div className="absolute bottom-3 left-3 text-white">
                  <p className="font-semibold">Indoor Courts</p>
                  <p className="text-sm text-slate-300">Basketball & Multi-Sport</p>
                </div>
              </div>
            </motion.div>

            {/* Success Stories */}
            <motion.div 
              className="space-y-6"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              <h3 className="text-xl font-bold text-white">Why Sports Facilities Choose Turfigo</h3>
              <div className="grid gap-4">
                <div className="flex items-center gap-4 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">45% Revenue Increase</p>
                    <p className="text-sm text-slate-300">Average growth in first 6 months</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg flex items-center justify-center">
                    <Target className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">90% Efficiency Boost</p>
                    <p className="text-sm text-slate-300">Streamlined operations & automation</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Side - Sign Up Form */}
          <motion.div
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="w-full max-w-lg mx-auto"
          >
            <Card className="backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl shadow-black/20">
              <CardHeader className="space-y-6 pb-8">
                {/* Progress Indicator */}
                <div className="flex items-center justify-between">
                  {progressSteps.map((step, index) => (
                    <div key={step.id} className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                        currentStep >= step.id 
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 border-blue-400 text-white' 
                          : 'border-white/30 text-slate-400'
                      }`}>
                        <step.icon size={16} />
                      </div>
                      {index < progressSteps.length - 1 && (
                        <div className={`w-8 h-0.5 mx-2 transition-all duration-300 ${
                          currentStep > step.id ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-white/20'
                        }`} />
                      )}
                    </div>
                  ))}
                </div>

                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="text-center space-y-2"
                >
                  <CardTitle className="text-2xl font-bold text-white">
                    {currentStep === 1 && "Personal Information"}
                    {currentStep === 2 && "Account Security"}
                    {currentStep === 3 && "Business Details"}
                    {currentStep === 4 && "Account Created!"}
                  </CardTitle>
                  <p className="text-slate-300">
                    {currentStep === 1 && "Tell us about yourself"}
                    {currentStep === 2 && "Secure your account"}
                    {currentStep === 3 && "Setup your business profile"}
                    {currentStep === 4 && "Welcome to Turfigo!"}
                  </p>
                </motion.div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Step 1: Personal Information */}
                {currentStep === 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-200">First Name</label>
                        <div className="relative group">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={16} />
                          <Input
                            placeholder="John"
                            value={formData.firstName}
                            onChange={(e) => handleInputChange('firstName', e.target.value)}
                            className="pl-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-400 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-200">Last Name</label>
                        <div className="relative group">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={16} />
                          <Input
                            placeholder="Doe"
                            value={formData.lastName}
                            onChange={(e) => handleInputChange('lastName', e.target.value)}
                            className="pl-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-400 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-200">Email Address</label>
                      <div className="relative group">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={16} />
                        <Input
                          type="email"
                          placeholder="john@example.com"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          className="pl-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-400 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-200">Phone Number</label>
                      <div className="relative group">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={16} />
                        <Input
                          placeholder="+91 9876543210"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="pl-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-400 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Security */}
                {currentStep === 2 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-200">Password</label>
                      <div className="relative group">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={16} />
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Enter your password"
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          className="pl-10 pr-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-400 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 text-slate-400 hover:text-white hover:bg-white/5"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-200">Confirm Password</label>
                      <div className="relative group">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={16} />
                        <Input
                          type={showConfirmPassword ? 'text' : 'password'}
                          placeholder="Confirm your password"
                          value={formData.confirmPassword}
                          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                          className="pl-10 pr-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-400 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 text-slate-400 hover:text-white hover:bg-white/5"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                          {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </Button>
                      </div>
                    </div>

                    {/* Role Selection */}
                    <div className="space-y-3">
                      <label className="text-sm font-medium text-slate-200">Your Role</label>
                      <div className="space-y-3">
                        {roleOptions.map((role) => (
                          <div
                            key={role.value}
                            className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                              formData.role === role.value
                                ? 'border-blue-400 bg-blue-500/10'
                                : 'border-white/20 bg-white/5 hover:border-white/30'
                            }`}
                            onClick={() => handleInputChange('role', role.value)}
                          >
                            <div className="flex items-center gap-3">
                              <role.icon className={`w-5 h-5 ${formData.role === role.value ? 'text-blue-400' : 'text-slate-400'}`} />
                              <div className="flex-1">
                                <p className="font-medium text-white">{role.title}</p>
                                <p className="text-sm text-slate-300">{role.description}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Business Details */}
                {currentStep === 3 && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-200">Business Name</label>
                      <div className="relative group">
                        <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={16} />
                        <Input
                          placeholder="Elite Sports Complex"
                          value={formData.businessName}
                          onChange={(e) => handleInputChange('businessName', e.target.value)}
                          className="pl-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-400 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-200">Business Type</label>
                      <Select value={formData.businessType} onValueChange={(value) => handleInputChange('businessType', value)}>
                        <SelectTrigger className="h-12 bg-white/5 border-white/10 text-white focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20">
                          <SelectValue placeholder="Select business type" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700">
                          {businessTypes.map((type) => (
                            <SelectItem key={type} value={type} className="text-white hover:bg-slate-700">
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-200">Location</label>
                      <div className="relative group">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-blue-400 transition-colors" size={16} />
                        <Input
                          placeholder="Bengaluru, Karnataka"
                          value={formData.location}
                          onChange={(e) => handleInputChange('location', e.target.value)}
                          className="pl-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-400 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-200">Description (Optional)</label>
                      <Textarea
                        placeholder="Tell us about your sports facility..."
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        className="h-20 bg-white/5 border-white/10 text-white placeholder:text-slate-400 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20 resize-none"
                      />
                    </div>
                  </motion.div>
                )}

                {/* Error Display */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-300">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  </motion.div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  {currentStep > 1 ? (
                    <Button 
                      variant="outline"
                      onClick={handleBack}
                      className="flex-1 h-12 border-white/20 text-white hover:bg-white/5"
                    >
                      <ArrowLeft size={16} className="mr-2" />
                      Back
                    </Button>
                  ) : (
                    <Button 
                      variant="outline"
                      onClick={onBackToLogin}
                      className="flex-1 h-12 border-white/20 text-white hover:bg-white/5"
                    >
                      <ArrowLeft size={16} className="mr-2" />
                      Sign In
                    </Button>
                  )}
                  
                  {currentStep < 3 ? (
                    <Button 
                      onClick={handleNext}
                      className="flex-1 h-12 bg-gradient-to-r from-blue-600 via-blue-500 to-purple-600 hover:from-blue-700 hover:via-blue-600 hover:to-purple-700 shadow-lg shadow-blue-500/25"
                    >
                      Next Step
                    </Button>
                  ) : (
                    <Button 
                      onClick={handleSubmit}
                      disabled={isLoading}
                      className="flex-1 h-12 bg-gradient-to-r from-green-600 via-emerald-500 to-green-600 hover:from-green-700 hover:via-emerald-600 hover:to-green-700 shadow-lg shadow-green-500/25"
                    >
                      {isLoading ? (
                        <motion.div 
                          className="flex items-center gap-2"
                          animate={{ opacity: [1, 0.5, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        >
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Creating Account...
                        </motion.div>
                      ) : (
                        <>
                          <CheckCircle size={16} className="mr-2" />
                          Create Account
                        </>
                      )}
                    </Button>
                  )}
                </div>
                
                <div className="text-center text-slate-300 border-t border-white/10 pt-6">
                  <p className="text-sm">
                    By creating an account, you agree to our{' '}
                    <span className="text-blue-400 hover:text-blue-300 cursor-pointer">Terms of Service</span>{' '}
                    and{' '}
                    <span className="text-blue-400 hover:text-blue-300 cursor-pointer">Privacy Policy</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}