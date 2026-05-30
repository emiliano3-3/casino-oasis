import * as THREE from 'three'

// Module-level mutable vector — updated every frame by PlayerCharacter,
// read every frame by useCameraZoom. No React state = no re-renders.
export const PLAYER_POS = new THREE.Vector3(0, 0, 8)
