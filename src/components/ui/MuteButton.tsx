import { useGameStore } from '../../store/gameStore'

export function MuteButton() {
  const { isMuted, setMuted } = useGameStore()

  return (
    <button
      onClick={() => setMuted(!isMuted)}
      className="fixed top-3 right-4 z-50 w-9 h-9 rounded-full
        bg-black/40 border border-white/20 backdrop-blur-sm
        flex items-center justify-center text-base
        hover:bg-black/60 active:scale-90 transition-all"
      aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
    >
      {isMuted ? '🔇' : '🔊'}
    </button>
  )
}
