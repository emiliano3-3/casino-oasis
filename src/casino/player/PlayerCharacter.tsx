import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { PLAYER_POS } from './playerState'
import { useCasinoStore } from '../../store/useCasinoStore'

export { PLAYER_POS }

const SPEED  = 3.5
// Extended bounds so player can walk onto sidewalk (maxZ 18) and exterior
const BOUNDS = { minX: -11, maxX: 11, minZ: -12, maxZ: 18 }

const keys = new Set<string>()

export function usePlayerInput() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => keys.add(e.key.toLowerCase())
    const up   = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase())
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])
}

export const dpad = { dx: 0, dz: 0 }

export function PlayerCharacter() {
  const groupRef    = useRef<THREE.Group>(null)
  const leftLegRef  = useRef<THREE.Group>(null)
  const rightLegRef = useRef<THREE.Group>(null)
  const diamondRef  = useRef<THREE.Mesh>(null)
  const facing      = useRef(0)
  const isMoving    = useRef(false)

  const playerFoodEmoji = useCasinoStore((s) => s.playerFoodEmoji)

  usePlayerInput()

  useFrame(({ clock }, delta) => {
    if (diamondRef.current) {
      diamondRef.current.rotation.y = clock.elapsedTime * 1.8
    }
    let dx = 0
    let dz = 0

    if (keys.has('w') || keys.has('arrowup'))    dz -= 1
    if (keys.has('s') || keys.has('arrowdown'))  dz += 1
    if (keys.has('a') || keys.has('arrowleft'))  dx -= 1
    if (keys.has('d') || keys.has('arrowright')) dx += 1

    dx += dpad.dx
    dz += dpad.dz

    const len = Math.sqrt(dx * dx + dz * dz)
    if (len > 0) {
      dx /= len; dz /= len
      facing.current = Math.atan2(dx, dz)
      isMoving.current = true

      PLAYER_POS.x = Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, PLAYER_POS.x + dx * SPEED * delta))
      PLAYER_POS.z = Math.max(BOUNDS.minZ, Math.min(BOUNDS.maxZ, PLAYER_POS.z + dz * SPEED * delta))
    } else {
      isMoving.current = false
    }

    if (groupRef.current) {
      groupRef.current.position.set(PLAYER_POS.x, 0, PLAYER_POS.z)
      groupRef.current.rotation.y = facing.current
      if (isMoving.current) {
        groupRef.current.position.y = Math.abs(Math.sin(clock.elapsedTime * 8)) * 0.06
      } else {
        groupRef.current.position.y = 0
      }
    }

    // Alternating leg animation (item 8)
    const t = clock.elapsedTime * 8
    if (isMoving.current) {
      if (leftLegRef.current)  leftLegRef.current.rotation.x  =  Math.sin(t) * 0.42
      if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.sin(t) * 0.42
    } else {
      if (leftLegRef.current)  leftLegRef.current.rotation.x  *= 0.8
      if (rightLegRef.current) rightLegRef.current.rotation.x *= 0.8
    }
  })

  return (
    <group ref={groupRef} position={[0, 0, 8]}>
      {/* Body */}
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[0.32, 0.6, 0.22]} />
        <meshStandardMaterial color="#1A3A7A" roughness={0.6} metalness={0.1} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.08, 0]} castShadow>
        <boxGeometry args={[0.26, 0.26, 0.24]} />
        <meshStandardMaterial color="#F5CBA7" roughness={0.8} />
      </mesh>

      {/* Hair */}
      <mesh position={[0, 1.23, -0.04]}>
        <boxGeometry args={[0.27, 0.1, 0.22]} />
        <meshStandardMaterial color="#3D1C02" roughness={0.9} />
      </mesh>

      {/* Sims plumbob diamond */}
      <mesh ref={diamondRef} position={[0, 1.72, 0]} scale={[0.16, 0.36, 0.16]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#00DD44" emissive="#00AA22" emissiveIntensity={0.9}
          roughness={0} metalness={0.2} transparent opacity={0.88}
        />
      </mesh>

      {/* Arms */}
      <mesh position={[-0.22, 0.65, 0]} rotation={[0, 0, 0.3]} castShadow>
        <boxGeometry args={[0.1, 0.44, 0.18]} />
        <meshStandardMaterial color="#1A3A7A" roughness={0.6} />
      </mesh>
      <mesh position={[0.22, 0.65, 0]} rotation={[0, 0, -0.3]} castShadow>
        <boxGeometry args={[0.1, 0.44, 0.18]} />
        <meshStandardMaterial color="#1A3A7A" roughness={0.6} />
      </mesh>

      {/* Alternating legs — each in its own group pivoting at hip (item 8) */}
      <group ref={leftLegRef} position={[-0.08, 0.32, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <boxGeometry args={[0.12, 0.34, 0.18]} />
          <meshStandardMaterial color="#222" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.32, 0.04]}>
          <boxGeometry args={[0.14, 0.08, 0.26]} />
          <meshStandardMaterial color="#111" roughness={0.6} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.08, 0.32, 0]}>
        <mesh position={[0, -0.14, 0]} castShadow>
          <boxGeometry args={[0.12, 0.34, 0.18]} />
          <meshStandardMaterial color="#222" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.32, 0.04]}>
          <boxGeometry args={[0.14, 0.08, 0.26]} />
          <meshStandardMaterial color="#111" roughness={0.6} />
        </mesh>
      </group>

      {/* Food emoji when player buys from bar (item 9) */}
      {playerFoodEmoji && (
        <Html position={[0, 2.0, 0]} center distanceFactor={6} zIndexRange={[15, 0]}>
          <div style={{
            fontSize: '26px',
            userSelect: 'none',
            pointerEvents: 'none',
            animation: 'npcEmoji 3s ease-out forwards',
          }}>
            {playerFoodEmoji}
          </div>
        </Html>
      )}
    </group>
  )
}
