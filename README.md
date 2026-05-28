# Oasis Funnel v2

Embudo de conversión gamificado para la red de juegos **Oasis**. Los usuarios recorren una experiencia de ~60-75s en el desierto, descubren 3 tesoros con bonos aleatorios reales, y llegan a un chat Chatwoot donde se convierten en leads.

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | React 18 + Vite + TypeScript |
| Animación | Rive (`@rive-app/react-canvas`) — con mock CSS/Framer Motion hasta recibir el .riv |
| UI overlays | Framer Motion + Tailwind CSS |
| Estado | Zustand |
| Chat | Chatwoot self-hosted (Railway) |
| Analytics | PostHog |
| Errores | Sentry |
| Anti-bot | Cloudflare Turnstile |
| Hosting | Vercel |

## Cómo correr el proyecto

```bash
cp .env.example .env
# Editar .env con los valores reales

npm install
npm run dev
```

Abre http://localhost:5173

### Build de producción

```bash
npm run build
npm run preview
```

## Variables de entorno

Ver `.env.example`. Las mínimas necesarias para funcionar en dev:

| Variable | Requerida | Descripción |
|----------|-----------|-------------|
| `VITE_CHATWOOT_TOKEN` | Sí (prod) | Token del inbox de Chatwoot |
| `VITE_CHATWOOT_URL` | Sí (prod) | URL base de tu instancia Chatwoot |
| `VITE_POSTHOG_KEY` | Opcional | Project key de PostHog |
| `VITE_SENTRY_DSN` | Opcional | DSN de Sentry |
| `VITE_TURNSTILE_SITE_KEY` | Sí (prod) | Site key de Cloudflare Turnstile |

En dev, Turnstile se bypasea automáticamente si `VITE_TURNSTILE_SITE_KEY` no está seteado.

## Arquitectura

```
src/
  game/
    DesertExperience.tsx    ← Orquestador principal
    MockCanvas.tsx          ← Escena visual (reemplazar con Rive cuando llegue el .riv)
    overlays/
      HookOverlay.tsx       ← Etapa 0: pantalla inicial
      DiscoveryRolodex.tsx  ← Animación de % girando al descubrir tesoro
      RarityFeedback.tsx    ← Burst visual según rareza
      StormPressOverlay.tsx ← Hold gesture (4s) para la tormenta
      OasisFinalOverlay.tsx ← Pantalla final + CTA + Turnstile
    hud/
      BonusCounter.tsx      ← Total acumulado en tiempo real
      MuteToggle.tsx
      SubtitlesToggle.tsx
  components/
    chat/ChatwootWidget.tsx ← Lazy load del SDK de Chatwoot
    TurnstileWidget.tsx     ← Cloudflare captcha invisible
  hooks/
    useGameFlow.ts          ← Lógica de etapas + analytics
    useRewardSession.ts     ← Genera y persiste rewards
    useAudioManager.ts      ← Audio (placeholders hasta recibir assets)
    useAnalytics.ts
  store/
    gameStore.ts            ← Zustand
  utils/
    rewards.ts              ← generateFullSession() — distribución bell-curve
    analytics.ts            ← Wrapper PostHog
    storage.ts              ← localStorage helpers + anti-abuse 24h
```

## Reemplazar el mock de Rive

Cuando el cliente entregue `desert-scene.riv`:

1. Copiar el archivo a `public/rive/desert-scene.riv`
2. Crear `src/game/RiveCanvas.tsx`:

```tsx
import { useRive, useStateMachineInput } from '@rive-app/react-canvas'

export function RiveCanvas({ ...props }) {
  const { rive, RiveComponent } = useRive({
    src: '/rive/desert-scene.riv',
    stateMachines: 'GameFlow',
    autoplay: true,
  })
  // mapear inputs de Rive a los mismos props que MockCanvas
  return <RiveComponent className="absolute inset-0 w-full h-full" />
}
```

3. En `DesertExperience.tsx`, reemplazar `<MockCanvas ... />` por `<RiveCanvas ... />`

## Sistema de recompensas

Los porcentajes son reales — generados una vez al inicio con `generateFullSession()`:

- Común (25%): 5-7%
- Raro (60%): 8-12%  
- Legendario (15%): 13-15%
- **Total posible**: 15-45% · **Promedio**: ~30%

## Fases de desarrollo

- [x] Fase 1: Setup + migración stack + Etapas 0-1 + sistema de rewards
- [ ] Fase 2: Etapas 2-3 completas + audio + PostHog conectado
- [ ] Fase 3: Etapa 4 + Chatwoot + Rive real
- [ ] Fase 4: Seguridad completa (ver checklist abajo)
- [ ] Fase 5: Polish + deploy

## Checklist de seguridad

- [x] CSP en `index.html`
- [x] `.env` en `.gitignore`
- [x] `.env.example` documentado
- [x] `crypto.randomUUID()` para sessionId
- [x] Cloudflare Turnstile en CTA final
- [x] Anti-abuse 24h en `storage.ts`
- [x] Sentry integrado
- [ ] `npm audit` sin high/critical
- [ ] Pasar por securityheaders.com (target: A)
- [ ] Pasar por observatory.mozilla.org (target: B+)
- [ ] Verificar con uBlock Origin activo
- [ ] Probar en modo incógnito
- [ ] Aviso de cookies (+18) visible
- [ ] Links a Privacidad y T&C en pantalla final
- [ ] 2FA en todos los admins de Chatwoot
- [ ] Backups automáticos de DB de Chatwoot (Railway)
- [ ] UptimeRobot configurado para Chatwoot + landing

## Notas para el diseñador (Rive)

State machine esperada: `GameFlow`

**Inputs que React controlará:**
- `currentStage` (number 0-4)
- `treasure1Discovered`, `treasure2Discovered`, `treasure3Discovered` (triggers)
- `mirageClicked` (trigger)
- `stormActive` (boolean)
- `stormResisting` (boolean)
- `gameComplete` (trigger)
- `rarityLevel` (number 1-3)

**Eventos que React escuchará:**
- `treasure1Clicked`, `treasure2Clicked`, `treasure3Clicked`
- `mirageWasClicked`
- `stageTransitionComplete`
