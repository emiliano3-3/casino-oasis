import { useEffect } from 'react'
import { dpad } from '../player/PlayerCharacter'

interface DButton { icon: string; dx: number; dz: number }

const BUTTONS: DButton[] = [
  { icon: '▲', dx:  0, dz: -1 },
  { icon: '◀', dx: -1, dz:  0 },
  { icon: '▼', dx:  0, dz:  1 },
  { icon: '▶', dx:  1, dz:  0 },
]

function DPadButton({ btn }: { btn: DButton }) {
  const activate   = () => { dpad.dx = btn.dx; dpad.dz = btn.dz }
  const deactivate = () => { dpad.dx = 0; dpad.dz = 0 }

  return (
    <button
      onTouchStart={(e) => { e.preventDefault(); activate() }}
      onTouchEnd={(e) => { e.preventDefault(); deactivate() }}
      onMouseDown={activate}
      onMouseUp={deactivate}
      onMouseLeave={deactivate}
      className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold select-none active:scale-90"
      style={{
        background: 'rgba(10,5,2,0.75)',
        border: '1px solid rgba(184,134,11,0.5)',
        color: '#FFD700',
        backdropFilter: 'blur(6px)',
        WebkitUserSelect: 'none',
        touchAction: 'none',
      }}
    >
      {btn.icon}
    </button>
  )
}

export function MobileDPad() {
  // Only render on touch devices
  const isTouchDevice = typeof window !== 'undefined' && 'ontouchstart' in window

  // Reset dpad on unmount
  useEffect(() => () => { dpad.dx = 0; dpad.dz = 0 }, [])

  if (!isTouchDevice) return null

  return (
    <div
      className="fixed bottom-6 right-5 z-40"
      style={{ userSelect: 'none' }}
    >
      <div className="grid grid-cols-3 gap-1" style={{ width: 148 }}>
        <div />
        <DPadButton btn={BUTTONS[0]} />
        <div />
        <DPadButton btn={BUTTONS[1]} />
        <div className="w-12 h-12" />
        <DPadButton btn={BUTTONS[3]} />
        <div />
        <DPadButton btn={BUTTONS[2]} />
        <div />
      </div>
    </div>
  )
}
