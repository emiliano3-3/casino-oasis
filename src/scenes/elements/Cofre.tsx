import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

interface Props {
  onCollect: () => void
}

export function Cofre({ onCollect }: Props) {
  const [opened, setOpened] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const lidRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.PointLight>(null)

  useFrame((_, dt) => {
    if (glowRef.current && !opened) {
      glowRef.current.intensity = 1.0 + Math.sin(Date.now() * 0.003) * 0.6
    }
    if (lidRef.current && opened) {
      lidRef.current.rotation.x = THREE.MathUtils.lerp(
        lidRef.current.rotation.x,
        -Math.PI * 0.62,
        dt * 3.5
      )
    }
  })

  const handleClick = () => {
    if (opened) return
    setOpened(true)
    setShowKey(true)
    setTimeout(onCollect, 1100)
  }

  return (
    <group position={[0, 0, -3]}>
      {/* Base body */}
      <mesh onClick={handleClick} castShadow position={[0, 0.32, 0]}>
        <boxGeometry args={[1.2, 0.65, 0.82]} />
        <meshStandardMaterial color="#7C4A1A" roughness={0.75} metalness={0.1} />
      </mesh>
      {/* Metal trim */}
      <mesh position={[0, 0.32, 0]}>
        <boxGeometry args={[1.24, 0.67, 0.84]} />
        <meshStandardMaterial color="#D97706" wireframe transparent opacity={0.5} />
      </mesh>
      {/* Lock */}
      <mesh position={[0, 0.38, 0.43]} onClick={handleClick}>
        <boxGeometry args={[0.18, 0.18, 0.04]} />
        <meshStandardMaterial color="#FCD34D" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Lid — pivots from back edge */}
      <mesh
        ref={lidRef}
        onClick={handleClick}
        castShadow
        position={[0, 0.65, -0.41]}
      >
        <boxGeometry args={[1.2, 0.28, 0.82]} />
        <meshStandardMaterial color="#8B5E38" roughness={0.7} />
      </mesh>

      {/* Glow light before open */}
      {!opened && (
        <pointLight ref={glowRef} position={[0, 0.8, 0]} color="#FCD34D" distance={5} />
      )}

      {/* Key emerges on open */}
      {showKey && (
        <Float speed={3} floatIntensity={0.5}>
          <group position={[0, 1.8, 0]}>
            <mesh>
              <torusGeometry args={[0.17, 0.055, 8, 20]} />
              <meshStandardMaterial
                color="#FCD34D"
                emissive="#FCD34D"
                emissiveIntensity={1.4}
                metalness={0.9}
                roughness={0.04}
              />
            </mesh>
            <mesh position={[0.22, -0.22, 0]} rotation={[0, 0, -Math.PI / 4]}>
              <boxGeometry args={[0.3, 0.065, 0.065]} />
              <meshStandardMaterial color="#FCD34D" emissive="#FCD34D" emissiveIntensity={1.4} metalness={0.9} roughness={0.04} />
            </mesh>
            <pointLight color="#FCD34D" intensity={2.5} distance={3} />
          </group>
        </Float>
      )}
    </group>
  )
}
