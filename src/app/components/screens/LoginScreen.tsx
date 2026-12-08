import React, { useState } from 'react'
import { motion } from 'motion/react'
import { Eye, EyeOff, ChevronDown } from 'lucide-react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Card, CardContent } from '../ui/card'
import { Alert, AlertDescription } from '../ui/alert'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { ImageWithFallback } from '../figma/ImageWithFallback'

// High-performance night floodlit sports turf background (replaces 55MB raw PNG)
const sportsBackground = 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=1600&auto=format&fit=crop&q=80'

interface LoginScreenProps {
  onLogin: (credentials: { email: string; password: string; role?: string }) => Promise<{ success: boolean; error?: string }>
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
    role: 'Admin'
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    // Map role to appropriate demo email
    const roleEmailMap = {
      'Admin': 'admin@gmail.com',
      'Manager': 'manager@gmail.com', 
      'Staff': 'staff@gmail.com'
    }

    const loginCredentials = {
      email: credentials.email || roleEmailMap[credentials.role as keyof typeof roleEmailMap],
      password: credentials.password,
      role: credentials.role
    }

    const result = await onLogin(loginCredentials)
    
    if (!result.success) {
      setError(result.error || 'Login failed')
    }
    
    setIsLoading(false)
  }

  const roles = [
    { value: 'Admin', label: 'Admin' },
    { value: 'Manager', label: 'Manager' },
    { value: 'Staff', label: 'Staff' }
  ]



  const handleRoleChange = (role: string) => {
    setCredentials(c => ({ ...c, role }))
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${sportsBackground})`,
        }}
      >
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-primary/30" />
      </div>

      {/* Header */}
      <div className="relative z-10 pt-6 sm:pt-10 text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h1 className="text-white text-3xl sm:text-4xl font-bold mb-1.5 drop-shadow-lg">Turfigo</h1>
          <p className="text-white/90 text-sm sm:text-lg drop-shadow-md">Professional Turf Management Platform</p>
        </motion.div>
      </div>

      {/* Login Form */}
      <div className="relative z-10 flex items-center justify-center p-4 sm:p-6 my-4 sm:my-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
          className="w-full max-w-md"
        >
          <Card className="bg-white/95 dark:bg-card/95 backdrop-blur-md border border-border/50 shadow-2xl rounded-2xl">
            <CardContent className="p-6 sm:p-8">
              <div className="text-center mb-6">
                <h2 className="text-foreground text-xl sm:text-2xl font-semibold mb-1">Welcome Back</h2>
                <p className="text-muted-foreground text-sm">Please sign in to your account</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Login As Section */}
                <div className="space-y-3">
                  <label className="block text-foreground text-lg font-medium">
                    Login As
                  </label>
                  <Select 
                    value={credentials.role} 
                    onValueChange={handleRoleChange}
                  >
                    <SelectTrigger className="w-full h-14 bg-gray-50 border border-gray-200 rounded-xl text-foreground text-lg px-4">
                      <SelectValue />
                      <ChevronDown className="h-5 w-5 text-gray-400" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
                      {roles.map((role) => (
                        <SelectItem 
                          key={role.value} 
                          value={role.value}
                          className="text-foreground hover:bg-gray-50 focus:bg-gray-50 px-4 py-3 text-lg"
                        >
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Email Address Section */}
                <div className="space-y-3">
                  <label className="block text-foreground text-lg font-medium">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    placeholder="Enter your email (optional for demo)"
                    value={credentials.email}
                    onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
                    className="w-full h-14 bg-gray-50 border border-gray-200 rounded-xl text-foreground text-lg px-4 placeholder:text-gray-500"
                  />
                </div>
                
                {/* Password Section */}
                <div className="space-y-3">
                  <label className="block text-foreground text-lg font-medium">
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password (optional for demo)"
                      value={credentials.password}
                      onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                      className="w-full h-14 bg-gray-50 border border-gray-200 rounded-xl text-foreground text-lg px-4 pr-12 placeholder:text-gray-500"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 h-8 w-8 text-gray-400 hover:text-gray-600 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </Button>
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive" className="rounded-xl">
                    <AlertDescription className="text-base">{error}</AlertDescription>
                  </Alert>
                )}

                {/* Sign In Button */}
                <Button 
                  type="submit" 
                  className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground text-lg font-medium rounded-xl shadow-sm transition-colors"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Signing in...
                    </div>
                  ) : (
                    'Sign In'
                  )}
                </Button>

              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}