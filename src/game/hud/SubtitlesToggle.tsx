import { useGameStore } from '../../store/gameStore'
import { setSubtitlesPref } from '../../utils/storage'

export function SubtitlesToggle() {
  const { subtitlesEnabled, setSubtitles } = useGameStore()

  const toggle = () => {
    const next = !subtitlesEnabled
    setSubtitles(next)
    setSubtitlesPref(next)
  }

  return (
    <button
      onClick={toggle}
      className="fixed top-3 right-16 z-50 h-9 px-3 rounded-full
        bg-black/45 border border-white/20 backdrop-blur-sm
        flex items-center text-[11px] font-ui text-white/60
        hover:text-white/90 active:scale-90 transition-all"
      aria-label={subtitlesEnabled ? 'Ocultar subtítulos' : 'Mostrar subtítulos'}
    >
      CC{subtitlesEnabled ? '✓' : ''}
    </button>
  )
}
