import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Physics } from '@react-three/cannon'
import { Preload } from '@react-three/drei'

import { CasinoCamera }    from './CasinoCamera'
import { CasinoFloor }     from '../environment/CasinoFloor'
import { CasinoLighting }  from '../environment/CasinoLighting'
import { ExteriorScene }   from '../environment/ExteriorScene'
import { SlotsZone }       from '../zones/SlotsZone'
import { RouletteZone }    from '../zones/RouletteZone'
import { PokerZone }       from '../zones/PokerZone'
import { BlackjackZone }   from '../zones/BlackjackZone'
import { ExchangeZone }    from '../zones/ExchangeZone'
import { LockedZone }      from '../zones/LockedZone'
import { OfficeZone }      from '../zones/OfficeZone'
import { BarZone }         from '../zones/BarZone'
import { BathroomZone }    from '../zones/BathroomZone'
import { NPCMesh }         from '../tycoon/NPCMesh'
import { CustomerNPC }     from '../tycoon/CustomerNPC'
import { PlayerCharacter } from '../player/PlayerCharacter'
import { useCasinoStore }  from '../../store/useCasinoStore'

const CUSTOMER_IDS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]

// ─── Floor trash — scattered clickable items (item 1) ─────────────────────────

interface TrashItem { pos: [number, number, number]; type: 'cup' | 'paper' | 'food'; reward: number; delay: number }

const TRASH_ITEMS: TrashItem[] = [
  { pos: [-6.2, 0.04, -2.1], type: 'cup',   reward: 10, delay: 6  },
  { pos: [-8.1, 0.04,  0.8], type: 'paper',  reward: 5,  delay: 14 },
  { pos: [ 6.3, 0.04,  2.2], type: 'food',   reward: 12, delay: 9  },
  { pos: [ 4.8, 0.04, -6.2], type: 'cup',    reward: 10, delay: 22 },
  { pos: [ 7.1, 0.04, -3.4], type: 'paper',  reward: 5,  delay: 17 },
  { pos: [ 1.8, 0.04,  5.4], type: 'food',   reward: 12, delay: 28 },
  { pos: [ 3.8, 0.04,  7.0], type: 'cup',    reward: 10, delay: 11 },
  { pos: [-0.3, 0.04, -2.0], type: 'paper',  reward: 5,  delay: 32 },
]

function TrashItemMesh({ item, visible, onCollect }: { item: TrashItem; visible: boolean; onCollect: () => void }) {
  if (!visible) return null
  return (
    <group
      position={item.pos}
      onClick={(e) => { e.stopPropagation(); onCollect() }}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      {item.type === 'cup' && (
        <>
          <mesh rotation={[Math.PI / 2, 0, Math.random() * 0.8]}>
            <cylinderGeometry args={[0.048, 0.035, 0.13, 6]} />
            <meshStandardMaterial color="#E74C3C" roughness={0.7} />
          </mesh>
          <mesh position={[0.04, 0.005, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.1, 7]} />
            <meshStandardMaterial color="#8B0000" roughness={1} transparent opacity={0.5} />
          </mesh>
        </>
      )}
      {item.type === 'paper' && (
        <mesh rotation={[0, Math.random() * Math.PI, 0.1]}>
          <boxGeometry args={[0.22, 0.005, 0.16]} />
          <meshStandardMaterial color="#EDE8D8" roughness={0.9} />
        </mesh>
      )}
      {item.type === 'food' && (
        <>
          <mesh rotation={[0.3, Math.random() * Math.PI, 0]}>
            <boxGeometry args={[0.14, 0.04, 0.1]} />
            <meshStandardMaterial color="#F39C12" roughness={0.8} />
          </mesh>
          <mesh position={[0.06, 0.002, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.07, 6]} />
            <meshStandardMaterial color="#8B4513" roughness={1} transparent opacity={0.6} />
          </mesh>
        </>
      )}
      {/* Gold indicator */}
      <mesh position={[0, 0.22, 0]}>
        <sphereGeometry args={[0.05, 5, 5]} />
        <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={1.2} roughness={0} />
      </mesh>
    </group>
  )
}

function FloorTrash() {
  const addCash = useCasinoStore((s) => s.addCash)
  const [visible, setVisible] = useState<boolean[]>(TRASH_ITEMS.map(() => false))
  const timers = useRef<number[]>(TRASH_ITEMS.map((item) => item.delay))

  useFrame((_, delta) => {
    timers.current = timers.current.map((t, i) => {
      const next = t - delta
      if (next <= 0 && !visible[i]) {
        setVisible((prev) => { const c = [...prev]; c[i] = true; return c })
        return 18 + Math.random() * 16
      }
      return next
    })
  })

  const collect = (i: number) => {
    setVisible((prev) => { const c = [...prev]; c[i] = false; return c })
    addCash(TRASH_ITEMS[i].reward)
  }

  return (
    <>
      {TRASH_ITEMS.map((item, i) => (
        <TrashItemMesh key={i} item={item} visible={visible[i]} onCollect={() => collect(i)} />
      ))}
    </>
  )
}

// ─── Casino lounge seating (item 7 — chairs face table) ──────────────────────

function LoungeArea() {
  return (
    <group>
      {/* Low lounge table */}
      <mesh position={[2.5, 0.38, 6]} castShadow>
        <boxGeometry args={[1.2, 0.07, 0.8]} />
        <meshStandardMaterial color="#3B2208" roughness={0.5} />
      </mesh>
      <mesh position={[2.5, 0.18, 6]}>
        <boxGeometry args={[0.08, 0.36, 0.08]} />
        <meshStandardMaterial color="#555" roughness={0.3} metalness={0.6} />
      </mesh>

      {/* Chairs — corrected to face toward table center [2.5, _, 6] (item 2) */}
      {([
        [1.6,  6.0,  Math.PI / 2],   // left chair → faces +x toward table
        [3.4,  6.0, -Math.PI / 2],   // right chair → faces -x toward table
        [2.5,  5.2,  0],             // front/north chair → faces +z (south toward table)
        [2.5,  6.8,  Math.PI],       // back/south chair → faces -z (north toward table)
      ] as const).map(([x, z, ry], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
          <mesh position={[0, 0.44, 0]}>
            <boxGeometry args={[0.58, 0.12, 0.55]} />
            <meshStandardMaterial color="#8B1A1A" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.72, -0.24]}>
            <boxGeometry args={[0.56, 0.52, 0.1]} />
            <meshStandardMaterial color="#8B1A1A" roughness={0.7} />
          </mesh>
          {([-0.22, 0.22] as const).map((lx, j) => (
            <>
              <mesh key={`fl-${j}`} position={[lx, 0.22, 0.2]}>
                <boxGeometry args={[0.07, 0.44, 0.07]} />
                <meshStandardMaterial color="#B8860B" roughness={0.2} metalness={0.8} />
              </mesh>
              <mesh key={`rl-${j}`} position={[lx, 0.22, -0.2]}>
                <boxGeometry args={[0.07, 0.44, 0.07]} />
                <meshStandardMaterial color="#B8860B" roughness={0.2} metalness={0.8} />
              </mesh>
            </>
          ))}
        </group>
      ))}

      {/* Second seating area */}
      <mesh position={[-2.5, 0.38, 3]} castShadow>
        <boxGeometry args={[1.0, 0.07, 0.7]} />
        <meshStandardMaterial color="#3B2208" roughness={0.5} />
      </mesh>
      <mesh position={[-2.5, 0.18, 3]}>
        <boxGeometry args={[0.08, 0.36, 0.08]} />
        <meshStandardMaterial color="#555" roughness={0.3} metalness={0.6} />
      </mesh>
      {([-1.8, -3.2] as const).map((x, i) => (
        <group key={i} position={[x, 0, 3]}>
          <mesh position={[0, 0.44, 0]}>
            <boxGeometry args={[0.45, 0.1, 0.44]} />
            <meshStandardMaterial color="#8B1A1A" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[0.06, 0.44, 0.06]} />
            <meshStandardMaterial color="#B8860B" roughness={0.2} metalness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ─── CasinoScene ─────────────────────────────────────────────────────────────

export function CasinoScene() {
  const staff = useCasinoStore((s) => s.staff)

  return (
    <>
      <fog attach="fog" args={['#050810', 38, 68]} />
      <color attach="background" args={['#060812']} />

      <CasinoCamera />
      <CasinoLighting />

      <Physics gravity={[0, -9.81, 0]} broadphase="SAP" allowSleep>
        <group name="Suelo y Paredes · CasinoFloor.tsx">
          <CasinoFloor />
        </group>

        <group name="Zona Tragamonedas · SlotsZone.tsx">
          <SlotsZone />
        </group>
        <group name="Mesa Ruleta · RouletteZone.tsx">
          <RouletteZone />
        </group>
        <group name="Mesa Poker · PokerZone.tsx">
          <PokerZone />
        </group>
        <group name="Mesa Blackjack · BlackjackZone.tsx">
          <BlackjackZone />
        </group>

        <group name="Cajero / Canje · ExchangeZone.tsx">
          <ExchangeZone />
        </group>

        <group name="Zona Bar · BarZone.tsx">
          <BarZone />
        </group>

        <group name="Zona Oficina · OfficeZone.tsx">
          <OfficeZone />
        </group>

        <group name="Zona Baños · BathroomZone.tsx">
          <BathroomZone />
        </group>

        <group name="Lounge / Sala de Espera · CasinoScene.tsx">
          <LoungeArea />
        </group>

        <group name="Basura del Piso · CasinoScene.tsx">
          <FloorTrash />
        </group>

        <group name="Zona VIP Bloqueada · LockedZone.tsx">
          <LockedZone position={[10, 0, -5]} label="VIP" />
        </group>
      </Physics>

      <group name="Exterior / Calle y Vereda · ExteriorScene.tsx">
        <ExteriorScene />
      </group>

      <group name="Jugador · PlayerCharacter.tsx">
        <PlayerCharacter />
      </group>

      {staff.map((npc) => (
        <group key={npc.id} name={`NPC Staff (${npc.role}) · NPCMesh.tsx`}>
          <NPCMesh npc={npc} />
        </group>
      ))}

      {CUSTOMER_IDS.map((id) => (
        <group key={id} name={`NPC Cliente #${id} · CustomerNPC.tsx`}>
          <CustomerNPC id={id} startDelay={id * 2.5} />
        </group>
      ))}

      <Preload all />
    </>
  )
}
