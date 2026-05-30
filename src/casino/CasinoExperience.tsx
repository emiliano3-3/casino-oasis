import { useEffect, useState } from 'react'
import { CasinoCanvas }       from './scene/CasinoCanvas'
import { MoneyHUD }           from './hud/MoneyHUD'
import { OnboardingModal }    from './hud/OnboardingModal'
import { ExchangeModal }      from './hud/ExchangeModal'
import { LeaderboardModal }   from './hud/LeaderboardModal'
import { BuyCasinoModal }     from './hud/BuyCasinoModal'
import { MobileDPad }         from './hud/MobileDPad'
import { BarMenu }            from './hud/BarMenu'
import { EditorPanel }        from './hud/EditorPanel'
import { UpgradeShop }        from './tycoon/UpgradeShop'
import { SlotGame }           from './games/SlotGame'
import { RouletteGame }       from './games/RouletteGame'
import { PokerGame }          from './games/PokerGame'
import { BlackjackGame }      from './games/BlackjackGame'
import { useCasinoStore }     from '../store/useCasinoStore'
import { useCasinoEvents }    from '../hooks/useCasinoEvents'
import { motion }             from 'framer-motion'

// ── Player registration gate ─────────────────────────────────────────────────

function RegistrationGate({ onComplete }: { onComplete: () => void }) {
  const setPlayerIdentity = useCasinoStore((s) => s.setPlayerIdentity)
  const [name, setName]   = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setError('Ingresá tu nombre'); return }
    if (!/^\d{8,15}$/.test(phone.replace(/\D/g, ''))) {
      setError('Teléfono inválido (solo números, 8-15 dígitos)'); return
    }
    setPlayerIdentity(name.trim(), phone.replace(/\D/g, ''))
    onComplete()
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: '#0A0402' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
    >
      <motion.form
        onSubmit={handleSubmit}
        className="relative rounded-2xl p-6 w-full max-w-xs text-center"
        style={{
          background: 'linear-gradient(160deg,#1C0A04,#2C1208)',
          border: '2px solid rgba(184,134,11,0.7)',
          boxShadow: '0 0 60px rgba(184,134,11,0.2)',
          fontFamily: '"Courier New", monospace',
        }}
        initial={{ scale: 0.85, y: 20 }} animate={{ scale: 1, y: 0 }}
      >
        <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
          style={{ background: 'linear-gradient(90deg,#B8860B,#FFD700,#B8860B)' }} />

        <div className="text-4xl mb-3">🎰</div>
        <h1 className="text-base font-black uppercase tracking-widest mb-1" style={{ color: '#FFD700' }}>
          Casino OASIS
        </h1>
        <p className="text-[10px] opacity-50 mb-5 uppercase tracking-wider" style={{ color: '#FFF5DC' }}>
          Ingresá tus datos para entrar
        </p>

        <div className="flex flex-col gap-3 mb-4 text-left">
          <div>
            <label className="text-[10px] uppercase tracking-widest opacity-50 block mb-1" style={{ color: '#FFD700' }}>
              Nombre / Apodo
            </label>
            <input
              value={name} onChange={(e) => setName(e.target.value)}
              placeholder="El Suertudo" maxLength={30}
              className="w-full px-3 py-2 rounded-lg text-xs outline-none"
              style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(184,134,11,0.4)', color: '#FFF5DC', fontFamily: '"Courier New", monospace' }}
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest opacity-50 block mb-1" style={{ color: '#FFD700' }}>
              Teléfono (para tu premio)
            </label>
            <input
              value={phone} onChange={(e) => setPhone(e.target.value)}
              placeholder="11 1234 5678" inputMode="tel" maxLength={20}
              className="w-full px-3 py-2 rounded-lg text-xs outline-none"
              style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(184,134,11,0.4)', color: '#FFF5DC', fontFamily: '"Courier New", monospace' }}
            />
          </div>
        </div>

        {error && <p className="text-[10px] text-red-400 mb-3">{error}</p>}

        <motion.button
          type="submit"
          className="w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm"
          style={{ background: 'linear-gradient(135deg,#B8860B,#FFD700,#B8860B)', color: '#1C0A04', boxShadow: '0 4px 20px rgba(255,215,0,0.4)' }}
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
        >
          🎲 Entrar al Casino
        </motion.button>

        <p className="text-[8px] mt-4 opacity-20 uppercase tracking-wider" style={{ color: '#FFF5DC' }}>
          Tu teléfono solo se usa para premios y ranking
        </p>
      </motion.form>
    </motion.div>
  )
}

// ── Game modal resolver (rendered OUTSIDE Canvas) ─────────────────────────────

function ActiveGameModal() {
  const activeGame      = useCasinoStore((s) => s.activeGame)
  const activeMachineId = useCasinoStore((s) => s.activeMachineId)
  const slotMachines    = useCasinoStore((s) => s.slotMachines)
  const tables          = useCasinoStore((s) => s.tables)
  const setActiveGame   = useCasinoStore((s) => s.setActiveGame)
  const setActiveMachineId = useCasinoStore((s) => s.setActiveMachineId)
  const setCameraTarget = useCasinoStore((s) => s.setCameraTarget)

  const handleClose = () => {
    setActiveGame(null)
    setActiveMachineId(null)
    setCameraTarget(null)
  }

  if (activeGame === 'slots') {
    const machine = slotMachines.find((m) => m.id === activeMachineId) ?? slotMachines[0]
    if (!machine) return null
    return <SlotGame machine={machine} onClose={handleClose} />
  }

  if (activeGame === 'roulette') {
    const table = tables.find((t) => t.type === 'roulette')
    if (!table) return null
    return <RouletteGame table={table} onClose={handleClose} />
  }

  if (activeGame === 'poker') {
    const table = tables.find((t) => t.type === 'poker')
    if (!table) return null
    return <PokerGame table={table} onClose={handleClose} />
  }

  if (activeGame === 'blackjack') {
    const table = tables.find((t) => t.type === 'blackjack')
    if (!table) return null
    return <BlackjackGame table={table} onClose={handleClose} />
  }

  return null
}

// ── Main experience ───────────────────────────────────────────────────────────

export function CasinoExperience() {
  const playerName = useCasinoStore((s) => s.playerName)
  const [registered, setRegistered] = useState(!!playerName)
  const { syncSession } = useCasinoEvents()

  useEffect(() => {
    if (!registered) return
    const id = setInterval(syncSession, 60_000)
    return () => clearInterval(id)
  }, [registered, syncSession])

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden" style={{ background: '#0A0402' }}>
      {!registered ? (
        <RegistrationGate onComplete={() => setRegistered(true)} />
      ) : (
        <>
          {/* 3D Canvas — contains ONLY 3D meshes, no HTML divs */}
          <CasinoCanvas />

          {/* ── 2D overlays (outside Canvas, rendered over WebGL) ── */}
          <MoneyHUD />
          <MobileDPad />
          <BarMenu />
          <EditorPanel />
          <OnboardingModal />
          <ExchangeModal />
          <LeaderboardModal />
          <UpgradeShop />
          <BuyCasinoModal />

          {/* Game modals — rendered OUTSIDE Canvas so HTML is visible */}
          <ActiveGameModal />
        </>
      )}
    </div>
  )
}
