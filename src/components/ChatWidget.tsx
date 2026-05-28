import { useEffect } from 'react'
import { useGameStore } from '../store/gameStore'

interface GamePayload {
  llaves: number
  premio_total: string
  tiempo_juego: number
  espejismo_clickeado: boolean
}

interface Props {
  payload: GamePayload
}

declare global {
  interface Window {
    chatwootSettings?: Record<string, unknown>
    chatwootSDK?: { run: (config: Record<string, unknown>) => void }
  }
}

const PRIZES: Record<number, string> = {
  1: '$5000 + 10% fichas',
  2: '$5000 + 10% + 5% fichas',
  3: '$5000 + x2 + 50 giros',
}

export function ChatWidget({ payload }: Props) {
  const { isMuted } = useGameStore()

  useEffect(() => {
    // Load Chatwoot widget lazily (only when this component mounts)
    // TODO: replace CHATWOOT_TOKEN and CHATWOOT_BASE_URL with real values from .env
    const token = import.meta.env.VITE_CHATWOOT_TOKEN
    const baseUrl = import.meta.env.VITE_CHATWOOT_BASE_URL

    if (!token || !baseUrl) {
      console.warn('[ChatWidget] VITE_CHATWOOT_TOKEN or VITE_CHATWOOT_BASE_URL not set')
      return
    }

    window.chatwootSettings = {
      hideMessageBubble: false,
      position: 'right',
      locale: 'es',
      type: 'standard',
      launcherTitle: 'Hablar con el Guardián',
    }

    const script = document.createElement('script')
    script.src = `${baseUrl}/packs/js/sdk.js`
    script.defer = true
    script.async = true
    script.onload = () => {
      window.chatwootSDK?.run({ websiteToken: token, baseUrl })
      // Pass game payload as custom attributes after init
      setTimeout(() => {
        const bus = (window as unknown as Record<string, unknown>)['bus'] as
          | { $emit: (event: string, data: unknown) => void }
          | undefined
        bus?.$emit('set-custom-attributes', payload)
      }, 2000)
    }
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, []) // only on mount

  return null
}
