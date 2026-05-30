import { useCasinoStore } from '../../store/useCasinoStore'

// Lighting upgrades based on decor level — tuned for isometric SE camera
const AMBIENT_INTENSITY = [1.1, 1.3, 1.5, 1.8] as const
const POINT_INTENSITY   = [1.8, 2.2, 2.8, 3.5] as const

export function CasinoLighting() {
  const decorLevel = useCasinoStore((s) => s.decorLevel)

  return (
    <>
      {/* Warm ambient fill — Vintage Vegas incandescent */}
      <ambientLight color="#FFD580" intensity={AMBIENT_INTENSITY[decorLevel]} />

      {/* Main overhead directional — from SE-above matching ISO camera, avoids wall self-shadows */}
      <directionalLight
        position={[10, 22, 12]}
        intensity={2.2}
        color="#FFF5DC"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-near={0.5}
        shadow-camera-far={60}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-bias={-0.0005}
      />

      {/* Secondary fill from NW — softens dark interior corners */}
      <directionalLight
        position={[-8, 10, -8]}
        intensity={0.8}
        color="#C0D8FF"
      />

      {/* Gold accent fill — casino glamour, center and forward-visible zones */}
      <pointLight position={[0, 2.5, 0]}  color="#FFB347" intensity={POINT_INTENSITY[decorLevel]} distance={22} />
      <pointLight position={[-3, 2, -4]}  color="#FF9500" intensity={1.2} distance={12} />
      <pointLight position={[ 3, 2, -2]}  color="#FF9500" intensity={1.2} distance={12} />

      {/* Slots zone warm glow */}
      <pointLight position={[-3, 3, -5]} color="#FF6A00" intensity={0.6} distance={8} />

      {/* Tables zone cool accent */}
      <pointLight position={[4, 3, 0]} color="#00C9B1" intensity={0.4} distance={10} />

      {/* Decor level 2+: candelabros adicionales */}
      {decorLevel >= 2 && (
        <>
          <pointLight position={[-6, 4, 2]}  color="#FFD700" intensity={1.0} distance={6} />
          <pointLight position={[6, 4, -2]}  color="#FFD700" intensity={1.0} distance={6} />
        </>
      )}

      {/* Decor level 3: neón rojo en las paredes */}
      {decorLevel >= 3 && (
        <>
          <pointLight position={[-8, 2, -8]} color="#FF2244" intensity={1.5} distance={8} />
          <pointLight position={[8, 2, 8]}   color="#FF2244" intensity={1.5} distance={8} />
        </>
      )}
    </>
  )
}
