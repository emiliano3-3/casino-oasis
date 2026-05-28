import { useCallback } from 'react'
import { track } from '../utils/analytics'

export function useAnalytics() {
  const trackEvent = useCallback(
    (event: string, props?: Record<string, unknown>) => track(event, props),
    []
  )
  return { track: trackEvent }
}
