import { useRef, useEffect } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCasinoStore } from '../store/useCasinoStore'
import { PLAYER_POS } from '../casino/player/playerState'

// Isometric offset from player (SE diagonal, ~40° elevation)
const ISO_OFFSET = new THREE.Vector3(10, 9, 10)
// Game zoom-in: offset from game station (closer view)
const GAME_OFFSET = new THREE.Vector3(5, 4.5, 5)
const LERP_SPEED  = 0.06

export function useCameraZoom() {
  const { camera, gl } = useThree()
  const cameraTarget = useCasinoStore((s) => s.cameraTarget)
  const cameraZoom   = useCasinoStore((s) => s.cameraZoom)
  const setCameraZoom = useCasinoStore((s) => s.setCameraZoom)

  const targetPos     = useRef(new THREE.Vector3())
  const targetLookAt  = useRef(new THREE.Vector3())
  const currentLookAt = useRef(new THREE.Vector3(0, 1, 0))

  // Mouse wheel zoom — read store directly to avoid stale closure
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const current = useCasinoStore.getState().cameraZoom
      const delta = e.deltaY > 0 ? 0.08 : -0.08
      setCameraZoom(current + delta)
    }
    gl.domElement.addEventListener('wheel', onWheel, { passive: false })
    return () => gl.domElement.removeEventListener('wheel', onWheel)
  }, [gl.domElement, setCameraZoom])

  // Pinch-to-zoom (touch)
  useEffect(() => {
    let lastDist = 0
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX
        const dy = e.touches[0].clientY - e.touches[1].clientY
        lastDist = Math.sqrt(dx * dx + dy * dy)
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX
        const dy = e.touches[0].clientY - e.touches[1].clientY
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (lastDist > 0) {
          const delta = (lastDist - dist) * 0.002
          const current = useCasinoStore.getState().cameraZoom
          setCameraZoom(current + delta)
        }
        lastDist = dist
      }
    }
    gl.domElement.addEventListener('touchstart', onTouchStart)
    gl.domElement.addEventListener('touchmove', onTouchMove)
    return () => {
      gl.domElement.removeEventListener('touchstart', onTouchStart)
      gl.domElement.removeEventListener('touchmove', onTouchMove)
    }
  }, [gl.domElement, setCameraZoom])

  useFrame(() => {
    if (cameraTarget) {
      // Zoomed in on a game station
      const tgt = new THREE.Vector3(...cameraTarget)
      targetPos.current.copy(tgt).add(GAME_OFFSET)
      targetLookAt.current.copy(tgt).add(new THREE.Vector3(0, 0.5, 0))
    } else {
      // Follow player with zoom
      const offset = ISO_OFFSET.clone().multiplyScalar(cameraZoom)
      targetPos.current.copy(PLAYER_POS).add(offset)
      targetLookAt.current.copy(PLAYER_POS).add(new THREE.Vector3(0, 1, 0))
    }

    camera.position.lerp(targetPos.current, LERP_SPEED)
    currentLookAt.current.lerp(targetLookAt.current, LERP_SPEED)
    camera.lookAt(currentLookAt.current)
  })
}
