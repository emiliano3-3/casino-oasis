import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sentryVitePlugin } from '@sentry/vite-plugin'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // Sentry source maps — only runs when VITE_SENTRY_DSN is set
    mode === 'production' && !!process.env.VITE_SENTRY_DSN && sentryVitePlugin({
      authToken: process.env.SENTRY_AUTH_TOKEN,
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
    }),
  ].filter(Boolean),

  build: {
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('@rive-app')) return 'rive'
          if (id.includes('framer-motion') || id.includes('zustand')) return 'vendor'
        },
      },
    },
  },
}))
