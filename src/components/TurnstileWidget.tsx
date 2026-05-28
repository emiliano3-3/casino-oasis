/**
 * Cloudflare Turnstile invisible captcha.
 * Place before the final CTA to filter bots.
 * Renders nothing visible — Turnstile runs silently in the background.
 */
import { useEffect, useRef } from 'react'

interface Props {
  onSuccess: (token: string) => void
  onError?: () => void
}

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string
      remove: (id: string) => void
    }
  }
}

export function TurnstileWidget({ onSuccess, onError }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<string | null>(null)

  useEffect(() => {
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY
    if (!siteKey || !containerRef.current || !window.turnstile) return

    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      size: 'invisible',
      callback: onSuccess,
      'error-callback': onError,
    })

    return () => {
      if (widgetIdRef.current) window.turnstile?.remove(widgetIdRef.current)
    }
  }, [onSuccess, onError])

  return <div ref={containerRef} className="hidden" />
}
