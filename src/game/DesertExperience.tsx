/**
 * DesertExperience — orchestrates the full funnel.
 *
 * Layer order (bottom → top):
 *   1. RiveCanvas (desert.riv) — falls back to MockCanvas when .riv is absent
 *   2. Stage overlays (Hook, Rolodex, Rarity, Storm, Oasis)
 *   3. HUD (BonusCounter, MuteToggle, SubtitlesToggle) — always on top
 *
 * To switch to Rive: place desert.riv in /public/rive/ and set USE_RIVE=true.
 */
import { useState, useCallback, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'

import { MockCanvas } from './MockCanvas'
import { RiveCanvas } from './RiveCanvas'

const USE_RIVE = import.meta.env.VITE_USE_RIVE === 'true'
import { HookOverlay } from './overlays/HookOverlay'
import { DiscoveryRolodex } from './overlays/DiscoveryRolodex'
import { RarityFeedback } from './overlays/RarityFeedback'
import { StormPressOverlay } from './overlays/StormPressOverlay'
import { OasisFinalOverlay } from './overlays/OasisFinalOverlay'
import { BonusCounter } from './hud/BonusCounter'
import { MuteToggle } from './hud/MuteToggle'
import { SubtitlesToggle } from './hud/SubtitlesToggle'
import { ChatwootWidget } from '../components/chat/ChatwootWidget'

import { useGameFlow } from '../hooks/useGameFlow'
import { useRewardSession } from '../hooks/useRewardSession'
import { useAudioManager } from '../hooks/useAudioManager'
import { trackPageLeave } from '../utils/analytics'
import type { TreasureReward } from '../utils/rewards'

type RolodexState = { reward: TreasureReward; nextStage: 2 | 3 | 4 } | null

export function DesertExperience() {
  const flow = useGameFlow()
  const rewardSession = useRewardSession()
  const { play } = useAudioManager()

  const [rolodex, setRolodex] = useState<RolodexState>(null)
  const [rarityFeedback, setRarityFeedback] = useState<TreasureReward | null>(null)
  const [mirageVisible, setMirageVisible] = useState(true)
  const [stormDone, setStormDone] = useState(false)
  const [showChatwoot, setShowChatwoot] = useState(false)

  // Track funnel abandonment
  useEffect(() => {
    const handler = () => trackPageLeave(flow.stage)
    window.addEventListener('visibilitychange', handler)
    return () => window.removeEventListener('visibilitychange', handler)
  }, [flow.stage])

  // ── Treasure discovery handler ────────────────────────────────────────
  const handleTreasureClick = useCallback(
    (id: 1 | 2 | 3, nextStage: 2 | 3 | 4) => {
      if (!rewardSession) return
      const reward = rewardSession.treasures[id - 1]
      flow.discoverTreasure(id)

      // Play rarity-appropriate sound
      play(`ding-${reward.rarityTier}` as Parameters<typeof play>[0])

      // Show rarity burst first, then rolodex
      setRarityFeedback(reward)
      setTimeout(() => {
        setRarityFeedback(null)
        setRolodex({ reward, nextStage })
      }, reward.rarityTier === 'legendario' ? 1800 : 900)
    },
    [rewardSession, flow, play]
  )

  const handleRolodexDone = useCallback(() => {
    if (!rolodex) return
    const next = rolodex.nextStage
    setRolodex(null)
    if (next === 4) {
      flow.reachOasis()
    } else {
      flow.advanceAfterTreasure(next)
    }
  }, [rolodex, flow])

  const handleMirageClick = useCallback(() => {
    setMirageVisible(false)
    flow.clickMirage()
  }, [flow])

  // ── Storm ─────────────────────────────────────────────────────────────
  const handleStormComplete = useCallback(() => {
    flow.stormCompleted()
    setStormDone(true)
  }, [flow])

  // Once storm done, allow click on chest (stage stays at 3, chest becomes visible)
  // Chest click is gated by stormDone below

  // ── Chat open ─────────────────────────────────────────────────────────
  const handleOpenChat = useCallback(() => {
    flow.openChat()
    setShowChatwoot(true)
  }, [flow])

  const completionTimeSec = rewardSession
    ? Math.floor((Date.now() - rewardSession.generatedAt) / 1000)
    : 0

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ touchAction: 'none' }}>
      {/* ── Background canvas ── */}
      {USE_RIVE ? (
        <RiveCanvas
          stage={flow.stage}
          mirageVisible={mirageVisible && flow.stage === 2}
          onTreasure1Click={() => handleTreasureClick(1, 2)}
          onTreasure2Click={() => handleTreasureClick(2, 3)}
          onMirageClick={handleMirageClick}
          onTreasure3Click={stormDone ? () => handleTreasureClick(3, 4) : () => {}}
        />
      ) : (
        <MockCanvas
          stage={flow.stage}
          mirageVisible={mirageVisible && flow.stage === 2}
          onTreasure1Click={() => handleTreasureClick(1, 2)}
          onTreasure2Click={() => handleTreasureClick(2, 3)}
          onMirageClick={handleMirageClick}
          onTreasure3Click={stormDone ? () => handleTreasureClick(3, 4) : () => {}}
        />
      )}

      {/* ── Overlays ── */}
      <AnimatePresence>
        {flow.stage === 0 && (
          <HookOverlay key="hook" onStart={flow.startGame} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {flow.stage === 3 && !stormDone && (
          <StormPressOverlay
            key="storm"
            onComplete={handleStormComplete}
            onFail={flow.stormFailed}
            onStormStart={flow.stormStarted}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {rarityFeedback && (
          <RarityFeedback
            key="rarity"
            reward={rarityFeedback}
            onDone={() => setRarityFeedback(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {rolodex && (
          <DiscoveryRolodex
            key={`rolodex-${rolodex.reward.treasureId}`}
            reward={rolodex.reward}
            onDone={handleRolodexDone}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {flow.stage === 4 && rewardSession && (
          <OasisFinalOverlay
            key="oasis"
            rewardSession={rewardSession}
            onClaim={handleOpenChat}
          />
        )}
      </AnimatePresence>

      {/* ── HUD (always on top) ── */}
      {flow.stage > 0 && <BonusCounter />}
      <MuteToggle />
      <SubtitlesToggle />

      {/* ── Chatwoot (lazy, only mounts on claim) ── */}
      {showChatwoot && rewardSession && (
        <ChatwootWidget
          rewardSession={rewardSession}
          mirageClicked={flow.mirageClicked}
          stormFailures={flow.stormFailures}
          completionTimeSec={completionTimeSec}
          sessionId={rewardSession.sessionId}
        />
      )}
    </div>
  )
}
