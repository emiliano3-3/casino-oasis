import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const isConfigured = !!supabaseUrl && !!supabaseAnonKey

if (!isConfigured) {
  console.warn('[supabase] VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY no definidos — modo offline')
}

export const supabase = isConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null

// ─── Types que mapean las tablas ──────────────────────────────────────────────

export interface DbCasinoPlayer {
  id: string
  name: string
  phone: string
  created_at: string
  updated_at: string
}

export interface DbCasinoSession {
  id: string
  player_id: string
  cash: number
  debit: number
  tickets: number
  chips: number
  total_patrimony: number
  casino_state: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface DbGameResult {
  id?: string
  session_id: string
  game_type: 'slots' | 'roulette' | 'poker' | 'blackjack'
  bet: number
  outcome: 'win' | 'lose' | 'push'
  payout: number
  created_at?: string
}

export interface DbLeaderboardEntry {
  id: string
  player_id: string
  player_name: string
  player_phone: string
  total_patrimony: number
  created_at: string
}
