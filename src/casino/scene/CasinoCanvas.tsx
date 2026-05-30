import { Suspense, Component, type ReactNode, type ErrorInfo } from 'react'
import { Canvas } from '@react-three/fiber'
import { Html, useProgress } from '@react-three/drei'
import { CasinoScene } from './CasinoScene'
import { EditorMode } from '../editor/EditorMode'

function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div style={{
        color: '#FFD700',
        fontFamily: '"Courier New", monospace',
        fontSize: 13,
        textAlign: 'center',
        textShadow: '0 0 10px rgba(255,215,0,0.6)',
      }}>
        <div style={{ fontSize: 24, marginBottom: 8 }}>🎰</div>
        Casino OASIS<br />
        {Math.round(progress)}%
      </div>
    </Html>
  )
}

// ─── ErrorBoundary — catches 3D render errors so they're visible ──────────────
class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[CasinoCanvas] Render error:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          position: 'fixed', inset: 0, display: 'flex', alignItems: 'center',
          justifyContent: 'center', flexDirection: 'column', gap: 12,
          background: '#0A0402', color: '#FFD700',
          fontFamily: '"Courier New", monospace', padding: 24, textAlign: 'center',
        }}>
          <div style={{ fontSize: 32 }}>⚠️</div>
          <div style={{ fontSize: 14, fontWeight: 'bold' }}>Error al iniciar el casino 3D</div>
          <div style={{
            fontSize: 10, color: 'rgba(255,215,0,0.5)', maxWidth: 480,
            wordBreak: 'break-word',
          }}>
            {this.state.error.message}
          </div>
          <button
            onClick={() => this.setState({ error: null })}
            style={{
              marginTop: 8, padding: '8px 20px', borderRadius: 8, cursor: 'pointer',
              background: '#B8860B', border: 'none', color: '#1C0A04',
              fontFamily: '"Courier New", monospace', fontWeight: 'bold',
            }}
          >
            Reintentar
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── CasinoCanvas ─────────────────────────────────────────────────────────────

export function CasinoCanvas() {
  return (
    <CanvasErrorBoundary>
      <Canvas
        shadows="percentage"
        dpr={[1, 1.5]}
        gl={{
          antialias: false,
          powerPreference: 'high-performance',
          alpha: false,
          stencil: false,
          depth: true,
          failIfMajorPerformanceCaveat: false,
        }}
        camera={{
          position: [16, 14, 16],
          fov: 45,
          near: 0.1,
          far: 150,
        }}
        performance={{ min: 0.5 }}
        style={{ background: '#060812' }}
      >
        <Suspense fallback={<Loader />}>
          <CasinoScene />
          <EditorMode />
        </Suspense>
      </Canvas>
    </CanvasErrorBoundary>
  )
}
