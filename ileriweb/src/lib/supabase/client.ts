import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  // Create a supabase client on the browser with project's credentials
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL="https://evcyxoxdpjhaemkhbere.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_cy4i-NfTZGY-bNu6907bsA_r49KWhXi"
  )
}