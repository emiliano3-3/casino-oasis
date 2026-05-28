import { useCallback } from 'react'

// TODO: install posthog-js and swap console.log → posthog.capture
export function useAnalytics() {
  const track = useCallback((event: string, props?: Record<string, unknown>) => {
    if (import.meta.env.DEV) {
      console.log(`[Analytics] ${event}`, props ?? '')
    }
    // posthog.capture(event, { ...props, timestamp: Date.now() })
  }, [])

  return { track }
}
