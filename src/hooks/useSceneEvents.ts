/**
 * useSceneEvents — puente entre InteractiveScene y el sistema de datos.
 *
 * Responsabilidades:
 *   1. Recibe eventos crudos de la escena 3D (colisiones, clicks, win).
 *   2. Decide si el evento es relevante según el estado del juego (gameStore).
 *   3. SLOT SUPABASE: llama a un endpoint de Supabase Edge Function para persistir.
 *
 * Ejemplo de uso:
 * ```tsx
 * const { handleGameEvent } = useSceneEvents()
 * <InteractiveScene onGameEvent={handleGameEvent} />
 * ```
 */

import { useCallback, useRef } from 'react'
import type { SceneGameEvent } from '../game/InteractiveScene'

// Umbral mínimo de velocidad de impacto para que una colisión cuente como "fuerte"
const STRONG_HIT_THRESHOLD = 5.0

export function useSceneEvents() {
  // Acumulador de colisiones fuertes en la sesión actual (sin re-renders innecesarios)
  const strongHitCount = useRef(0)

  const handleGameEvent = useCallback(async (event: SceneGameEvent) => {
    switch (event.type) {
      case 'collision': {
        if (event.impactVelocity >= STRONG_HIT_THRESHOLD) {
          strongHitCount.current += 1
        }

        // ── SLOT SUPABASE ──────────────────────────────────────────────────────
        // Descomentar cuando el proyecto tenga el cliente Supabase configurado:
        //
        // await supabase.from('scene_events').insert({
        //   session_id: gameStore.rewardSession?.sessionId,
        //   event_type: 'collision',
        //   object_id: event.objectId,
        //   impact_velocity: event.impactVelocity,
        //   strong_hit_count: strongHitCount.current,
        //   created_at: new Date().toISOString(),
        // })
        break
      }

      case 'object_clicked': {
        // ── SLOT SUPABASE ──────────────────────────────────────────────────────
        // await supabase.from('scene_events').insert({
        //   session_id: gameStore.rewardSession?.sessionId,
        //   event_type: 'object_clicked',
        //   object_id: event.objectId,
        //   created_at: new Date().toISOString(),
        // })
        break
      }

      case 'game_ready': {
        // La escena cargó completamente — ideal para marcar inicio de sesión
        // await supabase.from('sessions').update({ scene_loaded_at: new Date() })
        break
      }
    }
  }, [])

  return {
    handleGameEvent,
    getStrongHitCount: () => strongHitCount.current,
  }
}
