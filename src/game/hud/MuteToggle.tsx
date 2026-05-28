import { useAudioManager } from '../../hooks/useAudioManager'

export function MuteToggle() {
  const { isMuted, toggleMute } = useAudioManager()

  return (
    <button
      onClick={toggleMute}
      className="fixed top-3 right-4 z-50 w-9 h-9 rounded-full
        bg-black/45 border border-white/20 backdrop-blur-sm
        flex items-center justify-center text-base
        hover:bg-black/65 active:scale-90 transition-all"
      aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
    >
      {isMuted ? '🔇' : '🔊'}
    </button>
  )
}
