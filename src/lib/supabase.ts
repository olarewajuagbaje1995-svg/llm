// Phase 3: Public website and programme catalogue
//
// Supabase client wiring. Reads VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
// from Vite env vars. Falls back to mock/preview mode whenever either value is
// missing, so the app works offline without a linked Supabase project.
//
// WARNING: Never place the Supabase service-role key in VITE_ variables or
// browser code. Only the public anon key belongs here.

import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseReady = Boolean(supabaseUrl && supabaseAnonKey)

// Typed Supabase client, or null when offline / not yet configured.
export const supabase: SupabaseClient<Database> | null = isSupabaseReady
  ? createClient<Database>(supabaseUrl as string, supabaseAnonKey as string)
  : null

export type { Database }
