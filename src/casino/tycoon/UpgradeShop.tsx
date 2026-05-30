import { motion, AnimatePresence } from 'framer-motion'
import { useCasinoStore, UPGRADES, CASINO_PRICE } from '../../store/useCasinoStore'

function formatARS(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

const TYPE_LABELS: Record<string, string> = {
  slot_machine:  '🎰 Slots',
  table_upgrade: '🎡 Mesas',
  decor:         '✨ Decoración',
  npc:           '👤 Staff',
  zone:          '🏗 Zonas',
}

export function UpgradeShop() {
  const showUpgradeShop   = useCasinoStore((s) => s.showUpgradeShop)
  const toggleUpgradeShop = useCasinoStore((s) => s.toggleUpgradeShop)
  const cash              = useCasinoStore((s) => s.cash)
  const casinoOwned       = useCasinoStore((s) => s.casinoOwned)
  const purchasedUpgrades = useCasinoStore((s) => s.purchasedUpgrades)
  const purchaseUpgrade   = useCasinoStore((s) => s.purchaseUpgrade)
  const toggleBuyModal    = useCasinoStore((s) => s.toggleBuyCasinoModal)

  const grouped = UPGRADES.reduce<Record<string, typeof UPGRADES>>((acc, u) => {
    ;(acc[u.type] ??= []).push(u)
    return acc
  }, {})

  return (
    <AnimatePresence>
      {showUpgradeShop && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(5,2,0,0.88)', backdropFilter: 'blur(6px)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={toggleUpgradeShop}
        >
          <motion.div
            className="relative rounded-2xl w-full max-w-sm overflow-hidden"
            style={{
              background: 'linear-gradient(160deg,#1C0A04,#2C1208)',
              border: '2px solid rgba(184,134,11,0.7)',
              boxShadow: '0 0 50px rgba(184,134,11,0.2)',
              fontFamily: '"Courier New", monospace',
              maxHeight: '88vh',
            }}
            initial={{ scale: 0.85, y: 20 }} animate={{ scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 right-0 h-1"
              style={{ background: 'linear-gradient(90deg,#B8860B,#FFD700,#B8860B)' }} />

            <div className="p-4 pb-2 flex justify-between items-center">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: '#FFD700' }}>
                  🏗 Mejoras del Casino
                </h2>
                <div className="text-[10px] opacity-50 mt-0.5" style={{ color: '#FFF5DC' }}>
                  Efectivo: {formatARS(cash)}
                  {casinoOwned && <span className="ml-2" style={{ color: '#4ADE80' }}>✓ Dueño</span>}
                </div>
              </div>
              <button onClick={toggleUpgradeShop} className="text-xs opacity-40 hover:opacity-80" style={{ color: '#FFD700' }}>✕</button>
            </div>

            <div className="overflow-y-auto px-4 pb-4" style={{ maxHeight: 'calc(88vh - 80px)' }}>
              {/* Must own casino first */}
              {!casinoOwned ? (
                <div className="rounded-xl p-5 text-center"
                  style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(184,134,11,0.2)' }}>
                  <div className="text-3xl mb-2">🔒</div>
                  <div className="text-sm font-bold mb-1" style={{ color: '#FFD700' }}>
                    Comprá el casino primero
                  </div>
                  <div className="text-[10px] opacity-50 mb-3" style={{ color: '#FFF5DC' }}>
                    Precio: {formatARS(CASINO_PRICE)}
                  </div>
                  <div className="text-[9px] opacity-40" style={{ color: '#FFF5DC' }}>
                    Hablá con el encargado en la oficina (fondo izquierdo)
                  </div>
                  {cash >= CASINO_PRICE && (
                    <motion.button
                      onClick={() => { toggleUpgradeShop(); toggleBuyModal() }}
                      className="mt-3 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest"
                      style={{ background: 'linear-gradient(135deg,#B8860B,#FFD700)', color: '#1C0A04' }}
                      whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                    >
                      💼 Comprar Casino
                    </motion.button>
                  )}
                </div>
              ) : (
                <>
                  {Object.entries(grouped).map(([type, upgrades]) => (
                    <div key={type} className="mb-4">
                      <div className="text-[10px] uppercase tracking-widest opacity-40 mb-2" style={{ color: '#FFD700' }}>
                        {TYPE_LABELS[type] ?? type}
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {upgrades.map((upgrade) => {
                          const purchased = purchasedUpgrades.includes(upgrade.id)
                          const canAfford = cash >= upgrade.cost
                          return (
                            <div key={upgrade.id}
                              className="rounded-lg p-3 flex items-center justify-between gap-3"
                              style={{
                                background: purchased ? 'rgba(74,222,128,0.08)' : canAfford ? 'rgba(184,134,11,0.1)' : 'rgba(0,0,0,0.3)',
                                border: `1px solid ${purchased ? 'rgba(74,222,128,0.3)' : canAfford ? 'rgba(184,134,11,0.3)' : 'rgba(255,255,255,0.05)'}`,
                                opacity: purchased ? 0.6 : 1,
                              }}
                            >
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-bold" style={{ color: purchased ? '#4ADE80' : '#FFF5DC' }}>
                                  {upgrade.label}{purchased && ' ✓'}
                                </div>
                                <div className="text-[9px] opacity-50 truncate" style={{ color: '#FFF5DC' }}>
                                  {upgrade.description}
                                </div>
                              </div>
                              {!purchased ? (
                                <motion.button
                                  onClick={() => purchaseUpgrade(upgrade.id)}
                                  disabled={!canAfford}
                                  className="shrink-0 px-2 py-1 rounded text-[10px] font-bold uppercase disabled:opacity-30"
                                  style={{
                                    background: canAfford ? 'linear-gradient(135deg,#B8860B,#FFD700)' : 'rgba(100,60,0,0.3)',
                                    color: '#1C0A04', minWidth: 72,
                                  }}
                                  whileHover={canAfford ? { scale: 1.04 } : {}}
                                  whileTap={canAfford ? { scale: 0.96 } : {}}
                                >
                                  {formatARS(upgrade.cost)}
                                </motion.button>
                              ) : (
                                <span className="shrink-0 text-[10px] px-2 py-1" style={{ color: '#4ADE80' }}>Comprado</span>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                  <div className="rounded-lg p-3 mt-2"
                    style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="text-[9px] opacity-30 text-center uppercase tracking-wider" style={{ color: '#FFF5DC' }}>
                      🔒 Más zonas desbloqueables — próximas actualizaciones
                    </div>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
