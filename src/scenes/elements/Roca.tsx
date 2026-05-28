import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

interface Props {
  onCollect: () => void
  onMirageClick: () => void
  mirageAlreadyClicked: boolean
}

export function Roca({ onCollect, onMirageClick, mirageAlreadyClicked }: Props) {
  const [collected, setCollected] = useState(false)
  const [mirageGone, setMirageGone] = useState(mirageAlreadyClicked)
  const [showKey, setShowKey] = useState(false)
  const mirageRef = useRef<THREE.Group>(null)
  const glowRoca = useRef<THREE.PointLight>(null)

  useFrame((_, dt) => {
    if (glowRoca.current) {
      glowRoca.current.intensity = 1.2 + Math.sin(Date.now() * 0.0028) * 0.7
    }
    if (mirageRef.current && mirageGone) {
      // Dissolve the mirage
      mirageRef.current.scale.lerp(new THREE.Vector3(0.01, 0.01, 0.01), dt * 2.5)
    }
  })

  const handleMirageClick = () => {
    if (mirageGone) return
    setMirageGone(true)
    onMirageClick()
  }

  const handleRocaClick = () => {
    if (collected) return
    setCollected(true)
    setShowKey(true)
    setTimeout(onCollect, 900)
  }

  return (
    <>
      {/* === ROCA (left) === */}
      <group position={[-2.6, 0, -5]}>
        <pointLight ref={glowRoca} position={[0, 1.5, 0]} color="#FCD34D" distance={6} />
        {/* Rock body */}
        <mesh onClick={handleRocaClick} castShadow position={[0, 0.7, 0]}>
          <dodecahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial color={collected ? '#BDB0A4' : '#8A7568'} roughness={0.92} />
        </mesh>
        {/* Crack lines after collect */}
        {collected && (
          <mesh position={[0, 0.7, 0]}>
            <dodecahedronGeometry args={[0.88, 0]} />
            <meshStandardMaterial color="#FCD34D" wireframe transparent opacity={0.3} />
          </mesh>
        )}
        {!collected && (
          <mesh position={[0, 0.7, 0]}>
            <sphereGeometry args={[1.05, 10, 10]} />
            <meshStandardMaterial
              color="#FCD34D"
              transparent
              opacity={0.09}
              emissive="#FCD34D"
              emissiveIntensity={0.4}
              wireframe
            />
          </mesh>
        )}

        {/* Key */}
        {showKey && (
          <Float speed={3} floatIntensity={0.4}>
            <group position={[0, 2.0, 0]}>
              <mesh>
                <torusGeometry args={[0.17, 0.055, 8, 20]} />
                <meshStandardMaterial color="#FCD34D" emissive="#FCD34D" emissiveIntensity={1.2} metalness={0.9} roughness={0.05} />
              </mesh>
              <pointLight color="#FCD34D" intensity={1.8} distance={2} />
            </group>
          </Float>
        )}
      </group>

      {/* === ESPEJISMO (right) === */}
      {!mirageGone && (
        <group ref={mirageRef} position={[2.8, 0, -6]}>
          {/* Shimmering water sphere */}
          <mesh onClick={handleMirageClick} position={[0, 1.0, 0]}>
            <sphereGeometry args={[1.0, 14, 14]} />
            <meshStandardMaterial
              color="#7DD3FC"
              emissive="#38BDF8"
              emissiveIntensity={0.65}
              transparent
              opacity={0.55}
            />
          </mesh>
          {/* Ripple rings */}
          {[1.2, 1.55, 1.9].map((r, i) => (
            <mesh key={i} position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <torusGeometry args={[r, 0.025, 4, 28]} />
              <meshStandardMaterial
                color="#BAE6FD"
                emissive="#38BDF8"
                emissiveIntensity={0.5}
                transparent
                opacity={0.3 - i * 0.08}
              />
            </mesh>
          ))}
          <pointLight position={[0, 1, 0]} color="#7DD3FC" intensity={1.0} distance={5} />
        </group>
      )}
    </>
  )
}
