import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

interface Props {
  onCollect: () => void
}

export function Palmera({ onCollect }: Props) {
  const [collected, setCollected] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const glowRef = useRef<THREE.PointLight>(null)

  useFrame(() => {
    if (glowRef.current) {
      glowRef.current.intensity = 1.5 + Math.sin(Date.now() * 0.0022) * 0.9
    }
  })

  const handleClick = () => {
    if (collected) return
    setCollected(true)
    setShowKey(true)
    setTimeout(onCollect, 1400)
  }

  return (
    <group position={[0, 0, -5]}>
      <pointLight ref={glowRef} position={[0, 2.5, 0]} color="#FCD34D" distance={7} />

      {/* Trunk placeholder */}
      <mesh onClick={handleClick} castShadow position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.14, 0.24, 2.4, 8]} />
        <meshStandardMaterial color={collected ? '#7C5C3A' : '#9A6B40'} roughness={0.85} />
      </mesh>

      {/* Fronds — 3 crossed planes */}
      {[0, 60, 120].map((deg, i) => (
        <mesh
          key={i}
          position={[0, 2.5, 0]}
          rotation={[0.35, (deg * Math.PI) / 180, 0]}
          onClick={handleClick}
        >
          <boxGeometry args={[1.9, 0.04, 0.55]} />
          <meshStandardMaterial
            color={collected ? '#3D6B4D' : '#508A5E'}
            roughness={0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Glow halo while active */}
      {!collected && (
        <mesh position={[0, 2.5, 0]} onClick={handleClick}>
          <sphereGeometry args={[0.9, 12, 12]} />
          <meshStandardMaterial
            color="#FCD34D"
            transparent
            opacity={0.1}
            emissive="#FCD34D"
            emissiveIntensity={0.5}
          />
        </mesh>
      )}

      {/* Key that emerges after click */}
      {showKey && (
        <Float speed={2.5} rotationIntensity={0.6} floatIntensity={0.4}>
          <group position={[0, 3.0, 0]}>
            {/* Key ring */}
            <mesh>
              <torusGeometry args={[0.18, 0.055, 8, 20]} />
              <meshStandardMaterial
                color="#FCD34D"
                emissive="#FCD34D"
                emissiveIntensity={1.2}
                metalness={0.9}
                roughness={0.05}
              />
            </mesh>
            {/* Key shaft */}
            <mesh position={[0.22, -0.22, 0]} rotation={[0, 0, -Math.PI / 4]}>
              <boxGeometry args={[0.32, 0.07, 0.07]} />
              <meshStandardMaterial color="#FCD34D" emissive="#FCD34D" emissiveIntensity={1.2} metalness={0.9} roughness={0.05} />
            </mesh>
            {/* Key teeth */}
            {[0, 0.1].map((offset, i) => (
              <mesh key={i} position={[0.3 + offset, -0.27 - i * 0.04, 0]}>
                <boxGeometry args={[0.05, 0.08, 0.06]} />
                <meshStandardMaterial color="#FCD34D" emissive="#FCD34D" emissiveIntensity={1.2} metalness={0.9} roughness={0.05} />
              </mesh>
            ))}
            {/* Key light */}
            <pointLight color="#FCD34D" intensity={2} distance={2} />
          </group>
        </Float>
      )}
    </group>
  )
}
