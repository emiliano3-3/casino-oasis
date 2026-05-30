import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCasinoStore } from '../../store/useCasinoStore'
import { supabase } from '../../lib/supabase'
import type { DbLeaderboardEntry } from '../../lib/supabase'

function formatARS(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

function maskPhone(phone: string) {
  return phone.length > 4 ? `****${phone.slice(-4)}` : '****'
}

export function LeaderboardModal() {
  const showLeaderboard   = useCasinoStore((s) => s.showLeaderboard)
  const toggleLeaderboard = useCasinoStore((s) => s.toggleLeaderboard)
  const totalPatrimony    = useCasinoStore((s) => s.totalPatrimony)
  const playerName        = useCasinoStore((s) => s.playerName)

  const [entries, setEntries]   = useState<DbLeaderboardEntry[]>([])
  const [loading, setLoading]   = useState(false)
  const [myRank, setMyRank]     = useState<number | null>(null)

  useEffect(() => {
    if (!showLeaderboard) return
    if (!supabase) { setLoading(false); return }
    setLoading(true)
    supabase
      .from('leaderboard')
      .select('*')
      .order('total_patrimony', { ascending: false })
      .limit(100)
      .then(({ data }) => {
        if (data) {
          setEntries(data as DbLeaderboardEntry[])
          const rank = data.findIndex((e) => e.player_name === playerName)
          setMyRank(rank >= 0 ? rank + 1 : null)
        }
        setLoading(false)
      })
  }, [showLeaderboard, playerName])

  const medalFor = (i: number) => {
    if (i === 0) return '🥇'
    if (i === 1) return '🥈'
    if (i === 2) return '🥉'
    return `${i + 1}.`
  }

  return (
    <AnimatePresence>
      {showLeaderboard && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(5,2,0,0.90)', backdropFilter: 'blur(6px)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={toggleLeaderboard}
        >
          <motion.div
            className="relative rounded-2xl w-full max-w-sm overflow-hidden"
            style={{
              background: 'linear-gradient(160deg,#1C0A04,#2C1208)',
              border: '2px solid rgba(184,134,11,0.7)',
              boxShadow: '0 0 50px rgba(255,215,0,0.15)',
              fontFamily: '"Courier New", monospace',
              maxHeight: '88vh',
            }}
            initial={{ scale: 0.85, y: 20 }} animate={{ scale: 1, y: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 right-0 h-1"
              style={{ background: 'linear-gradient(90deg,#B8860B,#FFD700,#B8860B)' }} />

            {/* Header */}
            <div className="p-4 pb-2 flex justify-between items-start">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: '#FFD700' }}>
                  🏆 Top 100 — Casino OASIS
                </h2>
                <div className="text-[10px] opacity-50 mt-0.5" style={{ color: '#FFF5DC' }}>
                  Tu patrimonio: {formatARS(totalPatrimony)}
                  {myRank && <span className="ml-1 opacity-80">— Rank #{myRank}</span>}
                </div>
              </div>
              <button onClick={toggleLeaderboard} className="text-xs opacity-40 hover:opacity-80 mt-0.5" style={{ color: '#FFD700' }}>✕</button>
            </div>

            {/* Prize notice */}
            <div className="mx-4 mb-2 rounded-lg p-2 text-center"
              style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.25)' }}>
              <div className="text-[9px] uppercase tracking-widest" style={{ color: '#4ADE80' }}>
                🎁 Premio según tu puntaje final al cerrar el funnel
              </div>
            </div>

            {/* List */}
            <div className="overflow-y-auto px-4 pb-4" style={{ maxHeight: 'calc(88vh - 140px)' }}>
              {loading ? (
                <div className="text-center py-8 text-xs opacity-40" style={{ color: '#FFF5DC' }}>
                  Cargando ranking...
                </div>
              ) : entries.length === 0 ? (
                <div className="text-center py-8 text-xs opacity-40" style={{ color: '#FFF5DC' }}>
                  Sé el primero en el ranking 🎰
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  {entries.map((entry, i) => {
                    const isMe = entry.player_name === playerName
                    return (
                      <motion.div
                        key={entry.id}
                        className="flex items-center gap-3 rounded-lg px-3 py-2"
                        style={{
                          background: isMe
                            ? 'rgba(255,215,0,0.12)'
                            : i < 3
                            ? 'rgba(184,134,11,0.08)'
                            : 'rgba(0,0,0,0.2)',
                          border: isMe
                            ? '1px solid rgba(255,215,0,0.4)'
                            : '1px solid rgba(255,255,255,0.04)',
                        }}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.02 }}
                      >
                        <span className="text-sm w-6 text-center shrink-0" style={{ color: i < 3 ? '#FFD700' : '#666' }}>
                          {medalFor(i)}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold truncate" style={{ color: isMe ? '#FFD700' : '#FFF5DC' }}>
                            {entry.player_name}
                            {isMe && <span className="ml-1 text-[9px]">(vos)</span>}
                          </div>
                          <div className="text-[9px] opacity-40" style={{ color: '#FFF5DC' }}>
                            {maskPhone(entry.player_phone)}
                          </div>
                        </div>
                        <div className="text-xs font-bold shrink-0"
                          style={{ color: i === 0 ? '#FFD700' : i === 1 ? '#C0C0C0' : i === 2 ? '#CD7F32' : '#4ADE80' }}>
                          {formatARS(entry.total_patrimony)}
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
