'use client'

import { Pause, Play } from 'lucide-react'
import type { LiveState } from '@/lib/types'
import { Button } from '@/components/ui/button'

export function LiveTimer({
  live,
  onStart,
  onPause,
  onResume,
  canStart = true,
  somenteLeitura = false,
  pausado = false,
}: {
  live: LiveState
  onStart: () => void
  onPause?: () => void
  onResume?: () => void
  canStart?: boolean
  somenteLeitura?: boolean
  pausado?: boolean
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

      {pausado && (
        <p className="text-sm font-medium text-muted-foreground" role="status">
          Apresentação pausada — a contagem será retomada quando você continuar.
        </p>
      )}

      {esgotado && (
        <p className="text-sm font-medium text-amber-600" role="status">
          Tempo previsto encerrado. A apresentação continua em andamento até ser finalizada.
        </p>
      )}

      {!somenteLeitura && live.status === 'aguardando' && (
        <Button disabled={!canStart} onClick={onStart}>
          <Play data-icon="inline-start" />
          Iniciar apresentação
        </Button>
      )}

      {!somenteLeitura && live.status === 'em_andamento' && (
        <Button variant="outline" onClick={pausado ? onResume : onPause}>
          {pausado
            ? <Play data-icon="inline-start" />
            : <Pause data-icon="inline-start" />}
          {pausado ? 'Retomar apresentação' : 'Pausar apresentação'}
        </Button>
      )}
    </div>
  )
}
