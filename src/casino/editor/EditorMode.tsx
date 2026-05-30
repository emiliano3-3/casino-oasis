import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCasinoStore } from '../../store/useCasinoStore'

// Walk up the THREE hierarchy to find the first ancestor with a meaningful name
function findLabel(obj: THREE.Object3D): string {
  let current: THREE.Object3D | null = obj
  while (current) {
    if (current.name && current.name !== '') return current.name
    current = current.parent
  }
  return `${obj.type}`
}

// ─── EditorMode — lives inside the R3F Canvas ────────────────────────────────
// Raycasts on every frame (only when editorMode is on) and writes hover info
// to the store via getState() to avoid causing component re-renders per frame.

export function EditorMode() {
  const lastKeyRef = useRef('')

  useFrame(({ raycaster, camera, pointer, scene }) => {
    const { editorMode, setEditorHoverInfo } = useCasinoStore.getState()

    if (!editorMode) {
      if (lastKeyRef.current !== '') {
        lastKeyRef.current = ''
        setEditorHoverInfo(null)
      }
      return
    }

    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObjects(scene.children, true)

    if (!hits.length) {
      if (lastKeyRef.current !== '') {
        lastKeyRef.current = ''
        setEditorHoverInfo(null)
      }
      return
    }

    const hit = hits[0]
    const label = findLabel(hit.object)
    const pos = hit.point

    // Throttle updates — only write to store when label or rounded position changes
    const key = `${label}|${Math.round(pos.x)},${Math.round(pos.y)},${Math.round(pos.z)}`
    if (key === lastKeyRef.current) return
    lastKeyRef.current = key

    setEditorHoverInfo({
      label,
      position: [
        Math.round(pos.x * 10) / 10,
        Math.round(pos.y * 10) / 10,
        Math.round(pos.z * 10) / 10,
      ],
    })
  })

  return null
}
