'use client'

import * as React from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import {
  BookOpen,
  GraduationCap,
  Presentation,
  Users,
} from 'lucide-react'

import { useApp } from '@/lib/app-context'
import { adminService } from '@/lib/services'
import type { Curso } from '@/lib/types-admin'

import { PageHeader } from '@/components/page-header'
import { StatCard } from '@/components/stat-card'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import { Badge } from '@/components/ui/badge'

import {
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

export default function AdminDashboard() {
  const { usuarios, seminarios } = useApp()

  const [cursos, setCursos] = React.useState<Curso[]>([])
  const [carregandoCursos, setCarregandoCursos] = React.useState(true)
  const [erroCursos, setErroCursos] = React.useState(false)

  const [estadoDisciplinas, setEstadoDisciplinas] =
    React.useState<'carregando' | 'ok' | 'erro'>('carregando')

  const nomeUsuario = React.useCallback(
    (id: string) =>
      usuarios.find((usuario) => usuario.id === id)?.nome ?? '—',
    [usuarios]
  )

  React.useEffect(() => {
    let ativo = true

    async function carregarCursos() {
      let listaCursos: Curso[]

      // Carrega os cursos independentemente das disciplinas.

      try {
        listaCursos = await adminService.listarCursos()

        if (!ativo) return

        setCursos(listaCursos)
      } catch (erro) {
        if (ativo) {
          setErroCursos(true)
          setEstadoDisciplinas('erro')

          toast.error(
            erro instanceof Error
              ? erro.message
              : 'Não foi possível carregar os cursos.'
          )
        }

        return
      } finally {
        if (ativo) setCarregandoCursos(false)
      }

      // Carrega as disciplinas de cada curso.

      try {
        const cursosComDisciplinas = await Promise.all(
          listaCursos.map(async (curso) => ({
            ...curso,
            disciplinas: await adminService.listarDisciplinas(
              curso.id
            ),
          }))
        )

        if (ativo) {
          setCursos(cursosComDisciplinas)
          setEstadoDisciplinas('ok')
        }
      } catch {
        if (ativo) {
          setEstadoDisciplinas('erro')
        }
      }
    }

    void carregarCursos()

    return () => {
      ativo = false
    }
  }, [])

  const alunos = usuarios.filter(
    (usuario) => usuario.role === 'aluno'
  )

  const professores = usuarios.filter(
    (usuario) => usuario.role === 'professor'
  )

  const administradores = usuarios.filter(
    (usuario) => usuario.role === 'coordenador'
  )

  return (
    <>
      <PageHeader
        title="Painel da coordenação"
        description="Visão geral dos cursos, usuários e seminários da instituição."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {carregandoCursos || erroCursos ? (
          <Card>
            <CardHeader>
              <CardDescription>Cursos</CardDescription>

              <CardTitle>—</CardTitle>

              <CardDescription>
                {carregandoCursos
                  ? 'Carregando cursos…'
                  : 'Não foi possível consultar os cursos.'}
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <StatCard
            label="Cursos"
            value={cursos.length}
            icon={BookOpen}
            accent="muted"
            hint="Cursos cadastrados"
          />
        )}

        <StatCard
          label="Alunos"
          value={alunos.length}
          icon={Users}
          hint="Cadastros de alunos"
        />

        <StatCard
          label="Professores"
          value={professores.length}
          icon={GraduationCap}
          accent="success"
          hint="Cadastros de professores"
        />

        <StatCard
          label="Administradores"
          value={administradores.length}
          icon={Users}
          hint="Cadastros da coordenação"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Cursos</CardTitle>

            <CardDescription>
              Cursos ativos, disciplinas e professores responsáveis.
            </CardDescription>
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {carregandoCursos ? (
              <p className="col-span-full text-sm text-muted-foreground">
                Carregando cursos…
              </p>
            ) : erroCursos ? (
              <p className="col-span-full text-sm text-destructive">
                Não foi possível carregar os cursos.
              </p>
            ) : cursos.length === 0 ? (
              <Empty className="col-span-full py-8">
                <EmptyMedia variant="icon">
                  <BookOpen />
                </EmptyMedia>

                <EmptyTitle>
                  Nenhum curso cadastrado
                </EmptyTitle>

                <EmptyDescription>
                  Nenhum curso cadastrado no banco de dados.
                </EmptyDescription>
              </Empty>
            ) : (
              cursos.map((curso) => {
                const totalAlunos = new Set(
                  curso.disciplinas.flatMap(
                    (disciplina) => disciplina.alunoIds
                  )
                ).size

                const professoresResponsaveis = Array.from(
                  new Set(
                    curso.disciplinas
                      .map((disciplina) => disciplina.professorNome)
                      .filter(Boolean)
                  )
                )

                return (
                  <div
                    key={curso.id}
                    className="flex flex-col gap-3 rounded-xl border border-border p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <BookOpen className="size-5" />
                        </div>

                        <div className="flex flex-col leading-tight">
                          <span className="font-medium text-foreground">
                            {curso.nome}
                          </span>

                          <span className="text-sm text-muted-foreground">
                            {curso.sigla}

                            {curso.descricao
                              ? ` · ${curso.descricao}`
                              : ''}
                          </span>
                        </div>
                      </div>

                      {estadoDisciplinas === 'ok' && (
                        <Badge
                          variant="secondary"
                          className="shrink-0 font-normal"
                        >
                          {totalAlunos} alunos
                        </Badge>
                      )}
                    </div>

                    {estadoDisciplinas === 'ok' ? (
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline">
                          {curso.disciplinas.length}{' '}
                          {curso.disciplinas.length === 1
                            ? 'disciplina'
                            : 'disciplinas'}
                        </Badge>

                        {professoresResponsaveis.length > 0 && (
                          <div className="flex flex-col gap-1">
                            {professoresResponsaveis.map((nome) => (
                              <Badge
                                key={nome}
                                variant="outline"
                                className="w-fit"
                              >
                                {nome}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        {estadoDisciplinas === 'carregando'
                          ? 'Carregando disciplinas…'
                          : 'Não foi possível carregar os vínculos.'}
                      </p>
                    )}
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Gestão rápida</CardTitle>

            <CardDescription>
              Atalhos de administração.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex w-full flex-col gap-3">
            <Button
              variant="outline"
              nativeButton={false}
              className="h-auto min-h-16 w-full justify-start gap-3 p-4"
              render={<Link href="/admin/cursos" />}
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BookOpen className="size-5" />
              </span>

              <span className="flex flex-col items-start">
                <span className="font-semibold">
                  Gerenciar cursos
                </span>

                <span className="text-xs text-muted-foreground">
                  Cursos e disciplinas
                </span>
              </span>
            </Button>

            <Button
              variant="outline"
              nativeButton={false}
              className="h-auto min-h-16 w-full justify-start gap-3 p-4"
              render={<Link href="/admin/alunos" />}
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Users className="size-5" />
              </span>

              <span className="flex flex-col items-start">
                <span className="font-semibold">
                  Gerenciar alunos
                </span>

                <span className="text-xs text-muted-foreground">
                  Cadastros e matrículas
                </span>
              </span>
            </Button>

            <Button
              variant="outline"
              nativeButton={false}
              className="h-auto min-h-16 w-full justify-start gap-3 p-4"
              render={<Link href="/admin/professores" />}
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <GraduationCap className="size-5" />
              </span>

              <span className="flex flex-col items-start">
                <span className="font-semibold">
                  Gerenciar professores
                </span>

                <span className="text-xs text-muted-foreground">
                  Cadastros e vínculos
                </span>
              </span>
            </Button>

            <Button
              variant="outline"
              nativeButton={false}
              className="h-auto min-h-16 w-full justify-start gap-3 p-4"
              render={<Link href="/admin/administradores" />}
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Users className="size-5" />
              </span>

              <span className="flex flex-col items-start">
                <span className="font-semibold">
                  Gerenciar administradores
                </span>

                <span className="text-xs text-muted-foreground">
                  Cadastros da coordenação
                </span>
              </span>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Seminários recentes</CardTitle>

          <CardDescription>
            Acompanhe o andamento dos seminários dos cursos.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-3">
          {seminarios.length === 0 ? (
            <Empty className="py-8">
              <EmptyMedia variant="icon">
                <Presentation />
              </EmptyMedia>

              <EmptyTitle>
                Nenhum seminário cadastrado
              </EmptyTitle>

              <EmptyDescription>
                Nenhum seminário disponível.
              </EmptyDescription>
            </Empty>
          ) : (
            seminarios.map((seminario) => (
              <div
                key={seminario.id}
                className="flex flex-col gap-2 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col leading-tight">
                  <span className="font-medium text-foreground">
                    {seminario.titulo}
                  </span>

                  <span className="text-sm text-muted-foreground">
                    {seminario.disciplina} ·{' '}
                    {seminario.grupos.length} grupos ·{' '}
                    {nomeUsuario(seminario.professorId)}
                  </span>
                </div>

                <StatusBadge status={seminario.status} />
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </>
  )
}