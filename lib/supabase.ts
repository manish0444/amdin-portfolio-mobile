import 'react-native-url-polyfill/auto'
import { createClient } from '@supabase/supabase-js'

// You'll need to replace these with your actual Supabase credentials
// Or use environment variables: process.env.EXPO_PUBLIC_SUPABASE_URL
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://cqqalnupkntijtqiyxws.supabase.co'
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNxcWFsbnVwa250aWp0cWl5eHdzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgzODE0OTUsImV4cCI6MjA3Mzk1NzQ5NX0.eJkGoBbbGC7pBRdI3dHzE_D0GHVcN2x4599imApUGzE'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Project = {
  id: string
  title: string
  slug: string
  description?: string
  summary?: string
  content?: string
  images?: string[]
  live_link?: string
  github_link?: string
  created_at: string
  updated_at: string
}