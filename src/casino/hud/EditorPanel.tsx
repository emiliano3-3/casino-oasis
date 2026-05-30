import { useEffect } from 'react'
import { useCasinoStore } from '../../store/useCasinoStore'

// ─── EditorPanel — HTML overlay, rendered OUTSIDE Canvas ─────────────────────
// Shows the hovered object's name and world position.
// Toggle: click the 🛠 button in MoneyHUD, or press 'E' on keyboard.

export function EditorPanel() {
  const editorMode      = useCasinoStore((s) => s.editorMode)
  const editorHoverInfo = useCasinoStore((s) => s.editorHoverInfo)
  const setEditorMode   = useCasinoStore((s) => s.setEditorMode)

  // Keyboard shortcut: 'E' toggles editor mode
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'e' || e.key === 'E') setEditorMode(!editorMode)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [editorMode, setEditorMode])

  if (!editorMode) return null

  return (
    <>
      {/* Green border indicator */}
      <div
        className="fixed inset-0 z-40 pointer-events-none"
        style={{
          border: '2px solid rgba(74,222,128,0.5)',
          boxShadow: 'inset 0 0 60px rgba(74,222,128,0.04)',
        }}
      />

      {/* Mode badge — top right */}
      <div
        className="fixed top-3 right-3 z-50 pointer-events-none"
        style={{
          background: 'rgba(5,8,16,0.88)',
          border: '1px solid rgba(74,222,128,0.65)',
          borderRadius: 8,
          padding: '4px 10px',
          fontFamily: '"Courier New", monospace',
          fontSize: 10,
          color: '#4ADE80',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          backdropFilter: 'blur(6px)',
        }}
      >
        🛠 Modo Editor · E para salir
      </div>

      {/* Hover info — bottom center bar */}
      <div
        className="fixed z-50 pointer-events-none"
        style={{
          bottom: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(5,8,16,0.95)',
          border: `1px solid ${editorHoverInfo ? 'rgba(74,222,128,0.7)' : 'rgba(74,222,128,0.2)'}`,
          borderRadius: 10,
          padding: '8px 18px',
          fontFamily: '"Courier New", monospace',
          fontSize: 12,
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          maxWidth: '92vw',
          overflow: 'hidden',
          boxShadow: '0 4px 24px rgba(0,0,0,0.8)',
          transition: 'border-color 0.15s',
          whiteSpace: 'nowrap',
        }}
      >
        {editorHoverInfo ? (
          <>
            {/* Object name */}
            <span style={{ color: '#4ADE80', fontWeight: 'bold', fontSize: 13 }}>
              {editorHoverInfo.label}
            </span>

            {/* Divider */}
            <span style={{ color: 'rgba(74,222,128,0.3)' }}>|</span>

            {/* World position */}
            <span style={{ color: 'rgba(255,245,220,0.45)', fontSize: 10 }}>
              pos&nbsp;
              <span style={{ color: 'rgba(255,245,220,0.7)' }}>
                [{editorHoverInfo.position[0]},&nbsp;
                {editorHoverInfo.position[1]},&nbsp;
                {editorHoverInfo.position[2]}]
              </span>
            </span>
          </>
        ) : (
          <span style={{ color: 'rgba(74,222,128,0.4)', fontSize: 11 }}>
            Mové el cursor sobre un objeto para ver su nombre
          </span>
        )}
      </div>
    </>
  )
}
