/**
 * RiveCanvas — production Rive scene replacing MockCanvas.
 *
 * Drop in /public/rive/desert.riv built from the assets in /public/rive/assets/.
 * State Machine name: "DesertGame"
 * Inputs:  stage (Number 0-4), mirageVisible (Boolean)
 * Listeners fire Rive Events: treasure1Click, treasure2Click, mirageClick, treasure3Click
 */
import { useEffect } from 'react'
import { useRive, useStateMachineInput, EventType } from '@rive-app/react-canvas'
import type { Event as RiveEvent } from '@rive-app/canvas'
import type { GameStage } from '../store/gameStore'

const SM = 'DesertGame'

interface Props {
  stage: GameStage
  mirageVisible: boolean
  onTreasure1Click: () => void
  onTreasure2Click: () => void
  onMirageClick: () => void
  onTreasure3Click: () => void
}

export function RiveCanvas({
  stage,
  mirageVisible,
  onTreasure1Click,
  onTreasure2Click,
  onMirageClick,
  onTreasure3Click,
}: Props) {
  const { rive, RiveComponent } = useRive({
    src: '/rive/desert.riv',
    stateMachines: SM,
    autoplay: true,
  })

  const stageInput = useStateMachineInput(rive, SM, 'stage')
  const mirageInput = useStateMachineInput(rive, SM, 'mirageVisible')

  useEffect(() => {
    if (stageInput) stageInput.value = stage
  }, [stage, stageInput])

  useEffect(() => {
    if (mirageInput) mirageInput.value = mirageVisible
  }, [mirageVisible, mirageInput])

  useEffect(() => {
    if (!rive) return

    const handler = (event: RiveEvent) => {
      const payload = event.data
      const name = typeof payload === 'object' && payload !== null && 'name' in payload
        ? (payload as { name: string }).name
        : undefined
      switch (name) {
        case 'treasure1Click': onTreasure1Click(); break
        case 'treasure2Click': onTreasure2Click(); break
        case 'mirageClick':    onMirageClick();    break
        case 'treasure3Click': onTreasure3Click(); break
      }
    }

    rive.on(EventType.RiveEvent, handler)
    return () => rive.off(EventType.RiveEvent, handler)
  }, [rive, onTreasure1Click, onTreasure2Click, onMirageClick, onTreasure3Click])

  return (
    <RiveComponent
      className="absolute inset-0 w-full h-full"
      style={{ touchAction: 'none' }}
    />
  )
}
