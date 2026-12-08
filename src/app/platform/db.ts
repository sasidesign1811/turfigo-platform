import { createClient } from '@supabase/supabase-js'

/**
 * Supabase client for the Turfigo platform (project "turfigo").
 * The URL and the anon key are public by design: every table is protected by Row Level Security.
 * Override with VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY (e.g. for a staging project).
 */
const URL = import.meta.env.VITE_SUPABASE_URL || 'https://oalsjlwtqddppvfijrse.supabase.co'
const ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hbHNqbHd0cWRkcHB2ZmlqcnNlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MTkyMzYsImV4cCI6MjExMjE5NTIzNn0.AJ1LepVdR_826phcC8X-3l3I9PjRXf2cEmagPVsXQTo'

export type Surface = 'master' | 'player' | 'owner'

/** Each app keeps its own sign-in, so being signed in as Master never signs out a player on the same browser. */
export const SURFACE: Surface =
  typeof location === 'undefined' ? 'owner'
  : location.pathname.startsWith('/master') ? 'master'
  : location.pathname.startsWith('/explore') || location.pathname.startsWith('/partner') ? 'player'
  : 'owner'

export const db = createClient(URL, ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: `turfigo-auth-${SURFACE}` },
})
