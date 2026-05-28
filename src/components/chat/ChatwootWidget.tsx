import { useEffect } from 'react'
import type { RewardSession } from '../../utils/rewards'

interface Props {
  rewardSession: RewardSession
  mirageClicked: boolean
  stormFailures: number
  completionTimeSec: number
  sessionId: string
}

declare global {
  interface Window {
    chatwootSettings?: Record<string, unknown>
    $chatwoot?: {
      toggle: (state: 'open' | 'close') => void
      setCustomAttributes: (attrs: Record<string, unknown>) => void
      setUser: (id: string, attrs: Record<string, unknown>) => void
    }
    chatwootSDK?: { run: (config: Record<string, unknown>) => void }
  }
}

export function ChatwootWidget({ rewardSession, mirageClicked, stormFailures, completionTimeSec, sessionId }: Props) {
  useEffect(() => {
    const token = import.meta.env.VITE_CHATWOOT_TOKEN
    const baseUrl = import.meta.env.VITE_CHATWOOT_URL

    if (!token || !baseUrl) {
      console.warn('[Chatwoot] VITE_CHATWOOT_TOKEN or VITE_CHATWOOT_URL not set')
      return
    }

    window.chatwootSettings = {
      hideMessageBubble: true,
      position: 'right',
      locale: 'es',
      type: 'standard',
    }

    const existing = document.getElementById('chatwoot-sdk')
    if (existing) {
      openWithPayload()
      return
    }

    const script = document.createElement('script')
    script.id = 'chatwoot-sdk'
    script.src = `${baseUrl}/packs/js/sdk.js`
    script.defer = true
    script.async = true
    script.onload = () => {
      window.chatwootSDK?.run({ websiteToken: token, baseUrl })
      // Give SDK ~2s to initialize before setting attributes
      setTimeout(openWithPayload, 2000)
    }
    document.body.appendChild(script)
  }, []) // only once on mount

  function openWithPayload() {
    const { treasures, totalPercentage } = rewardSession
    const maxRarity = treasures.reduce<string>((acc, t) => {
      const order = { común: 0, raro: 1, legendario: 2 }
      return order[t.rarityTier] > order[acc as keyof typeof order] ? t.rarityTier : acc
    }, 'común')

    window.$chatwoot?.setCustomAttributes({
      session_id: sessionId,
      treasures_total: totalPercentage,
      treasure_1_pct: treasures[0]?.percentage,
      treasure_2_pct: treasures[1]?.percentage,
      treasure_3_pct: treasures[2]?.percentage,
      rarity_tier_max: maxRarity,
      mirage_clicked: mirageClicked,
      completion_time_sec: completionTimeSec,
      storm_failed_count: stormFailures,
      funnel_source: new URLSearchParams(location.search).get('utm_source') ?? 'direct',
    })
    window.$chatwoot?.toggle('open')
  }

  return null
}
