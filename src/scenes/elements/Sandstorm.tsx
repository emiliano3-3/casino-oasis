import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const COUNT = 600

export function Sandstorm() {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const { pos, vel } = useMemo(() => {
    const p = new Float32Array(COUNT * 3)
    const v = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      p[i * 3 + 0] = (Math.random() - 0.5) * 22
      p[i * 3 + 1] = Math.random() * 7
      p[i * 3 + 2] = (Math.random() - 0.5) * 22
      v[i * 3 + 0] = -(Math.random() * 0.04 + 0.012)
      v[i * 3 + 1] = (Math.random() - 0.5) * 0.006
      v[i * 3 + 2] = (Math.random() - 0.4) * 0.025
    }
    return { pos: p, vel: v }
  }, [])

  useFrame(() => {
    if (!meshRef.current) return
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3 + 0] += vel[i * 3 + 0]
      pos[i * 3 + 1] += vel[i * 3 + 1]
      pos[i * 3 + 2] += vel[i * 3 + 2]

      if (pos[i * 3 + 0] < -11) pos[i * 3 + 0] = 11
      if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 7
      if (pos[i * 3 + 1] > 7) pos[i * 3 + 1] = 0

      dummy.position.set(pos[i * 3 + 0], pos[i * 3 + 1], pos[i * 3 + 2])
      dummy.rotation.z += 0.03
      dummy.scale.setScalar(0.5 + Math.random() * 0.5)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]}>
      <planeGeometry args={[0.07, 0.07]} />
      <meshStandardMaterial
        color="#C4A870"
        transparent
        opacity={0.55}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </instancedMesh>
  )
}
