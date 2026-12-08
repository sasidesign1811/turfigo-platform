import { supabase, Booking, Customer, Staff, Turf } from './supabase'

// Bookings Operations
export async function getBookings(businessId: string) {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      turfs (name, type),
      customers (name, phone)
    `)
    .eq('business_id', businessId)
    .order('date', { ascending: false })

  if (error) {
    console.error('Error fetching bookings:', error)
    return []
  }

  return data || []
}

export async function getBookingsByDate(businessId: string, date: string) {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      turfs (name, type),
      customers (name, phone)
    `)
    .eq('business_id', businessId)
    .eq('date', date)
    .order('start_time', { ascending: true })

  if (error) {
    console.error('Error fetching bookings by date:', error)
    return []
  }

  return data || []
}

export async function createBooking(booking: any) {
  const { data, error } = await supabase
    .from('bookings')
    .insert(booking)
    .select()
    .single()

  if (error) {
    console.error('Error creating booking:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

export async function updateBooking(id: string, updates: any) {
  const { data, error } = await supabase
    .from('bookings')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating booking:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

export async function deleteBooking(id: string) {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting booking:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

// Customers Operations
export async function getCustomers(businessId: string) {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching customers:', error)
    return []
  }

  return data || []
}

export async function createCustomer(customer: any) {
  const { data, error } = await supabase
    .from('customers')
    .insert(customer)
    .select()
    .single()

  if (error) {
    console.error('Error creating customer:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

export async function updateCustomer(id: string, updates: any) {
  const { data, error } = await supabase
    .from('customers')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating customer:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

export async function deleteCustomer(id: string) {
  const { error } = await supabase
    .from('customers')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting customer:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

// Staff Operations
export async function getStaff(businessId: string) {
  const { data, error } = await supabase
    .from('staff')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching staff:', error)
    return []
  }

  return data || []
}

export async function createStaff(staff: any) {
  const { data, error } = await supabase
    .from('staff')
    .insert(staff)
    .select()
    .single()

  if (error) {
    console.error('Error creating staff:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

export async function updateStaff(id: string, updates: any) {
  const { data, error } = await supabase
    .from('staff')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating staff:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

export async function deleteStaff(id: string) {
  const { error } = await supabase
    .from('staff')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting staff:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

// Turfs Operations
export async function getTurfs(businessId: string) {
  const { data, error } = await supabase
    .from('turfs')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching turfs:', error)
    return []
  }

  return data || []
}

export async function createTurf(turf: any) {
  const { data, error } = await supabase
    .from('turfs')
    .insert(turf)
    .select()
    .single()

  if (error) {
    console.error('Error creating turf:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

export async function updateTurf(id: string, updates: any) {
  const { data, error } = await supabase
    .from('turfs')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating turf:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

export async function deleteTurf(id: string) {
  const { error } = await supabase
    .from('turfs')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting turf:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

// Dashboard Analytics
export async function getDashboardStats(businessId: string) {
  try {
    // Get today's bookings
    const today = new Date().toISOString().split('T')[0]
    const { data: todayBookings } = await supabase
      .from('bookings')
      .select('total_amount')
      .eq('business_id', businessId)
      .eq('date', today)

    // Get total customers
    const { count: customersCount } = await supabase
      .from('customers')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId)

    // Get active staff
    const { count: staffCount } = await supabase
      .from('staff')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .eq('status', 'active')

    // Get total turfs
    const { count: turfsCount } = await supabase
      .from('turfs')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .eq('status', 'active')

    // Calculate today's revenue
    const todayRevenue = todayBookings?.reduce((sum, booking) => sum + booking.total_amount, 0) || 0

    return {
      todayBookings: todayBookings?.length || 0,
      todayRevenue,
      totalCustomers: customersCount || 0,
      activeStaff: staffCount || 0,
      activeTurfs: turfsCount || 0
    }
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return {
      todayBookings: 0,
      todayRevenue: 0,
      totalCustomers: 0,
      activeStaff: 0,
      activeTurfs: 0
    }
  }
}

// Revenue Analytics
export async function getRevenueAnalytics(businessId: string, startDate: string, endDate: string) {
  const { data, error } = await supabase
    .from('bookings')
    .select('date, total_amount, payment_status')
    .eq('business_id', businessId)
    .gte('date', startDate)
    .lte('date', endDate)
    .eq('payment_status', 'paid')

  if (error) {
    console.error('Error fetching revenue analytics:', error)
    return []
  }

  return data || []
}

// Customer Analytics
export async function getCustomerAnalytics(businessId: string) {
  const { data, error } = await supabase
    .from('customers')
    .select('total_bookings, total_spent, last_booking_date')
    .eq('business_id', businessId)

  if (error) {
    console.error('Error fetching customer analytics:', error)
    return []
  }

  return data || []
}