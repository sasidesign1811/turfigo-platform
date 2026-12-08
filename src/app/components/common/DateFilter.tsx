import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Calendar, ChevronDown, X, ArrowRight, Check } from 'lucide-react'
import { Button } from '../ui/button'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '../ui/dropdown-menu'
import { Calendar as CalendarComponent } from '../ui/calendar'
import { format } from 'date-fns'

export interface DateRange {
  from: Date
  to: Date
  label: string
  key: string
}

interface DateFilterProps {
  selectedRange: DateRange
  onRangeChange: (range: DateRange) => void
  className?: string
}

export const DateFilter: React.FC<DateFilterProps> = ({
  selectedRange,
  onRangeChange,
  className = ''
}) => {
  const [showCustomCalendar, setShowCustomCalendar] = useState(false)
  const [customFromDate, setCustomFromDate] = useState<Date>()
  const [customToDate, setCustomToDate] = useState<Date>()
  const [step, setStep] = useState<'from' | 'to'>('from')

  // Helper functions for date calculations
  const startOfDay = (date: Date) => {
    const newDate = new Date(date)
    newDate.setHours(0, 0, 0, 0)
    return newDate
  }

  const endOfDay = (date: Date) => {
    const newDate = new Date(date)
    newDate.setHours(23, 59, 59, 999)
    return newDate
  }

  const subDays = (date: Date, days: number) => {
    const result = new Date(date)
    result.setDate(result.getDate() - days)
    return result
  }

  // Predefined date ranges
  const getDateRanges = (): DateRange[] => {
    const now = new Date()
    
    return [
      {
        key: 'today',
        label: 'Today',
        from: startOfDay(now),
        to: endOfDay(now)
      },
      {
        key: 'last7days',
        label: 'Last 7 Days',
        from: startOfDay(subDays(now, 6)),
        to: endOfDay(now)
      },
      {
        key: 'last30days',
        label: 'Last 30 Days',
        from: startOfDay(subDays(now, 29)),
        to: endOfDay(now)
      }
    ]
  }

  const dateRanges = getDateRanges()

  const handlePresetSelect = (range: DateRange) => {
    onRangeChange(range)
    resetCustomState()
  }

  const resetCustomState = () => {
    setCustomFromDate(undefined)
    setCustomToDate(undefined)
    setStep('from')
  }

  const handleCustomDateApply = () => {
    if (customFromDate && customToDate) {
      const fromDate = customFromDate
      const toDate = customToDate
      
      // Ensure dates are in correct order
      const actualFrom = fromDate <= toDate ? fromDate : toDate
      const actualTo = fromDate <= toDate ? toDate : fromDate
      
      const customRange: DateRange = {
        key: 'custom',
        label: `${format(actualFrom, 'MMM d')} - ${format(actualTo, 'MMM d, yyyy')}`,
        from: startOfDay(actualFrom),
        to: endOfDay(actualTo)
      }
      
      onRangeChange(customRange)
      setShowCustomCalendar(false)
      resetCustomState()
    }
  }

  const handleCustomRangeCancel = () => {
    setShowCustomCalendar(false)
    resetCustomState()
  }

  const handleFromDateSelect = (date: Date | undefined) => {
    if (date) {
      setCustomFromDate(date)
      setStep('to')
    }
  }

  const handleToDateSelect = (date: Date | undefined) => {
    if (date) {
      setCustomToDate(date)
    }
  }

  const formatDisplayLabel = (range: DateRange) => {
    if (range.key === 'today') {
      return 'Today'
    }
    if (range.key === 'custom') {
      return range.label
    }
    return range.label
  }

  const getDaysBetween = (from: Date, to: Date) => {
    const timeDiff = Math.abs(to.getTime() - from.getTime())
    return Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1
  }

  // Close modal when clicking outside or pressing escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showCustomCalendar) {
        handleCustomRangeCancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [showCustomCalendar])

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="gap-2 min-w-[180px] justify-between h-10 bg-card border-border hover:bg-muted/60 text-foreground">
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-muted-foreground" />
              <span className="text-sm font-medium">{formatDisplayLabel(selectedRange)}</span>
            </div>
            <ChevronDown size={14} className="text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 bg-popover border-border shadow-xl text-popover-foreground">
          {dateRanges.map((range) => (
            <DropdownMenuItem
              key={range.key}
              onClick={() => handlePresetSelect(range)}
              className={`cursor-pointer text-sm py-2.5 px-3 ${
                selectedRange.key === range.key 
                  ? 'bg-primary text-primary-foreground font-medium' 
                  : 'hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              {range.label}
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault()
              setShowCustomCalendar(true)
            }}
            className="cursor-pointer text-sm py-2.5 px-3 hover:bg-accent hover:text-accent-foreground border-t border-border mt-1"
          >
            <Calendar size={14} className="mr-2" />
            Custom Range
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Quick Date Info */}
      <div className="text-xs text-muted-foreground hidden sm:block">
        {format(selectedRange.from, 'MMM d')} - {format(selectedRange.to, 'MMM d, yyyy')}
      </div>

      {/* Custom Date Range Modal */}
      <AnimatePresence>
        {showCustomCalendar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
              onClick={handleCustomRangeCancel}
            />
            
            {/* Modal Content */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="relative bg-card rounded-2xl shadow-2xl border border-border w-full max-w-2xl mx-4 overflow-hidden text-card-foreground"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border bg-muted/30">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Calendar size={18} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">Select Date Range</h3>
                    <p className="text-sm text-muted-foreground">Choose your custom date period</p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleCustomRangeCancel}
                  className="h-8 w-8 p-0 hover:bg-muted rounded-full text-muted-foreground hover:text-foreground"
                >
                  <X size={16} />
                </Button>
              </div>

              {/* Step Indicator */}
              <div className="px-6 py-4 bg-card border-b border-border/50">
                <div className="flex items-center justify-center gap-4">
                  <div className={`flex items-center gap-2 ${step === 'from' ? 'text-primary' : customFromDate ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                      step === 'from' ? 'bg-primary text-primary-foreground' : 
                      customFromDate ? 'bg-emerald-500/20 text-emerald-500' : 
                      'bg-muted text-muted-foreground'
                    }`}>
                      {customFromDate ? <Check size={12} /> : '1'}
                    </div>
                    <span className="text-sm font-medium">From Date</span>
                  </div>
                  
                  <ArrowRight size={16} className="text-muted-foreground/40" />
                  
                  <div className={`flex items-center gap-2 ${step === 'to' && customFromDate ? 'text-primary' : customToDate ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                      step === 'to' && customFromDate ? 'bg-primary text-primary-foreground' : 
                      customToDate ? 'bg-emerald-500/20 text-emerald-500' : 
                      'bg-muted text-muted-foreground'
                    }`}>
                      {customToDate ? <Check size={12} /> : '2'}
                    </div>
                    <span className="text-sm font-medium">To Date</span>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Date Selection Summary */}
                {(customFromDate || customToDate) && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-primary/10 rounded-xl border border-primary/20"
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">
                          {customFromDate && customToDate ? (
                            <>Selected: {format(customFromDate, 'MMM d')} - {format(customToDate, 'MMM d, yyyy')}</>
                          ) : customFromDate ? (
                            <>From: {format(customFromDate, 'MMM d, yyyy')} • Select end date</>
                          ) : (
                            'Select start date'
                          )}
                        </p>
                        {customFromDate && customToDate && (
                          <p className="text-xs text-primary font-medium">
                            {getDaysBetween(customFromDate, customToDate)} days
                          </p>
                        )}
                      </div>
                      {customFromDate && customToDate && (
                        <div className="flex items-center gap-1 text-emerald-500">
                          <Check size={16} />
                          <span className="text-sm font-medium">Ready</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Calendar */}
                <div className="flex justify-center">
                  <div className="bg-muted/20 rounded-xl p-4 border border-border/50">
                    <CalendarComponent
                      mode="single"
                      selected={step === 'from' ? customFromDate : customToDate}
                      onSelect={step === 'from' ? handleFromDateSelect : handleToDateSelect}
                      disabled={(date) => {
                        if (step === 'to' && customFromDate) {
                          return date < customFromDate
                        }
                        return false
                      }}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Helper Text */}
                <div className="mt-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    {step === 'from' ? (
                      'Select the start date for your range'
                    ) : (
                      'Select the end date for your range'
                    )}
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between gap-3 p-6 border-t border-border bg-muted/20">
                <div className="flex items-center gap-2">
                  {customFromDate && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setStep('from')
                        setCustomToDate(undefined)
                      }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      ← Back to start date
                    </Button>
                  )}
                </div>
                
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    onClick={handleCustomRangeCancel}
                    className="px-6"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCustomDateApply}
                    disabled={!customFromDate || !customToDate}
                    className="px-6 bg-[#0551F1] hover:bg-[#0551F1]/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Apply Range
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Default date range helper
export const getDefaultDateRange = (): DateRange => {
  const now = new Date()
  const startOfDay = (date: Date) => {
    const newDate = new Date(date)
    newDate.setHours(0, 0, 0, 0)
    return newDate
  }
  const endOfDay = (date: Date) => {
    const newDate = new Date(date)
    newDate.setHours(23, 59, 59, 999)
    return newDate
  }
  
  return {
    key: 'today',
    label: 'Today',
    from: startOfDay(now),
    to: endOfDay(now)
  }
}

// Helper function to filter data by date range
export const filterDataByDateRange = <T extends { date: string | Date }>(
  data: T[],
  dateRange: DateRange
): T[] => {
  return data.filter(item => {
    const itemDate = new Date(item.date)
    return itemDate >= dateRange.from && itemDate <= dateRange.to
  })
}