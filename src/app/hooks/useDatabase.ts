import { useState, useEffect, useCallback } from 'react'
import {
  getBookings,
  getBookingsByDate,
  createBooking,
  updateBooking,
  deleteBooking,
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  getTurfs,
  createTurf,
  updateTurf,
  deleteTurf,
  getDashboardStats,
  getRevenueAnalytics,
  getCustomerAnalytics
} from '../lib/database'

export function useBookings(businessId: string) {
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchBookings = useCallback(async () => {
    if (!businessId) return
    
    setLoading(true)
    setError(null)
    try {
      const data = await getBookings(businessId)
      setBookings(data)
    } catch (err) {
      setError('Failed to fetch bookings')
      console.error('Error fetching bookings:', err)
    } finally {
      setLoading(false)
    }
  }, [businessId])

  const fetchBookingsByDate = useCallback(async (date: string) => {
    if (!businessId) return []
    
    try {
      return await getBookingsByDate(businessId, date)
    } catch (err) {
      console.error('Error fetching bookings by date:', err)
      return []
    }
  }, [businessId])

  const addBooking = useCallback(async (booking: any) => {
    const result = await createBooking({ ...booking, business_id: businessId })
    if (result.success) {
      await fetchBookings()
    }
    return result
  }, [businessId, fetchBookings])

  const editBooking = useCallback(async (id: string, updates: any) => {
    const result = await updateBooking(id, updates)
    if (result.success) {
      await fetchBookings()
    }
    return result
  }, [fetchBookings])

  const removeBooking = useCallback(async (id: string) => {
    const result = await deleteBooking(id)
    if (result.success) {
      await fetchBookings()
    }
    return result
  }, [fetchBookings])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  return {
    bookings,
    loading,
    error,
    fetchBookings,
    fetchBookingsByDate,
    addBooking,
    editBooking,
    removeBooking
  }
}

export function useCustomers(businessId: string) {
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCustomers = useCallback(async () => {
    if (!businessId) return
    
    setLoading(true)
    setError(null)
    try {
      const data = await getCustomers(businessId)
      setCustomers(data)
    } catch (err) {
      setError('Failed to fetch customers')
      console.error('Error fetching customers:', err)
    } finally {
      setLoading(false)
    }
  }, [businessId])

  const addCustomer = useCallback(async (customer: any) => {
    const result = await createCustomer({ ...customer, business_id: businessId })
    if (result.success) {
      await fetchCustomers()
    }
    return result
  }, [businessId, fetchCustomers])

  const editCustomer = useCallback(async (id: string, updates: any) => {
    const result = await updateCustomer(id, updates)
    if (result.success) {
      await fetchCustomers()
    }
    return result
  }, [fetchCustomers])

  const removeCustomer = useCallback(async (id: string) => {
    const result = await deleteCustomer(id)
    if (result.success) {
      await fetchCustomers()
    }
    return result
  }, [fetchCustomers])

  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers])

  return {
    customers,
    loading,
    error,
    fetchCustomers,
    addCustomer,
    editCustomer,
    removeCustomer
  }
}

export function useStaff(businessId: string) {
  const [staff, setStaff] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStaff = useCallback(async () => {
    if (!businessId) return
    
    setLoading(true)
    setError(null)
    try {
      const data = await getStaff(businessId)
      setStaff(data)
    } catch (err) {
      setError('Failed to fetch staff')
      console.error('Error fetching staff:', err)
    } finally {
      setLoading(false)
    }
  }, [businessId])

  const addStaff = useCallback(async (staffMember: any) => {
    const result = await createStaff({ ...staffMember, business_id: businessId })
    if (result.success) {
      await fetchStaff()
    }
    return result
  }, [businessId, fetchStaff])

  const editStaff = useCallback(async (id: string, updates: any) => {
    const result = await updateStaff(id, updates)
    if (result.success) {
      await fetchStaff()
    }
    return result
  }, [fetchStaff])

  const removeStaff = useCallback(async (id: string) => {
    const result = await deleteStaff(id)
    if (result.success) {
      await fetchStaff()
    }
    return result
  }, [fetchStaff])

  useEffect(() => {
    fetchStaff()
  }, [fetchStaff])

  return {
    staff,
    loading,
    error,
    fetchStaff,
    addStaff,
    editStaff,
    removeStaff
  }
}

export function useTurfs(businessId: string) {
  const [turfs, setTurfs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTurfs = useCallback(async () => {
    if (!businessId) return
    
    setLoading(true)
    setError(null)
    try {
      const data = await getTurfs(businessId)
      setTurfs(data)
    } catch (err) {
      setError('Failed to fetch turfs')
      console.error('Error fetching turfs:', err)
    } finally {
      setLoading(false)
    }
  }, [businessId])

  const addTurf = useCallback(async (turf: any) => {
    const result = await createTurf({ ...turf, business_id: businessId })
    if (result.success) {
      await fetchTurfs()
    }
    return result
  }, [businessId, fetchTurfs])

  const editTurf = useCallback(async (id: string, updates: any) => {
    const result = await updateTurf(id, updates)
    if (result.success) {
      await fetchTurfs()
    }
    return result
  }, [fetchTurfs])

  const removeTurf = useCallback(async (id: string) => {
    const result = await deleteTurf(id)
    if (result.success) {
      await fetchTurfs()
    }
    return result
  }, [fetchTurfs])

  useEffect(() => {
    fetchTurfs()
  }, [fetchTurfs])

  return {
    turfs,
    loading,
    error,
    fetchTurfs,
    addTurf,
    editTurf,
    removeTurf
  }
}

export function useDashboardStats(businessId: string) {
  const [stats, setStats] = useState({
    todayBookings: 0,
    todayRevenue: 0,
    totalCustomers: 0,
    activeStaff: 0,
    activeTurfs: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    if (!businessId) return
    
    setLoading(true)
    setError(null)
    try {
      const data = await getDashboardStats(businessId)
      setStats(data)
    } catch (err) {
      setError('Failed to fetch dashboard stats')
      console.error('Error fetching dashboard stats:', err)
    } finally {
      setLoading(false)
    }
  }, [businessId])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return {
    stats,
    loading,
    error,
    fetchStats
  }
}

export function useAnalytics(businessId: string) {
  const [revenueData, setRevenueData] = useState<any[]>([])
  const [customerData, setCustomerData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRevenueAnalytics = useCallback(async (startDate: string, endDate: string) => {
    if (!businessId) return
    
    setLoading(true)
    setError(null)
    try {
      const data = await getRevenueAnalytics(businessId, startDate, endDate)
      setRevenueData(data)
    } catch (err) {
      setError('Failed to fetch revenue analytics')
      console.error('Error fetching revenue analytics:', err)
    } finally {
      setLoading(false)
    }
  }, [businessId])

  const fetchCustomerAnalytics = useCallback(async () => {
    if (!businessId) return
    
    try {
      const data = await getCustomerAnalytics(businessId)
      setCustomerData(data)
    } catch (err) {
      console.error('Error fetching customer analytics:', err)
    }
  }, [businessId])

  return {
    revenueData,
    customerData,
    loading,
    error,
    fetchRevenueAnalytics,
    fetchCustomerAnalytics
  }
}