import { useCallback, useEffect, useRef } from 'react'
import { useCasinoStore } from '../store/useCasinoStore'
import { supabase } from '../lib/supabase'
import type { DbGameResult } from '../lib/supabase'

export function useCasinoEvents() {
  const store      = useCasinoStore()
  const initialized = useRef(false)

  // ── Bootstrap: upsert player + session on mount ───────────────────────────

  useEffect(() => {
    if (initialized.current || !store.playerName || !store.playerPhone) return
    initialized.current = true
    bootstrap()
  }, [store.playerName, store.playerPhone])

  async function bootstrap() {
    if (!supabase) return
    try {
      const { data: player, error: pErr } = await supabase
        .from('casino_players')
        .upsert({ name: store.playerName, phone: store.playerPhone }, { onConflict: 'phone' })
        .select('id')
        .single()

      if (pErr || !player) return
      store.setPlayerId(player.id)

      const { data: session } = await supabase
        .from('casino_sessions')
        .upsert(
          {
            player_id: player.id,
            cash: store.cash,
            debit: store.debit,
            tickets: store.tickets,
            chips: store.chips,
            total_patrimony: store.totalPatrimony,
            casino_state: {
              slotMachines: store.slotMachines,
              tables: store.tables,
              decorLevel: store.decorLevel,
              staff: store.staff,
              purchasedUpgrades: store.purchasedUpgrades,
            },
          },
          { onConflict: 'player_id' }
        )
        .select('id')
        .single()

      if (session) store.setSessionId(session.id)
    } catch {
      // silent offline
    }
  }

  // ── Sync session state periodically ─────────────────────────────────────────

  const syncSession = useCallback(async () => {
    if (!supabase || !store.sessionId) return
    try {
      await supabase
        .from('casino_sessions')
        .update({
          cash: store.cash,
          debit: store.debit,
          tickets: store.tickets,
          chips: store.chips,
          total_patrimony: store.totalPatrimony,
          casino_state: {
            slotMachines: store.slotMachines,
            tables: store.tables,
            decorLevel: store.decorLevel,
            staff: store.staff,
            purchasedUpgrades: store.purchasedUpgrades,
          },
        })
        .eq('id', store.sessionId)
    } catch { /* silent */ }
  }, [store])

  // ── Log game result + update leaderboard ────────────────────────────────────

  const logGameResult = useCallback(async (result: Omit<DbGameResult, 'id' | 'created_at'>) => {
    if (!supabase || !store.sessionId) return
    try {
      await supabase.from('game_results').insert(result)
      if (store.playerId) {
        await supabase.from('leaderboard').upsert(
          {
            player_id: store.playerId,
            player_name: store.playerName,
            player_phone: store.playerPhone,
            total_patrimony: store.totalPatrimony,
          },
          { onConflict: 'player_id' }
        )
      }
    } catch { /* silent */ }
  }, [store])

  // ── onGameComplete → final sync + leaderboard ────────────────────────────────

  const onGameComplete = useCallback(async () => {
    await syncSession()
    if (!supabase || !store.playerId) return
    try {
      await supabase.from('leaderboard').upsert(
        {
          player_id: store.playerId,
          player_name: store.playerName,
          player_phone: store.playerPhone,
          total_patrimony: store.totalPatrimony,
        },
        { onConflict: 'player_id' }
      )
    } catch { /* silent */ }
  }, [syncSession, store])

  return { syncSession, logGameResult, onGameComplete }
}
