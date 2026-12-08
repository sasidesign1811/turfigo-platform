import { createClient } from '@supabase/supabase-js'

// Get Supabase credentials from environment variables
import { projectId, publicAnonKey } from '../utils/supabase/info'

const supabaseUrl = `https://${projectId}.supabase.co`
const supabaseAnonKey = publicAnonKey

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database Types
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          avatar_url?: string
          role: 'turf_owner' | 'manager' | 'ground_staff'
          business_name?: string
          business_id?: string
          permissions: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          avatar_url?: string
          role: 'turf_owner' | 'manager' | 'ground_staff'
          business_name?: string
          business_id?: string
          permissions?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          avatar_url?: string
          role?: 'turf_owner' | 'manager' | 'ground_staff'
          business_name?: string
          business_id?: string
          permissions?: string[]
          updated_at?: string
        }
      }
      businesses: {
        Row: {
          id: string
          name: string
          owner_id: string
          address?: string
          phone?: string
          email?: string
          settings: Record<string, any>
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          owner_id: string
          address?: string
          phone?: string
          email?: string
          settings?: Record<string, any>
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          address?: string
          phone?: string
          email?: string
          settings?: Record<string, any>
          updated_at?: string
        }
      }
      turfs: {
        Row: {
          id: string
          business_id: string
          name: string
          type: string
          size: string
          price_per_hour: number
          features: string[]
          status: 'active' | 'maintenance' | 'inactive'
          image_url?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_id: string
          name: string
          type: string
          size: string
          price_per_hour: number
          features?: string[]
          status?: 'active' | 'maintenance' | 'inactive'
          image_url?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          type?: string
          size?: string
          price_per_hour?: number
          features?: string[]
          status?: 'active' | 'maintenance' | 'inactive'
          image_url?: string
          updated_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          business_id: string
          turf_id: string
          customer_id: string
          date: string
          start_time: string
          end_time: string
          duration: number
          total_amount: number
          advance_amount: number
          remaining_amount: number
          status: 'confirmed' | 'pending' | 'completed' | 'cancelled'
          payment_status: 'paid' | 'partial' | 'pending'
          payment_method?: string
          notes?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_id: string
          turf_id: string
          customer_id: string
          date: string
          start_time: string
          end_time: string
          duration: number
          total_amount: number
          advance_amount?: number
          remaining_amount?: number
          status?: 'confirmed' | 'pending' | 'completed' | 'cancelled'
          payment_status?: 'paid' | 'partial' | 'pending'
          payment_method?: string
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          turf_id?: string
          customer_id?: string
          date?: string
          start_time?: string
          end_time?: string
          duration?: number
          total_amount?: number
          advance_amount?: number
          remaining_amount?: number
          status?: 'confirmed' | 'pending' | 'completed' | 'cancelled'
          payment_status?: 'paid' | 'partial' | 'pending'
          payment_method?: string
          notes?: string
          updated_at?: string
        }
      }
      customers: {
        Row: {
          id: string
          business_id: string
          name: string
          phone: string
          email?: string
          total_bookings: number
          total_spent: number
          last_booking_date?: string
          status: 'active' | 'inactive'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_id: string
          name: string
          phone: string
          email?: string
          total_bookings?: number
          total_spent?: number
          last_booking_date?: string
          status?: 'active' | 'inactive'
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          phone?: string
          email?: string
          total_bookings?: number
          total_spent?: number
          last_booking_date?: string
          status?: 'active' | 'inactive'
          updated_at?: string
        }
      }
      staff: {
        Row: {
          id: string
          business_id: string
          name: string
          phone: string
          email?: string
          role: string
          department?: string
          salary?: number
          experience?: number
          skills: string[]
          rating?: number
          performance_score?: number
          status: 'active' | 'inactive' | 'on_leave'
          join_date: string
          avatar_url?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_id: string
          name: string
          phone: string
          email?: string
          role: string
          department?: string
          salary?: number
          experience?: number
          skills?: string[]
          rating?: number
          performance_score?: number
          status?: 'active' | 'inactive' | 'on_leave'
          join_date: string
          avatar_url?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          phone?: string
          email?: string
          role?: string
          department?: string
          salary?: number
          experience?: number
          skills?: string[]
          rating?: number
          performance_score?: number
          status?: 'active' | 'inactive' | 'on_leave'
          avatar_url?: string
          updated_at?: string
        }
      }
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Business = Database['public']['Tables']['businesses']['Row']
export type Turf = Database['public']['Tables']['turfs']['Row']
export type Booking = Database['public']['Tables']['bookings']['Row']
export type Customer = Database['public']['Tables']['customers']['Row']
export type Staff = Database['public']['Tables']['staff']['Row']