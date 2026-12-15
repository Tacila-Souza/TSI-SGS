'use client'

import * as React from 'react'
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, CheckCircle, Radio, Save } from 'lucide-react'
import { toast } from 'sonner'
import { useEstadoAoVivo } from '@/hooks/useEstadoAoVivo'
import { useApp } from '@/lib/app-context'
import { alunoService } from '@/lib/services'
import type { FormularioAvaliacao } from '@/lib/services/aluno'
import type { ResultadoDTO } from '@/lib/types-admin'
import type { LiveState, Seminario } from '@/lib/types'
import { obterSessoesSeminario } from '@/lib/types'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ResultadoView } from '@/components/seminario/resultado-view'
import { LiveTimer } from '@/components/seminario/live-timer'

const semAcao = () => {}

function mensagemErro(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Erro inesperado.'
}

export default function AlunoAoVivoPage() {
  const { id } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [seminario, setSeminario] = React.useState<Seminario | null>(null)
  const [formulario, setFormulario] = React.useState<FormularioAvaliacao | null>(null)
  const [resultado, setResultado] = React.useState<ResultadoDTO | null>(null)
  const [carregando, setCarregando] = React.useState(true)
  const [grupoId, setGrupoId] = React.useState<number | null>(null)
  const [notas, setNotas] = React.useState<Record<string, string>>({})
  const [feedback, setFeedback] = React.useState('')
  const [erro, setErro] = React.useState('')
  const [salva, setSalva] = React.useState(false)

  const alunoId = React.useMemo(() => {
    const configurado = process.env.NEXT_PUBLIC_ALUNO_ID
    return configurado ? Number(configurado) : 1
  }, [])

  const carregar = React.useCallback(async () => {
    setCarregando(true)
    try {
      const detalhes = await alunoService.detalhesSeminario(alunoId, id)
      setSeminario(detalhes)
      const sessoes = obterSessoesSeminario(detalhes)
      const pretendida = searchParams.get('data')
      const sessao = sessoes.find((item) => item.data === pretendida) ?? sessoes[0]
      if (!sessao?.id) return

      if (sessao.status === 'finalizado') {
        setResultado(await alunoService.compilarResultados(alunoId, sessao.id))
        setFormulario(null)
        return
      }

      setResultado(null)
      const form = await alunoService.formulario(alunoId, sessao.id)
      setFormulario(form)
      if (!grupoId && form.grupos[0]) setGrupoId(form.grupos[0].id)
    } catch (e) {
      toast.error(mensagemErro(e))
    } finally {
      setCarregando(false)
    }
  }, [alunoId, id, searchParams, grupoId])

  React.useEffect(() => { void carregar() }, [carregar])

  const grupo = formulario?.grupos.find((item) => item.id === grupoId) ?? formulario?.grupos[0]
  const avaliacaoAnterior = formulario?.minhasAvaliacoes.find((item) => item.grupoId === grupo?.id)

  React.useEffect(() => {
    if (!grupo) return
    const mapa: Record<string, string> = {}
    for (const nota of avaliacaoAnterior?.notas ?? []) {
      const chave = nota.alunoId === null
        ? `cr-${nota.criterioId}`
        : `cr-${nota.criterioId}:u-al-${nota.alunoId}`
      mapa[chave] = String(nota.nota)
    }
    setNotas(mapa)
    setFeedback(avaliacaoAnterior?.feedback ?? '')
    setSalva(Boolean(avaliacaoAnterior))
    setErro('')
  }, [grupo?.id])

  const sessoes = seminario ? obterSessoesSeminario(seminario) : []
  const sessaoAtual = sessoes.find((item) => item.data === searchParams.get('data')) ?? sessoes[0]
  const finalizada = sessaoAtual?.status === 'finalizado'

  const { estado } = useEstadoAoVivo(
    sessaoAtual?.id ?? null,
    { tipo: 'aluno', id: alunoId },
  )
  const { sincronizarLive } = useApp()

  React.useEffect(() => {
    if (estado) sincronizarLive(estado)
  }, [estado, sincronizarLive])

  // O relógio é calculado no backend a partir de iniciado_em; o valor
  // consultado no polling apenas atualiza a exibição, não a origem do tempo.
  const live: LiveState = React.useMemo(() => {
    const duracao = (seminario?.tempoApresentacaoMin ?? 0) * 60
    const aoVivo = estado?.status === 'em_andamento'
    return {
      seminarioId: seminario?.id ?? null,
      grupoId: estado?.grupoAtual ? `g-${estado.grupoAtual.id}` : grupo ? `g-${grupo.id}` : null,
      status: aoVivo ? 'em_andamento' : 'finalizada',
      running: aoVivo && (estado?.remainingSec ?? 0) > 0,
      durationSec: duracao,
      remainingSec: estado?.remainingSec ?? duracao,
    }
  }, [estado, grupo, seminario?.tempoApresentacaoMin, seminario?.id])

  if (carregando && !seminario) return <p className="text-sm text-muted-foreground">Carregando avaliação…</p>
  if (!seminario) return <Card><CardContent className="p-8 text-center">Seminário não encontrado.</CardContent></Card>

  if (resultado) {
    return <div className="flex flex-col gap-6">
      <PageHeader title="Resultado da apresentação" description={seminario.titulo}>
        <Button variant="outline" nativeButton={false} render={<Link href={`/aluno/seminarios/${seminario.id}`} />}><ArrowLeft data-icon="inline-start" />Voltar</Button>
      </PageHeader>
      <ResultadoView resultado={resultado} />
    </div>
  }

  function atualizarNota(chave: string, valor: string) {
    if (valor !== '' && (!Number.isFinite(Number(valor)) || Number(valor) < 0 || Number(valor) > 10)) return
    setNotas((atuais) => ({ ...atuais, [chave]: valor }))
    setSalva(false)
    setErro('')
  }

  async function enviar(event: React.FormEvent) {
    event.preventDefault()
    if (!formulario || !grupo) return
    const obrigatorias = formulario.criterios.flatMap((criterio) => criterio.tipo === 'grupo'
      ? [`cr-${criterio.id}`]
      : grupo.integrantesIds.map((alunoId) => `cr-${criterio.id}:u-al-${alunoId}`))
    if (obrigatorias.some((chave) => notas[chave] === undefined || notas[chave] === '')) {
      setErro('Preencha uma nota para cada critério antes de enviar.')
      return
    }
    const payload = Object.entries(notas)
      .filter(([, valor]) => valor !== '')
      .map(([chave, valor]) => {
        const [prefixo, aluno] = chave.split(':')
        return {
          criterioId: Number(prefixo.replace('cr-', '')),
          alunoId: aluno ? Number(aluno.replace('u-al-', '')) : null,
          nota: Number(valor),
        }
      })
    try {
      await alunoService.salvarAvaliacao(alunoId, formulario.dataId, grupo.id, payload, feedback)
      toast.success('Sua avaliação foi salva.')
      setSalva(true)
      setErro('')
      await carregar()
    } catch (e) {
      toast.error(mensagemErro(e))
    }
  }

  return <div className="flex flex-col gap-6">
    <PageHeader title="Avaliação do seminário" description={seminario.titulo}>
      <Button variant="outline" nativeButton={false} render={<Link href={`/aluno/seminarios/${seminario.id}`} />}><ArrowLeft data-icon="inline-start" />Voltar</Button>
    </PageHeader>
    {sessoes.length > 1 && (
      <Card>
        <CardHeader><CardTitle className="text-base">Sessões do seminário</CardTitle><CardDescription>Escolha a data da apresentação que deseja acompanhar.</CardDescription></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {sessoes.map((sessao) => (
            <Button
              key={`${sessao.data}-${sessao.id ?? ''}`}
              variant={sessao.data === sessaoAtual?.data ? 'default' : 'outline'}
              size="sm"
              onClick={() => {
                setGrupoId(null)
                setFormulario(null)
                setResultado(null)
                router.replace(`/aluno/seminarios/${id}/ao-vivo?data=${encodeURIComponent(sessao.data)}`)
              }}
            >
              {sessao.data}{sessao.status === 'finalizado' ? ' · finalizada' : ''}
            </Button>
          ))}
        </CardContent>
      </Card>
    )}
    <Card className="border-emerald-500/40 bg-emerald-500/5">
      <CardContent className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Radio className="size-5 animate-pulse text-emerald-600" />
            <div><p className="font-semibold">Avaliação por pares</p><p className="text-sm text-muted-foreground">Acompanhe a apresentação e registre suas notas.</p></div>
          </div>
          <Badge variant="secondary">Peso discente {Math.round((1 - seminario.pesoProfessor) * 100)}%</Badge>
        </div>
        {!finalizada && (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-emerald-500/20 bg-background/60 py-4">
            <p className="text-center text-sm font-medium">
              {estado?.grupoAtual
                ? `${estado.grupoAtual.nome} — ${estado.grupoAtual.tema}`
                : grupo ? `${grupo.nome} — ${grupo.tema}` : 'Aguardando o grupo em apresentação'}
            </p>
            {estado?.iniciadoEm && (
              <p className="text-center text-xs text-muted-foreground">
                Apresentação iniciada em {new Date(estado.iniciadoEm).toLocaleString('pt-BR')}
              </p>
            )}
            {estado?.grupoAtual?.liberadoEm && (
              <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-800">
                Avaliação liberada para este grupo
              </Badge>
            )}
            <LiveTimer
              live={live}
              onStart={semAcao}
              somenteLeitura
            />
            <p className="text-xs text-muted-foreground">Tempo configurado pelo professor: {seminario.tempoApresentacaoMin} min</p>
          </div>
        )}
      </CardContent>
    </Card>

    {finalizada ? (
      <Card><CardContent className="p-5"><p className="font-semibold">Apresentação encerrada</p><p className="text-sm text-muted-foreground">O resultado será exibido em breve.</p></CardContent></Card>
    ) : !formulario ? (
      <p className="text-sm text-muted-foreground">Carregando formulário…</p>
    ) : (
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader><CardTitle className="text-base">Grupos para avaliar</CardTitle><CardDescription>Seu grupo não aparece nesta lista.</CardDescription></CardHeader>
          <CardContent className="flex flex-col gap-2">
            {formulario.grupos.map((item) => {
              const concluida = formulario.minhasAvaliacoes.some((avaliacao) => avaliacao.grupoId === item.id)
              const integrantes = item.integrantes?.map((integrante) => integrante.nome).join(', ')
                ?? `${item.integrantesIds.length} integrante(s)`
              return <button
                key={item.id}
                type="button"
                onClick={() => setGrupoId(item.id)}
                aria-pressed={grupo?.id === item.id}
                className={`flex flex-col gap-1 rounded-xl border p-3 text-left transition-colors hover:bg-muted ${grupo?.id === item.id ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-border'}`}
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="block font-medium">{item.nome}</span>
                  {concluida && <CheckCircle className="size-4 shrink-0 text-emerald-600" aria-label="Avaliação salva" />}
                </span>
                <span className="block text-xs text-muted-foreground">{item.tema}</span>
                <span className="block text-xs text-muted-foreground">Integrantes: {integrantes}</span>
              </button>
            })}
            {formulario.grupos.length === 0 && <p className="text-sm text-muted-foreground">Não há grupos disponíveis para avaliação.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Save />{grupo ? `Avaliação — ${grupo.nome}` : 'Selecione um grupo'}</CardTitle>{grupo && <CardDescription>{grupo.tema}</CardDescription>}</CardHeader>
          <CardContent>
            {grupo ? <form className="flex flex-col gap-6" onSubmit={enviar}>
              {formulario.criterios.filter((criterio) => criterio.tipo === 'grupo').map((criterio) => <div key={criterio.id} className="flex flex-col gap-2"><Label htmlFor={`nota-cr-${criterio.id}`}>{criterio.nome} ({criterio.peso}%)</Label><Input id={`nota-cr-${criterio.id}`} type="number" placeholder="0 a 10" min={0} max={10} step="0.5" value={notas[`cr-${criterio.id}`] ?? ''} onChange={(event) => atualizarNota(`cr-${criterio.id}`, event.target.value)} /></div>)}
              {formulario.criterios.filter((criterio) => criterio.tipo === 'individual').map((criterio) => <fieldset key={criterio.id} className="flex flex-col gap-3 rounded-lg border p-4"><legend className="px-1 text-sm font-medium">{criterio.nome} ({criterio.peso}%) — por integrante</legend>{grupo.integrantesIds.map((integranteId) => {
                const nome = grupo.integrantes?.find((integrante) => integrante.alunoId === integranteId)?.nome ?? `Aluno ${integranteId}`
                const chave = `cr-${criterio.id}:u-al-${integranteId}`
                return <div key={chave} className="flex flex-col gap-2"><Label htmlFor={`nota-${chave}`}>{nome}</Label><Input id={`nota-${chave}`} type="number" placeholder="0 a 10" min={0} max={10} step="0.5" value={notas[chave] ?? ''} onChange={(event) => atualizarNota(chave, event.target.value)} /></div>
              })}</fieldset>)}
              <div className="flex flex-col gap-2"><Label htmlFor="feedback">Feedback para o grupo</Label><Textarea id="feedback" value={feedback} onChange={(event) => { setFeedback(event.target.value); setSalva(false) }} rows={4} /></div>
              {erro && <p className="text-sm font-medium text-destructive" role="alert">{erro}</p>}
              <div><Button type="submit">{salva ? 'Atualizar avaliação' : 'Salvar avaliação'}</Button></div>
            </form> : <p className="text-sm text-muted-foreground">Selecione um grupo para avaliar.</p>}
          </CardContent>
        </Card>
      </div>
    )}
  </div>
}
