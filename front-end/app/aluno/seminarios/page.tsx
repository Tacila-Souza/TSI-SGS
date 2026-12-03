'use client'

import * as React from 'react'
import { Presentation } from 'lucide-react'
import { toast } from 'sonner'
import { alunoService } from '@/lib/services'
import type { Seminario } from '@/lib/types'
import { statusSeminarioLabel } from '@/lib/format'
import { PageHeader } from '@/components/page-header'
import { SeminarioCard } from '@/components/seminario/seminario-card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'

// Aluno só recebe seminários efetivamente configurados/liberados; sem "Rascunho".
type Filtro = 'todos' | 'agendado' | 'em_andamento' | 'finalizado'

const filtros: { value: Filtro; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'agendado', label: statusSeminarioLabel.agendado },
  { value: 'em_andamento', label: statusSeminarioLabel.em_andamento },
  { value: 'finalizado', label: statusSeminarioLabel.finalizado },
]

export default function AlunoSeminariosPage() {
  const [filtro, setFiltro] = React.useState<Filtro>('todos')
  const [seminarios, setSeminarios] = React.useState<Seminario[]>([])
  const [carregando, setCarregando] = React.useState(true)
  const [erro, setErro] = React.useState('')

  const alunoId = React.useMemo(() => {
    const configurado = process.env.NEXT_PUBLIC_ALUNO_ID
    return configurado ? Number(configurado) : 1
  }, [])

  React.useEffect(() => {
    let ativo = true
    setCarregando(true)
    setErro('')
    alunoService.listarSeminarios(alunoId)
      .then((lista) => { if (ativo) setSeminarios(lista.filter((s) => s.status !== 'rascunho')) })
      .catch((e) => { if (ativo) { setErro(e instanceof Error ? e.message : 'Erro ao carregar.'); toast.error(e instanceof Error ? e.message : 'Erro ao carregar.') } })
      .finally(() => { if (ativo) setCarregando(false) })
    return () => { ativo = false }
  }, [alunoId])

  const lista = filtro === 'todos'
    ? seminarios
    : seminarios.filter((seminario) => seminario.status === filtro)

  return <div className="flex flex-col gap-6">
    <PageHeader title="Seminários" description="Acompanhe os seminários das suas disciplinas, organizados por status." />

    <ToggleGroup
      value={[filtro]}
      onValueChange={(v) => {
        const next = (v as Filtro[])[0]
        if (next) setFiltro(next)
      }}
      className="flex-wrap"
    >
      {filtros.map((f) => (
        <ToggleGroupItem key={f.value} value={f.value}>
          {f.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>

    {carregando ? (
      <p className="py-8 text-sm text-muted-foreground">Carregando seminários...</p>
    ) : erro ? (
      <div role="alert" className="rounded-lg border p-4 text-sm text-destructive">{erro}</div>
    ) : lista.length === 0 ? (
      <Empty className="py-12">
        <EmptyMedia variant="icon"><Presentation /></EmptyMedia>
        <EmptyTitle>{seminarios.length === 0 ? 'Nenhum seminário disponível' : 'Nenhum seminário neste status'}</EmptyTitle>
        <EmptyDescription>
          {seminarios.length === 0
            ? 'Não há seminários cadastrados para as suas disciplinas.'
            : 'Não há seminários com esse status no momento.'}
        </EmptyDescription>
      </Empty>
    ) : (
      <>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lista.map((seminario) => <SeminarioCard key={seminario.id} seminario={seminario} basePath="/aluno/seminarios" />)}
        </div>
        <p className="text-xs text-muted-foreground">{new Set(seminarios.map((seminario) => seminario.turmaId)).size} disciplinas vinculadas</p>
      </>
    )}
  </div>
}
