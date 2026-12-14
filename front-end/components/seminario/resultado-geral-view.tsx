'use client'

import * as React from 'react'
import { Medal, Trophy } from 'lucide-react'
import { formatarDataCurta } from '@/lib/format'
import type { ResultadoDTO } from '@/lib/types-admin'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function fmt(n: number): string {
  return n.toFixed(2).replace('.', ',')
}

/**
 * C-32: ranking geral do seminário. A nota de cada grupo é a média
 * aritmética das suas médias gerais nas datas concluídas (DP-052).
 * Nenhuma nota individual é exibida — vale também para o perfil aluno.
 */
export function ResultadoGeralView({
  resultado,
}: {
  resultado: ResultadoDTO
}) {
  const [porDataAberto, setPorDataAberto] = React.useState(false)
  const top3 = resultado.ranking.slice(0, 3)

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {top3.map((grupo) => (
          <Card
            key={grupo.grupoId}
            className={grupo.posicao === 1 ? 'border-amber-400 bg-amber-50/60 dark:bg-amber-950/20' : ''}
          >
            <CardContent className="flex flex-col items-center gap-2 py-6 text-center">
              {grupo.posicao === 1
                ? <Trophy className="size-7 text-amber-500" />
                : <Medal className="size-7 text-muted-foreground" />}
              <span className="text-pretty text-center font-medium">{grupo.tema}</span>
              <span className="text-3xl font-semibold text-foreground">{fmt(grupo.mediaGeral)}</span>
              <Badge variant="secondary">{grupo.posicao}º lugar</Badge>
            </CardContent>
          </Card>
        ))}
        {top3.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Ainda não há datas concluídas para comparar.
          </p>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ranking completo (geral)</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {resultado.ranking.map((grupo) => (
            <div
              key={grupo.grupoId}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold">{grupo.posicao}º · {grupo.tema}</span>
                <Badge variant="outline">{grupo.grupoNome}</Badge>
              </div>
              <span className="text-lg font-semibold">{fmt(grupo.mediaGeral)}</span>
            </div>
          ))}
          {resultado.ranking.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Nenhum grupo avaliado nas datas concluídas.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">Rankings por data</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={porDataAberto}
            onClick={() => setPorDataAberto((aberto) => !aberto)}
          >
            {porDataAberto ? 'Recolher datas' : 'Expandir datas'}
          </Button>
        </CardHeader>
        {porDataAberto && (
          <CardContent className="flex flex-col gap-4">
            {(resultado.porData ?? []).map((data) => (
              <div key={data.dataId} className="flex flex-col gap-2 rounded-lg border p-3">
                <span className="text-sm font-medium">
                  {formatarDataCurta(data.dataSessao)} às {data.horario}
                </span>
                {data.ranking.map((grupo) => (
                  <div
                    key={grupo.grupoId}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <span>{grupo.posicao}º · {grupo.tema}</span>
                    <span className="font-medium">{fmt(grupo.mediaGeral)}</span>
                  </div>
                ))}
                {data.ranking.length === 0 && (
                  <p className="text-sm text-muted-foreground">Nenhum grupo avaliado nesta data.</p>
                )}
              </div>
            ))}
            {(resultado.porData ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">Nenhuma data concluída.</p>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  )
}
