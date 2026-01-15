import { createClient } from '@supabase/supabase-js';

// Supabase client configuration
// NOTE: Supabase integration is not yet complete. This file is a placeholder.
// Once you complete the Supabase integration steps, this client will be functional.

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Helper function to check if Supabase is configured
export const isSupabaseConfigured = () => {
  return supabaseUrl && supabaseAnonKey;
};