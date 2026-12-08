import React, { useEffect, useState } from 'react'
import { db } from '../../platform/db'
import { motion } from 'motion/react'
import { 
  CreditCard, 
  Check, 
  Star, 
  Zap, 
  Shield, 
  Phone, 
  Calendar,
  Users,
  TrendingUp,
  Award,
  ArrowRight,
  Gift
} from 'lucide-react'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Switch } from '../ui/switch'
import { Separator } from '../ui/separator'

interface BillingSubscriptionProps {
  currentUser: {
    role: string
    businessName?: string
  }
}

export const BillingSubscription: React.FC<BillingSubscriptionProps> = ({ currentUser }) => {
  const [isYearly, setIsYearly] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState('pro')

  // Prices and commission come from the live plans table, so this page can never disagree with what Master bills
  const [live, setLive] = useState<Record<string, { price: number; commission: number; extra: number | null; included: number }>>({})
  useEffect(() => {
    db.from('plans').select('*').then(r => {
      if (r.error || !r.data) return
      setLive(Object.fromEntries(r.data.map((p: any) => [p.key, { price: p.monthly_price, commission: Number(p.commission_rate), extra: p.extra_location_price, included: p.locations_included }])))
    })
  }, [])

  const basePlans = [
    {
      id: 'lite',
      name: 'Lite',
      monthlyPrice: 999,
      yearlyPrice: 9990,
      savings: 2,
      description: 'Single-turf owner starting digital',
      target: 'Perfect for small turf owners just getting started',
      lever: 'Less than 1 slot per day cost',
      features: [
        'Up to 2 courts management',
        '150 bookings per month',
        'Basic customer management',
        'Payment tracking',
        'Mobile app access',
        'Email support'
      ],
      limitations: [
        'No advanced analytics',
        'No staff management',
        'Limited integrations'
      ],
      badge: null,
      color: 'from-blue-500 to-blue-600',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      id: 'pro',
      name: 'Pro',
      monthlyPrice: 2499,
      yearlyPrice: 24990,
      savings: 2,
      description: 'Busy turfs wanting automation',
      target: 'Most popular choice for growing businesses',
      lever: 'Complete business automation',
      features: [
        'Up to 10 courts management',
        'Unlimited bookings',
        'Advanced customer analytics',
        'Staff management system',
        'Financial reporting',
        'Automated notifications',
        'Payment gateway integration',
        'Priority email support',
        'Custom branding'
      ],
      limitations: [],
      badge: 'Best Value',
      color: 'from-primary to-blue-600',
      textColor: 'text-primary',
      bgColor: 'bg-primary/10'
    },
    {
      id: 'scale',
      name: 'Scale',
      monthlyPrice: 7999,
      yearlyPrice: 79990,
      savings: 2,
      description: 'Multi-turf + leagues',
      target: 'For owners running several locations',
      lever: 'About ₹1,600 per location with 5 locations',
      features: [
        'Up to 5 locations included (₹999 per extra)',
        'Unlimited courts & bookings',
        'Advanced business intelligence',
        'Multi-location management',
        'Tournament & league management',
        'White-label solution',
        'API access',
        'Dedicated account manager',
        'Priority phone support',
        'Custom integrations'
      ],
      limitations: [],
      badge: 'Enterprise',
      color: 'from-purple-500 to-purple-600',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ]

  const plans = basePlans.map(p => {
    const l = live[p.id]
    if (!l) return p
    return {
      ...p,
      monthlyPrice: l.price,
      yearlyPrice: l.price * 10,
      features: [
        `${l.included} location${l.included === 1 ? '' : 's'} included${l.extra !== null ? ` · ₹${l.extra.toLocaleString()}/month for each extra location` : ''}`,
        ...p.features.filter(f => !/included|per extra/i.test(f)),
        `${l.commission}% fee on bookings the Turfigo player app brings you (0% on your own customers)`,
      ],
    }
  })
  const currentPlan = plans.find(p => p.id === 'pro') // Mock current plan

  const formatPrice = (price: number) => {
    return `₹${price.toLocaleString()}`
  }

  const calculateSavings = (monthly: number, yearly: number) => {
    const monthlyCost = monthly * 12
    const savings = monthlyCost - yearly
    return Math.round((savings / monthlyCost) * 100)
  }

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-full"
        >
          <Gift size={16} />
          <span className="font-medium">First 30 days free for all new subscribers!</span>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent"
        >
          Choose Your Perfect Plan
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg text-muted-foreground max-w-2xl mx-auto"
        >
          Scale your turf business with the right tools. Start free for 30 days, no credit card required.
        </motion.p>
      </div>

      {/* Current Plan Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="bg-gradient-to-r from-primary/10 to-blue-50 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                  <Star className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold">Current Plan: Pro</h3>
                  <p className="text-sm text-muted-foreground">
                    Next billing: Dec 20, 2025 • ₹2,499/month
                  </p>
                </div>
              </div>
              <div className="text-right">
                <Badge className="bg-green-100 text-green-700">
                  24 days left in trial
                </Badge>
                <p className="text-sm text-muted-foreground mt-1">
                  Cancel anytime
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Billing Toggle */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex items-center justify-center gap-4"
      >
        <span className={`font-medium ${!isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>
          Monthly
        </span>
        <Switch 
          checked={isYearly} 
          onCheckedChange={setIsYearly}
          className="data-[state=checked]:bg-primary"
        />
        <span className={`font-medium ${isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>
          Yearly
        </span>
        <Badge className="bg-green-100 text-green-700 ml-2">
          Save 2 months free
        </Badge>
      </motion.div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan, index) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + index * 0.1 }}
            className={`relative ${plan.id === 'pro' ? 'md:scale-105' : ''}`}
          >
            <Card className={`relative overflow-hidden hover:shadow-2xl transition-all duration-300 ${
              plan.id === selectedPlan ? 'ring-2 ring-primary shadow-xl' : ''
            } ${plan.id === 'pro' ? 'border-primary shadow-lg' : ''}`}>
              {plan.badge && (
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${plan.color}`} />
              )}
              
              <CardHeader className="relative pb-2">
                {plan.badge && (
                  <Badge className={`absolute -top-3 left-1/2 transform -translate-x-1/2 ${plan.bgColor} ${plan.textColor} border-0`}>
                    {plan.badge}
                  </Badge>
                )}
                
                <div className="text-center space-y-2 pt-4">
                  <h3 className="text-2xl font-bold">{plan.name}</h3>
                  <p className="text-sm text-muted-foreground">{plan.target}</p>
                  
                  <div className="space-y-1">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-bold">
                        {formatPrice(isYearly ? Math.round(plan.yearlyPrice / 12) : plan.monthlyPrice)}
                      </span>
                      <span className="text-muted-foreground">/month</span>
                    </div>
                    
                    {isYearly && (
                      <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">
                          Billed yearly: {formatPrice(plan.yearlyPrice)}
                        </p>
                        <Badge className="bg-green-100 text-green-700">
                          Save {calculateSavings(plan.monthlyPrice, plan.yearlyPrice)}%
                        </Badge>
                      </div>
                    )}
                    
                    <p className="text-xs text-muted-foreground mt-2">
                      {plan.lever}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <Button 
                  className={`w-full ${plan.id === 'pro' ? 'bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90' : ''}`}
                  variant={plan.id === selectedPlan ? 'default' : 'outline'}
                  onClick={() => setSelectedPlan(plan.id)}
                >
                  {plan.id === currentPlan?.id ? 'Current Plan' : 'Choose Plan'}
                  <ArrowRight size={16} className="ml-2" />
                </Button>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-500" />
                      What's included:
                    </h4>
                    <ul className="space-y-2">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {plan.limitations.length > 0 && (
                    <div>
                      <Separator className="my-4" />
                      <h4 className="font-medium mb-3 text-muted-foreground">
                        Limitations:
                      </h4>
                      <ul className="space-y-2">
                        {plan.limitations.map((limitation, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <span className="w-4 h-4 text-center mt-0.5">×</span>
                            <span>{limitation}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Feature Comparison */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-16"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Plan Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4">Features</th>
                    <th className="text-center p-4">Lite</th>
                    <th className="text-center p-4">Pro</th>
                    <th className="text-center p-4">Scale</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {[
                    { feature: 'Court Management', lite: '2 courts', pro: '10 courts', scale: 'Unlimited' },
                    { feature: 'Monthly Bookings', lite: '150', pro: 'Unlimited', scale: 'Unlimited' },
                    { feature: 'Locations included', lite: '1', pro: '1', scale: '5' },
                    { feature: 'Each extra location', lite: live.lite?.extra != null ? `₹${live.lite.extra}/mo` : '₹999/mo', pro: live.pro?.extra != null ? `₹${live.pro.extra.toLocaleString()}/mo` : '₹1,499/mo', scale: live.scale?.extra != null ? `₹${live.scale.extra}/mo` : '₹999/mo' },
                    { feature: 'Turfigo player-app fee', lite: live.lite ? `${live.lite.commission}%` : '8%', pro: live.pro ? `${live.pro.commission}%` : '5%', scale: live.scale ? `${live.scale.commission}%` : '3%' },
                    { feature: 'Customer Analytics', lite: 'Basic', pro: 'Advanced', scale: 'Enterprise' },
                    { feature: 'Staff Management', lite: '×', pro: '✓', scale: '✓' },
                    { feature: 'Financial Reports', lite: 'Basic', pro: 'Advanced', scale: 'Enterprise' },
                    { feature: 'API Access', lite: '×', pro: '×', scale: '✓' },
                    { feature: 'Phone Support', lite: '×', pro: '×', scale: '✓' },
                    { feature: 'Multi-location', lite: '×', pro: '×', scale: '✓' }
                  ].map((row, i) => (
                    <tr key={i}>
                      <td className="p-4 font-medium">{row.feature}</td>
                      <td className="p-4 text-center">{row.lite}</td>
                      <td className="p-4 text-center font-medium text-primary">{row.pro}</td>
                      <td className="p-4 text-center">{row.scale}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* FAQ Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="mt-16"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  q: "Can I change plans anytime?",
                  a: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately."
                },
                {
                  q: "What payment methods do you accept?",
                  a: "We accept all major credit cards, UPI, net banking, and digital wallets."
                },
                {
                  q: "Is my data secure?",
                  a: "Absolutely. We use bank-grade encryption and follow industry security standards."
                },
                {
                  q: "Do you offer refunds?",
                  a: "Yes, we offer a 30-day money-back guarantee on all plans."
                }
              ].map((faq, i) => (
                <div key={i} className="space-y-2">
                  <h4 className="font-medium">{faq.q}</h4>
                  <p className="text-sm text-muted-foreground">{faq.a}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}