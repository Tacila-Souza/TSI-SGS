import Link from 'next/link'
import { formatarDataCurta } from '@/lib/format'
import { obterSessoesSeminario } from '@/lib/types'
import type { Seminario } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/status-badge'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function SeminarioCard({
  seminario,
  basePath,
}: {
  seminario: Seminario
  basePath: string
}) {
  const sessoes = obterSessoesSeminario(seminario)
  return (
    <Card className="group relative flex h-full flex-col transition-colors hover:border-primary/40">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-pretty">
            <Link
              href={`${basePath}/${seminario.id}`}
              className="outline-none after:absolute after:inset-0 focus-visible:underline"
            >
              {seminario.titulo}
            </Link>
          </CardTitle>
        </div>
        <StatusBadge status={seminario.status} />
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3 text-sm text-muted-foreground">
        <p className="line-clamp-2 text-pretty">{seminario.descricao}</p>
        <div className="flex flex-wrap gap-1.5" aria-label="Datas e status das sessões">
          {sessoes.map((sessao) => <Badge key={sessao.data} variant={sessao.status === 'finalizado' ? 'outline' : 'secondary'} className={sessao.status === 'finalizado' ? 'border-emerald-300 bg-emerald-100 text-emerald-900' : sessao.status === 'em_andamento' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300' : 'bg-primary/10 text-primary'}>{formatarDataCurta(sessao.data)} às {sessao.horario ?? seminario.horario} — {sessao.status === 'finalizado' ? 'Concluída' : sessao.status === 'em_andamento' ? 'Ao vivo' : 'Agendado'}</Badge>)}
        </div>
      </CardContent>
    </Card>
  )
}
