'use client'

import { Play } from 'lucide-react'
import type { LiveState } from '@/lib/types'
import { Button } from '@/components/ui/button'

export function LiveTimer({
  live,
  onStart,
  canStart = true,
  somenteLeitura = false,
}: {
  live: LiveState
  onStart: () => void
  /** Mantidos por compatibilidade; pausa e reinício não existem mais durante a apresentação. */
  onPause?: () => void
  onResume?: () => void
  onReset?: () => void
  canStart?: boolean
  somenteLeitura?: boolean
}) {
  const minutos = Math.floor(live.remainingSec / 60).toString().padStart(2, '0')
  const segundos = (live.remainingSec % 60).toString().padStart(2, '0')
  const esgotado = live.remainingSec <= 0

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={`font-mono text-6xl font-semibold tracking-tight tabular-nums ${esgotado ? 'text-amber-600' : ''}`}
        aria-live="polite"
      >
        {minutos}:{segundos}
      </div>
      {esgotado && (
        <p className="text-sm font-medium text-amber-600" role="status">
          Tempo previsto encerrado. A apresentação continua em andamento até ser finalizada.
        </p>
      )}
      {somenteLeitura || live.status !== 'aguardando' ? null : (
        <Button disabled={!canStart} onClick={onStart}>
          <Play data-icon="inline-start" />
          Iniciar apresentação
        </Button>
      )}
    </div>
  )
}
