import { supabase, Profile } from './supabase'
import { userRoles } from '../data/mockData'

export interface LoginCredentials {
  email: string
  password: string
  role?: string
}

export interface AuthResponse {
  success: boolean
  error?: string
  user?: Profile
}

export interface SignUpData {
  email: string
  password: string
  fullName: string
  role: 'turf_owner' | 'manager' | 'ground_staff'
  businessName?: string
}

// Sign up new user
export async function signUp(data: SignUpData): Promise<AuthResponse> {
  try {
    const { email, password, fullName, role, businessName } = data

    // Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
          business_name: businessName
        }
      }
    })

    if (authError) {
      return { success: false, error: authError.message }
    }

    if (!authData.user) {
      return { success: false, error: 'User creation failed' }
    }

    // Create business if user is owner
    let businessId = null
    if (role === 'turf_owner' && businessName) {
      const { data: businessData, error: businessError } = await supabase
        .from('businesses')
        .insert({
          name: businessName,
          owner_id: authData.user.id,
          settings: {}
        })
        .select()
        .single()

      if (businessError) {
        console.error('Business creation error:', businessError)
      } else {
        businessId = businessData.id
      }
    }

    // Set permissions based on role
    const permissions = getPermissionsByRole(role)

    // Create user profile
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        email,
        full_name: fullName,
        role,
        business_name: businessName,
        business_id: businessId,
        permissions
      })
      .select()
      .single()

    if (profileError) {
      return { success: false, error: profileError.message }
    }

    return { success: true, user: profileData }
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred' }
  }
}

// Sign in user
export async function signIn(credentials: LoginCredentials): Promise<AuthResponse> {
  // First try mock authentication for demo purposes
  const mockResult = mockSignIn(credentials)
  if (mockResult.success) {
    return mockResult
  }

  // If mock auth fails, try Supabase (but wrap in timeout)
  try {
    // Set a timeout for Supabase operations
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Supabase timeout')), 5000)
    })

    const supabasePromise = (async () => {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password
      })

      // If Supabase authentication succeeds, get the profile
      if (!authError && authData.user) {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authData.user.id)
          .single()

        if (!profileError && profileData) {
          return { success: true, user: profileData }
        }
      }

      throw new Error(authError?.message || 'Authentication failed')
    })()

    return await Promise.race([supabasePromise, timeoutPromise])

  } catch (error) {
    console.error('Supabase auth error:', error)
    // Return the original mock result (which should contain error message)
    return mockResult
  }
}

// Mock authentication for demo/testing purposes
function mockSignIn(credentials: LoginCredentials): AuthResponse {
  const mockUsers = {
    'admin@gmail.com': {
      id: '11111111-1111-1111-1111-111111111111',
      email: 'admin@gmail.com',
      full_name: 'Rajesh Patel',
      role: 'turf_owner' as const,
      business_name: 'Elite Sports Complex',
      business_id: 'elite-001',
      permissions: ['all'],
      avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    'manager@gmail.com': {
      id: '22222222-2222-2222-2222-222222222222',
      email: 'manager@gmail.com',
      full_name: 'Priya Singh',
      role: 'manager' as const,
      business_name: 'Elite Sports Complex',
      business_id: 'elite-001',
      permissions: ['bookings', 'customers', 'staff', 'reports_basic', 'turfs'],
      avatar_url: 'https://images.unsplash.com/photo-1494790108755-2616c64ba692?w=150&h=150&fit=crop&crop=face',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    'staff@gmail.com': {
      id: '33333333-3333-3333-3333-333333333333',
      email: 'staff@gmail.com',
      full_name: 'Amit Kumar',
      role: 'ground_staff' as const,
      business_name: 'Elite Sports Complex',
      business_id: 'elite-001',
      permissions: ['checkin', 'payments', 'bookings_view'],
      avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  }

  const user = mockUsers[credentials.email as keyof typeof mockUsers]
  
  // Check for new credentials
  if (user && (
    (credentials.email === 'admin@gmail.com' && credentials.password === 'Admin@2025') ||
    (credentials.email === 'manager@gmail.com' && credentials.password === 'Manager@2025') ||
    (credentials.email === 'staff@gmail.com' && credentials.password === 'Staff@2025')
  )) {
    // Store user data for persistence
    localStorage.setItem('turfigo_mock_user', JSON.stringify(user))
    return { success: true, user }
  }
  
  return { success: false, error: 'Invalid credentials. Try: admin@gmail.com / Admin@2025' }
}

// Sign out user
export async function signOut(): Promise<{ success: boolean; error?: string }> {
  // Clear mock data first
  localStorage.removeItem('turfigo_mock_user')
  
  // Try Supabase sign out with timeout
  try {
    const timeoutPromise = new Promise<{ error: Error }>((_, reject) => {
      setTimeout(() => reject(new Error('Supabase timeout')), 3000)
    })

    const supabasePromise = supabase.auth.signOut()

    await Promise.race([supabasePromise, timeoutPromise])
    return { success: true }
  } catch (error) {
    console.error('Supabase sign out error:', error)
    // Even if Supabase fails, we've cleared local data, so consider it successful
    return { success: true }
  }
}

// Get current user session
export async function getCurrentUser(): Promise<Profile | null> {
  // First check for mock user
  try {
    const mockUser = localStorage.getItem('turfigo_mock_user')
    if (mockUser) {
      return JSON.parse(mockUser)
    }
  } catch (error) {
    console.error('Error parsing mock user:', error)
  }

  // Then try Supabase with timeout
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Supabase timeout')), 3000)
    })

    const supabasePromise = (async () => {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.user) {
        return null
      }

      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()

      if (error) {
        console.error('Error fetching profile:', error)
        return null
      }

      return profileData
    })()

    return await Promise.race([supabasePromise, timeoutPromise])
  } catch (error) {
    console.error('Error getting current user from Supabase:', error)
    return null
  }
}

// Update user profile
export async function updateProfile(updates: Partial<Profile>): Promise<AuthResponse> {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return { success: false, error: 'Not authenticated' }
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', user.id)
      .select()
      .single()

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true, user: data }
  } catch (error) {
    return { success: false, error: 'An unexpected error occurred' }
  }
}

// Get permissions based on role
function getPermissionsByRole(role: string): string[] {
  switch (role) {
    case 'turf_owner':
      return ['all']
    case 'manager':
      return ['bookings', 'customers', 'staff', 'reports_basic', 'turfs']
    case 'ground_staff':
      return ['checkin', 'payments', 'bookings_view']
    default:
      return []
  }
}

// Convert Supabase profile to app user format
export function convertProfileToUser(profile: Profile) {
  return {
    id: profile.id,
    name: profile.full_name,
    email: profile.email,
    role: profile.role === 'turf_owner' ? userRoles.TURF_OWNER : 
          profile.role === 'manager' ? userRoles.MANAGER : 
          userRoles.GROUND_STAFF,
    avatar: profile.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    businessName: profile.business_name || '',
    businessId: profile.business_id || '',
    permissions: profile.permissions || []
  }
}