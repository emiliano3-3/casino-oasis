import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sentryVitePlugin } from '@sentry/vite-plugin'

export default defineConfig(({ mode }) => ({
  server: {
    host: true,   // expone en red local (accesible desde celular/otra PC en mismo WiFi)
    port: 5174,
  },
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
          // three.js + R3F bundled together (cannon must stay with r3f for worker URLs to resolve)
          if (
            id.includes('node_modules/three/') ||
            id.includes('@react-three/fiber') ||
            id.includes('@react-three/drei') ||
            id.includes('@react-three/cannon')
          ) return 'r3f'
        },
      },
    },
  },
}))
