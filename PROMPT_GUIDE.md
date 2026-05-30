# PROMPT_GUIDE — Mini-juegos Interactivos con React Three Fiber

Guía de prompts para generar mini-juegos optimizados para embudos de conversión usando Claude Code + R3F.

---

## Cómo usar esta guía

Hay dos modos de uso:

- **Modo guiado** (recomendado) — Pegá el **Prompt base con FASE 0** en Claude Code. Claude hace primero las preguntas de descubrimiento y no genera código hasta que confirmás las respuestas. Ideal para juegos nuevos o conceptos poco definidos.
- **Modo directo** — Completá los campos `[entre corchetes]` del prompt base y pegalo completo. Para cuando el concepto ya está claro y solo querés el código.

---

## Prompt base — Scaffolding completo (con FASE 0 de descubrimiento)

```
Actuá como un desarrollador experto en Creative Coding, WebGL y React Three Fiber.
Estoy usando Claude Code en mi entorno local para desarrollar un mini-juego interactivo
optimizado para un embudo de conversión web en [Nombre de la plataforma].

---

## ⚠️ FASE 0 — Descubrimiento (antes de codear)

No generes ningún código todavía. Primero, hacé todas las preguntas necesarias para
entender el proyecto completo. Solo después de que yo responda y confirme, procedé a
generar la estructura y el código. Si alguna de mis respuestas es ambigua o incompleta,
volvé a preguntar antes de avanzar.

Presentá las preguntas de forma clara y numerada, agrupadas por categoría, y sugerí
opciones por defecto cuando tenga sentido para que pueda responder rápido.

### 1. Concepto y mecánica
- ¿Cuál es el concepto del juego en una frase? (ej: caída libre esquivando obstáculos)
- ¿Cuál es el objetivo del jugador y cómo se gana/pierde?
- ¿Qué controles? (pointer events / drag & drop / movimiento de mouse en eje X / teclado)
- ¿Duración y curva de dificultad? (ej: partidas de 15s, velocidad sube cada 5s)

### 2. Stack técnico
- ¿Next.js o Vite?
- ¿Físicas con @react-three/rapier, @react-three/cannon, o animación manual en useFrame?
- ¿Confirmás Zustand para el estado, o preferís otra cosa?
- ¿Qué shape tiene game_state? (ej: 'idle' | 'playing' | 'gameover')

### 3. Integración con el embudo
- ¿Qué debe disparar el callback onGameComplete(score) y qué datos necesita pasar?
- ¿Hay alguna métrica de conversión o evento de analytics que registrar?
- ¿En qué plataforma/contexto se monta?

### 4. Dirección de arte
- ¿Estilo visual? (cyberpunk / minimalista premium / futurista / desértico / neon)
- ¿Paleta de colores y acentos? (ej: fondo #41385b, acentos #FFFFFF)
- ¿Preferencias de iluminación?

### 5. Restricciones y prioridades
- ¿Target de performance? (asumo 60fps en mobile salvo que digas otra cosa)
- ¿Hay límites de peso de bundle, assets o dependencias?

Esperá mis respuestas antes de continuar a la Fase 1.

---

## FASE 1 — Arquitectura y Stack Técnico

- Framework: React + Vite + TypeScript strict
- 3D: @react-three/fiber v9 + @react-three/drei v10
- Físicas: [definido en FASE 0]
    - @react-three/cannon v6   → física CPU en Web Worker, ideal para rebotes/caída
    - @react-three/rapier v2   → WASM Rapier, más preciso, mejor para colisiones complejas
    - useFrame manual          → cuando la física es simple (traslación lineal, tweening)
- Estado del juego: Zustand v5
    - Estados: 'idle' | 'playing' | 'gameover' | 'win'
    - Exponer: score, timeLeft, gameState, startGame(), resetGame()
- Evento del embudo: callback onGameComplete(result: { score: number; won: boolean })

---

## FASE 2 — Mecánicas del Juego (Gameplay)

- Objetivo principal: [definido en FASE 0]
- Controles: [definido en FASE 0 — elegí uno o combiná]
    - Click / tap en objetos 3D
    - Drag & drop
    - Movimiento del mouse/dedo en eje X (para mover al jugador)
    - Teclado (flechas / WASD) — no recomendado para mobile-first
- Duración de partida: [definido en FASE 0]
- Progresión de dificultad: [definido en FASE 0]
- Condición de victoria: [definido en FASE 0]
- Condición de derrota: [definido en FASE 0]

---

## FASE 3 — Dirección de Arte y Optimización

- Estilo visual: [definido en FASE 0]
- Paleta de colores:
    - Fondo: [definido en FASE 0]
    - Elementos interactivos: [definido en FASE 0]
    - UI overlay: blanco con opacidad
- Iluminación:
    - ambientLight intensity 0.4–0.6 (relleno suave)
    - directionalLight intensity 1.2–1.8, castShadow, shadow-mapSize 512×512
- Geometrías: SOLO nativas de Three.js (boxGeometry, sphereGeometry, cylinderGeometry).
  No uses texturas pesadas ni GLTF en la versión base.
- InstancedMesh: SÍ para cualquier objeto que se repita más de 5 veces (obstáculos, partículas).
- Canvas config:
    - dpr={[1, 2]}
    - antialias: false
    - powerPreference: 'high-performance'
    - performance={{ min: 0.5 }}   ← baja dpr auto si FPS < umbral

---

## FASE 4 — Entregables requeridos para Claude Code

Generá exactamente lo siguiente, en este orden:

1. **Estructura de archivos** sugerida para la carpeta del componente
2. **`<GameCanvas />`** — componente contenedor principal con Canvas + Physics + Suspense
3. **Componentes hijos modulares**:
   - `<Player />` — objeto controlado por el usuario
   - `<Obstacles />` o `<Targets />` — objetos generados dinámicamente
   - `<Environment />` — suelo, fondo, iluminación
   - `<GameHUD />` — overlay 2D con score y timer (HTML/CSS, fuera del Canvas)
4. **Hook Zustand** `useGameStore` con todo el estado del mini-juego
5. **Hook de eventos** `useGameEvents` para conectar resultados a Supabase o analytics

Prioridad: 60fps estable en mobile. Diseño modular y tipado TypeScript estricto.
```

---

## Prompt de variante — Solo física y controles

Para cuando el scaffold ya existe y solo necesitás definir el sistema de física y controles:

```
Stack existente: React + @react-three/fiber + @react-three/cannon.
Necesito implementar el sistema de movimiento y controles para:

Tipo de control: [Ej: "El jugador se mueve en el eje X siguiendo la posición del mouse/dedo"]
Restricciones: [Ej: "Límites en X de -4 a +4, sin movimiento en Y ni Z"]
Respuesta al input: [Ej: "Movimiento suavizado con lerp factor 0.15"]
Colisiones: [Ej: "El jugador colisiona con obstáculos que bajan desde arriba"]
Restitución y fricción: [Ej: "restitution 0.0, friction 1.0 (sin rebote, pegajoso)"]

El resultado de colisión debe emitir: onHit(objectId: string, type: 'good' | 'bad')
```

---

## Prompt de variante — Solo dirección de arte

Para cuando la mecánica está definida y necesitás los shaders/materiales:

```
Tengo una escena R3F con geometrías nativas (box, sphere).
Necesito aplicar la siguiente dirección de arte sin texturas externas:

Estilo: [Ej: "Glass morphism — materiales translúcidos con borde iluminado"]
Materiales disponibles: meshStandardMaterial, meshPhysicalMaterial, meshBasicMaterial.
Paleta: [Ej: colores hex]
Efecto especial: [Ej: "Bloom suave en los objetos interactivos usando @react-three/postprocessing"]
Iluminación: [Ej: "Tres point lights de colores RGB ubicados en triángulo alrededor de la escena"]
Sombras: shadow-mapSize 512×512, PCFShadowMap (no PCFSoftShadowMap — deprecado en three ≥0.175)

No uses texturas PNG/JPG. Todos los efectos deben salir de parámetros de material y luces.
```

---

## Prompt de variante — Integración con Supabase / Analytics

Para conectar los eventos del juego a la base de datos:

```
Tengo un mini-juego R3F que emite eventos via onGameEvent(event: SceneGameEvent).
Necesito crear el hook useGameEvents que:

1. Escucha los eventos: 'game_ready' | 'collision' | 'object_clicked' | 'game_complete'
2. Para 'game_complete': inserta en Supabase tabla 'game_sessions':
   { user_id, score, won, duration_sec, created_at }
3. Para 'collision' con impactVelocity > [threshold]: incrementa contador local
4. Al completar la sesión: llama a onGameComplete(result) para avanzar el embudo
5. Trackea en analytics (posthog/custom): evento 'minigame_completed' con score y won

Supabase client ya está configurado en src/lib/supabase.ts.
Analytics helper en src/utils/analytics.ts — función: track(eventName, props).
```

---

## Checklist pre-implementación

Antes de pedirle a Claude Code que genere el juego, confirmá estos puntos:

- [ ] ¿El concepto tiene una **mecánica central clara** (1 acción = 1 resultado)?
- [ ] ¿La duración de partida es **≤ 30 segundos**? (óptimo para embudo)
- [ ] ¿El evento de conversión está definido? (`onGameComplete` conectado a qué)
- [ ] ¿El stack de física elegido es proporcional a la complejidad? (useFrame > cannon > rapier)
- [ ] ¿El estilo visual puede lograrse **sin texturas externas**?
- [ ] ¿Los objetos repetidos usarán **instancedMesh**?

---

## Tabla de referencia rápida — Stack por tipo de juego

| Tipo de juego | Física recomendada | Controles | InstancedMesh |
|---|---|---|---|
| Caída / esquivar | `@react-three/cannon` | Mouse X / Touch | Sí (obstáculos) |
| Click en targets | `useFrame` manual | Pointer events | Sí (targets) |
| Puzzle arrastrar | `@react-three/rapier` | Drag & Drop | No |
| Plataformer simple | `@react-three/rapier` | Teclado / Touch | Opcional |
| Shooter / apuntar | `useFrame` manual | Pointer + Raycaster | Sí (proyectiles) |
| Coleccionar items | `@react-three/cannon` | Mouse X / Touch | Sí (items) |

---

## Notas de compatibilidad (stack actual: oasis-funnel)

- **three** `^0.184` → PCFSoftShadowMap deprecado, usar `shadows="percentage"` en `<Canvas>`
- **@react-three/fiber** `^9` → nativo React 19, sin `ReactDOM.render` legacy
- **@react-three/cannon** `^6` → Web Worker con `blob:` URL, requiere `worker-src blob: 'self'` en CSP
- **Draco decoder** → ya copiado en `/public/draco/`, activar con `useGLTF.setDecoderPath('/draco/')`
- **Vite chunks** → ya configurado: `three`, `r3f`, `r3f-physics` en chunks separados
