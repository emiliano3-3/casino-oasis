import posthog from 'posthog-js'

let initialized = false

export function initAnalytics() {
  const key = import.meta.env.VITE_POSTHOG_KEY
  const host = import.meta.env.VITE_POSTHOG_HOST ?? 'https://app.posthog.com'
  if (!key || initialized) return
  posthog.init(key, { api_host: host, capture_pageview: false })
  initialized = true
}

export function track(event: string, props?: Record<string, unknown>) {
  if (import.meta.env.DEV) {
    console.log(`[Analytics] ${event}`, props ?? '')
  }
  if (initialized) {
    posthog.capture(event, { ...props, timestamp: Date.now() })
  }
}

export function trackPageLeave(stage: number) {
  track('funnel_abandoned', { stage_at_exit: stage })
}
