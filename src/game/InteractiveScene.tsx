/**
 * InteractiveScene — R3F boilerplate de alto rendimiento para mobile.
 *
 * Configuraciones de optimización aplicadas:
 *   - dpr={[1,2]}             → densidad de píxeles capped en 2x (mobile safe)
 *   - antialias: false        → ahorra GPU en pantallas high-DPI (el dpr compensa)
 *   - powerPreference: high   → solicita GPU dedicada en desktop/hybrid
 *   - stencil: false          → buffer de stencil deshabilitado (no lo usamos)
 *   - shadow-mapSize 512×512  → sombras livianas para mobile
 *   - useSphere/usePlane      → fisica en Web Worker via @react-three/cannon
 *   - broadphase SAP          → Sweep And Prune, más rápido que naive N² para escenas medianas
 *   - allowSleep              → los cuerpos en reposo dejan de calcular física (ahorra CPU)
 *
 * Draco decoder:
 *   Para cargar modelos .glb comprimidos, usar useGLTF de @react-three/drei.
 *   El decoder local ya está en /public/draco/ (copiado de three/examples/jsm/libs/draco).
 *   Activar con: useGLTF.setDecoderPath('/draco/')  ← llamar una vez en el entry point.
 *
 * Integración con Supabase (futuro):
 *   Los eventos del juego se emiten via onGameEvent → conectar a useSceneEvents hook
 *   o enviar directo a un endpoint de Supabase Edge Function.
 */

import { Suspense, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics, usePlane, useSphere } from '@react-three/cannon'
import { Html, useProgress, Preload } from '@react-three/drei'
import type * as THREE from 'three'

// ─── Tipos públicos ───────────────────────────────────────────────────────────

/** Eventos que la escena puede emitir hacia el exterior (store, Supabase, analytics). */
export type SceneGameEvent =
  | { type: 'collision'; objectId: string; impactVelocity: number }
  | { type: 'object_clicked'; objectId: string }
  | { type: 'game_ready' }

export interface InteractiveSceneProps {
  /** Callback para recibir eventos del juego y conectarlos a Supabase/Zustand. */
  onGameEvent?: (event: SceneGameEvent) => void
  /** Color de fondo del canvas. Defaults a transparente. */
  backgroundColor?: string
}

// ─── Loader interno (dentro del Canvas context) ───────────────────────────────

function SceneLoader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div style={{ color: '#ffffff', fontSize: '13px', fontFamily: 'monospace' }}>
        {Math.round(progress)}%
      </div>
    </Html>
  )
}

// ─── Suelo estático (masa=0 → no afectado por gravedad) ──────────────────────

function Ground() {
  const [ref] = usePlane<THREE.Mesh>(() => ({
    type: 'Static',
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, -2, 0],
  }))

  return (
    <mesh ref={ref} receiveShadow>
      <planeGeometry args={[24, 24]} />
      {/* shadowMaterial — solo muestra sombras, sin color propio, permite ver el fondo */}
      <shadowMaterial color="#000000" opacity={0.28} />
    </mesh>
  )
}

// ─── Esfera física con respuesta a clicks ─────────────────────────────────────

interface PhysicsSphereProps {
  id: string
  spawnPosition: [number, number, number]
  color: string
  onCollide: (id: string, impactVelocity: number) => void
  onClickObject: (id: string) => void
}

function PhysicsSphere({ id, spawnPosition, color, onCollide, onClickObject }: PhysicsSphereProps) {
  const [ref, api] = useSphere<THREE.Mesh>(() => ({
    mass: 1,
    position: spawnPosition,
    restitution: 0.55,   // coeficiente de rebote (0=sin rebote, 1=elástico perfecto)
    friction: 0.35,
    linearDamping: 0.08, // rozamiento con el aire
    onCollide: (e) => {
      const vel = Math.abs(e.contact.impactVelocity)
      // Filtrar micro-colisiones para no saturar el canal de eventos
      if (vel > 1.8) onCollide(id, parseFloat(vel.toFixed(2)))
    },
  }))

  const handleClick = useCallback(() => {
    // Impulso hacia arriba con ligera dispersión lateral (responsive al usuario)
    api.applyImpulse(
      [(Math.random() - 0.5) * 5, 9, (Math.random() - 0.5) * 5],
      [0, 0, 0],
    )
    onClickObject(id)
  }, [api, id, onClickObject])

  return (
    <mesh
      ref={ref}
      castShadow
      onClick={handleClick}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      <sphereGeometry args={[0.42, 20, 20]} />
      <meshStandardMaterial color={color} roughness={0.38} metalness={0.15} />
    </mesh>
  )
}

// ─── Contenido interno de la escena (requiere contexto Canvas) ────────────────

interface SceneContentProps {
  onGameEvent?: (event: SceneGameEvent) => void
}

function SceneContent({ onGameEvent }: SceneContentProps) {
  const handleCollision = useCallback((id: string, impactVelocity: number) => {
    onGameEvent?.({ type: 'collision', objectId: id, impactVelocity })
  }, [onGameEvent])

  const handleObjectClick = useCallback((id: string) => {
    onGameEvent?.({ type: 'object_clicked', objectId: id })
  }, [onGameEvent])

  return (
    <>
      {/* ── Iluminación optimizada para mobile ── */}
      {/* ambientLight suaviza las sombras duras sin costo de shadow map */}
      <ambientLight intensity={0.55} />

      {/* directionalLight con shadow map 512×512 — equilibrio calidad/GPU mobile */}
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.6}
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-near={0.5}
        shadow-camera-far={35}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.001}
      />

      {/* ── Motor de físicas ── */}
      {/* broadphase SAP → Sweep And Prune, O(n log n) vs O(n²) naive */}
      {/* allowSleep → los cuerpos quietos pausan su cálculo de física */}
      <Physics gravity={[0, -9.81, 0]} broadphase="SAP" allowSleep>
        <Ground />

        <PhysicsSphere
          id="sphere-orange"
          spawnPosition={[-0.6, 6, 0]}
          color="#FF6B35"
          onCollide={handleCollision}
          onClickObject={handleObjectClick}
        />
        <PhysicsSphere
          id="sphere-teal"
          spawnPosition={[0.6, 8.5, 0.3]}
          color="#4ECDC4"
          onCollide={handleCollision}
          onClickObject={handleObjectClick}
        />
        <PhysicsSphere
          id="sphere-yellow"
          spawnPosition={[0, 11, -0.3]}
          color="#FFE66D"
          onCollide={handleCollision}
          onClickObject={handleObjectClick}
        />
      </Physics>

      {/* Preload cachea assets referenciados por useGLTF/useTexture antes de mostrarlos */}
      <Preload all />
    </>
  )
}

// ─── Componente público ───────────────────────────────────────────────────────

/**
 * InteractiveScene — Canvas R3F con física lista para usar.
 *
 * Uso básico:
 * ```tsx
 * <InteractiveScene
 *   onGameEvent={(e) => {
 *     if (e.type === 'collision') supabase.from('events').insert(e)
 *   }}
 * />
 * ```
 *
 * Para cargar modelos Draco en hijos de este canvas:
 * ```tsx
 * import { useGLTF } from '@react-three/drei'
 * useGLTF.setDecoderPath('/draco/')   // apunta al /public/draco/ local
 * const { scene } = useGLTF('/models/mi-modelo.glb')
 * ```
 */
export function InteractiveScene({ onGameEvent, backgroundColor }: InteractiveSceneProps) {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      gl={{
        antialias: false,           // innecesario con dpr≥1.5; ahorra GPU en mobile
        powerPreference: 'high-performance',
        alpha: backgroundColor === undefined,
        stencil: false,             // no usamos stencil buffer — reduce VRAM
        depth: true,
      }}
      camera={{ position: [0, 4, 9], fov: 50, near: 0.1, far: 60 }}
      performance={{ min: 0.5 }}   // baja dpr automáticamente si FPS cae por debajo del umbral
      style={{ background: backgroundColor ?? 'transparent' }}
    >
      <Suspense fallback={<SceneLoader />}>
        <SceneContent onGameEvent={onGameEvent} />
      </Suspense>
    </Canvas>
  )
}
