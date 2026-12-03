'use client'

import * as React from 'react'
import { AppShell } from '@/components/app-shell'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useApp } from '@/lib/app-context'
import { adminService } from '@/lib/services'
import type { DisciplinaAdmin } from '@/lib/types-admin'
import type { Role } from '@/lib/types'
import { ATRIBUICOES_POR_NIVEL, ORDEM_NIVEIS, SUPPORT_EMAIL, roleNames, roleTitles } from '@/lib/roles'
import { BookOpen, Mail, Hash, GraduationCap, ShieldCheck, ListChecks } from 'lucide-react'

function iniciais(nome: string): string {
  return nome.split(/\s+/).filter(Boolean).slice(0, 2).map((parte) => parte[0]?.toUpperCase() ?? '').join('')
}

function NivelCard({ role, ativo }: { role: Role; ativo: boolean }) {
  const info = ATRIBUICOES_POR_NIVEL[role]
  return (
    <div className={`flex flex-col gap-3 rounded-xl border p-4 ${ativo ? 'border-primary/40 bg-primary/5' : 'border-border bg-muted/20'}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-foreground">{roleTitles[role]}</span>
        {ativo && <Badge variant="secondary" className="w-fit">Seu nível</Badge>}
      </div>
      <p className="text-sm text-muted-foreground">{info.resumo}</p>
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Atribuições</span>
        <ul className="list-disc space-y-1 pl-4 text-sm text-foreground">
          {info.atribuicoes.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
    </div>
  )
}

function DisciplinasCard({ role, currentUser }: { role: Role; currentUser: { id: string; turmaIds: string[] } }) {
  const [disciplinas, setDisciplinas] = React.useState<DisciplinaAdmin[]>([])
  const [carregando, setCarregando] = React.useState(true)

  React.useEffect(() => {
    let ativo = true
    adminService.listarDisciplinas()
      .then((lista) => { if (ativo) setDisciplinas(lista) })
      .catch(() => { if (ativo) setDisciplinas([]) })
      .finally(() => { if (ativo) setCarregando(false) })
    return () => { ativo = false }
  }, [])

  const vinculadas = role === 'professor'
    ? disciplinas.filter((d) => d.professorId === currentUser.id)
    : role === 'aluno'
      ? disciplinas.filter((d) => currentUser.turmaIds.includes(d.id))
      : disciplinas

  const titulo = role === 'professor' ? 'Disciplinas ministradas' : role === 'aluno' ? 'Disciplinas matriculadas' : 'Vínculos acadêmicos'
  const descricao = role === 'professor' ? 'Disciplinas sob sua responsabilidade.' : role === 'aluno' ? 'Disciplinas vinculadas à sua matrícula.' : 'Todas as disciplinas da instituição.'

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><BookOpen className="size-5" /></div>
          <div><CardTitle>{titulo}</CardTitle><CardDescription>{descricao}</CardDescription></div>
        </div>
      </CardHeader>
      <CardContent>
        {carregando ? (
          <p className="text-sm text-muted-foreground">Carregando disciplinas…</p>
        ) : vinculadas.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {vinculadas.map((d) => (
              <div key={d.id} className="flex flex-col gap-3 rounded-xl border border-border bg-muted/20 p-4">
                <span className="font-medium text-foreground">{d.nome}</span>
                <span className="text-sm text-muted-foreground">{d.codigo}{d.professorNome ? ` · ${d.professorNome}` : ''}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Nenhuma disciplina vinculada no momento.</div>
        )}
      </CardContent>
    </Card>
  )
}

export default function PerfilPage() {
  const { currentUser } = useApp()

  if (!currentUser) {
    return <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">Redirecionando…</div>
  }

  const role = currentUser.role
  const isAluno = role === 'aluno'

  return (
    <AppShell role={role}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="flex flex-col gap-2">
          <p className="text-sm font-medium text-primary">Conta e identidade acadêmica</p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Meu perfil</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">Confira seus dados cadastrados e o que cada nível de usuário pode fazer.</p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <Card className="overflow-hidden">
            <div className="h-24 bg-primary/10" />
            <CardContent className="relative -mt-10 flex flex-col gap-5 px-6 pb-6">
              <Avatar className="size-20 border-4 border-card shadow-sm">
                <AvatarFallback className="bg-primary text-xl font-semibold text-primary-foreground">{iniciais(currentUser.nome)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-xl font-semibold text-foreground">{currentUser.nome}</h2>
                <Badge variant="secondary" className="w-fit">{roleNames[role]}</Badge>
              </div>
              <Separator />
              <div className="flex flex-col gap-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="flex min-w-0 flex-col gap-1"><span className="text-xs text-muted-foreground">E-mail institucional</span><span className="break-all font-medium text-foreground">{currentUser.email}</span></div>
                </div>
                <div className="flex items-start gap-3">
                  {isAluno ? <Hash className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> : <GraduationCap className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
                  <div className="flex flex-col gap-1"><span className="text-xs text-muted-foreground">{isAluno ? 'Número de matrícula' : 'Registro funcional'}</span><span className="font-medium text-foreground">{currentUser.registro}</span></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 2 — atribuições separadas por tipo de perfil; cada nível só as suas, sem funcionalidades */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><ShieldCheck className="size-5" /></div>
                <div><CardTitle>Atribuições</CardTitle><CardDescription>Atribuições de cada nível; você destacado no seu.</CardDescription></div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {ORDEM_NIVEIS.map((nivel) => <NivelCard key={nivel} role={nivel} ativo={nivel === role} />)}
            </CardContent>
          </Card>
        </div>

        {/* Disciplinas reais (sem mock-data) */}
        <DisciplinasCard role={role} currentUser={{ id: currentUser.id, turmaIds: currentUser.turmaIds }} />

        <p className="flex items-center gap-2 text-xs text-muted-foreground"><ListChecks className="size-3.5" />Informações alinhadas às permissões do sistema.</p>

        <Card>
          <CardContent className="flex flex-col gap-2 p-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-2 font-medium text-foreground"><Mail className="size-4 text-primary" />Suporte</span>
            <span>Em caso de problemas no sistema, contate o suporte: <a className="font-medium text-primary underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></span>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
