'use client'

import * as React from 'react'

import {
  BookOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react'

import { toast } from 'sonner'

import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import { Checkbox } from '@/components/ui/checkbox'

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import {
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

import {
  Field,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'

import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'

import { adminService, toApiId } from '@/lib/services'

import type {
  Curso,
  DisciplinaAdmin,
} from '@/lib/types-admin'

import type { User } from '@/lib/types'

type CursoForm = {
  idLocal: number
  sigla: string
  nome: string
  descricao: string
}

type DisciplinaForm = {
  idLocal: number
  nome: string
  codigo: string
  professorId: string
  alunoIds: string[]
}

function mensagemErro(erro: unknown): string {
  return erro instanceof Error
    ? erro.message
    : 'Erro inesperado.'
}

// Campos individuais de cada disciplina.

interface CamposDisciplinaProps {
  form: DisciplinaForm
  professores: User[]
  alunos: User[]
  salvando: boolean
  atualizar: (patch: Partial<DisciplinaForm>) => void
}

function CamposDisciplina({
  form,
  professores,
  alunos,
  salvando,
  atualizar,
}: CamposDisciplinaProps) {
  const [buscaProfessor, setBuscaProfessor] =
    React.useState('')

  const [buscaAluno, setBuscaAluno] =
    React.useState('')

  const professoresFiltrados = professores.filter(
    (professor) =>
      `${professor.nome} ${professor.registro}`
        .toLocaleLowerCase('pt-BR')
        .includes(
          buscaProfessor.trim().toLocaleLowerCase('pt-BR')
        )
  )

  const alunosFiltrados = alunos.filter((aluno) => {
    const anoMatricula =
      aluno.anoMatricula ??
      (aluno.registro.match(/^\d{4}/)?.[0] ?? '')

    return `${aluno.nome} ${anoMatricula}`
      .toLocaleLowerCase('pt-BR')
      .includes(
        buscaAluno.trim().toLocaleLowerCase('pt-BR')
      )
  })

  function selecionarProfessor(id: string) {
    atualizar({
      professorId: form.professorId === id ? '' : id,
    })
  }

  function selecionarAluno(id: string) {
    atualizar({
      alunoIds: form.alunoIds.includes(id)
        ? form.alunoIds.filter((alunoId) => alunoId !== id)
        : [...form.alunoIds, id],
    })
  }

  return (
    <FieldGroup>
      <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
        <Field>
          <FieldLabel htmlFor={`disciplina-nome-${form.idLocal}`}>
            Nome da disciplina
          </FieldLabel>

          <Input
            id={`disciplina-nome-${form.idLocal}`}
            disabled={salvando}
            value={form.nome}
            onChange={(event) =>
              atualizar({
                nome: event.target.value,
              })
            }
          />
        </Field>

        <Field>
          <FieldLabel htmlFor={`disciplina-codigo-${form.idLocal}`}>
            Código
          </FieldLabel>

          <Input
            id={`disciplina-codigo-${form.idLocal}`}
            disabled={salvando}
            value={form.codigo}
            onChange={(event) =>
              atualizar({
                codigo: event.target.value,
              })
            }
          />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <FieldLabel>Professor(a)</FieldLabel>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              disabled={salvando}
              value={buscaProfessor}
              onChange={(event) =>
                setBuscaProfessor(event.target.value)
              }
              placeholder="Nome ou registro"
              aria-label="Buscar professor por nome ou registro"
              className="pl-9"
            />
          </div>

          <div className="max-h-[35vh] overflow-auto rounded-lg border p-3">
            {professoresFiltrados.length > 0 ? (
              professoresFiltrados.map((professor) => (
                <label
                  key={professor.id}
                  className="flex cursor-pointer items-center gap-3 rounded-md py-2 text-sm hover:bg-muted/60"
                >
                  <Checkbox
                    disabled={salvando}
                    checked={form.professorId === professor.id}
                    onCheckedChange={() =>
                      selecionarProfessor(professor.id)
                    }
                  />

                  <span className="flex min-w-0 flex-col">
                    <span className="font-medium">
                      {professor.nome}
                    </span>

                    <span className="text-xs text-muted-foreground">
                      Registro funcional: {professor.registro}
                    </span>
                  </span>
                </label>
              ))
            ) : (
              <p className="py-3 text-sm text-muted-foreground">
                Nenhum professor encontrado.
              </p>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="self-start"
            disabled={salvando || !form.professorId}
            onClick={() => atualizar({ professorId: '' })}
          >
            Limpar seleção
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          <FieldLabel>Alunos</FieldLabel>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              disabled={salvando}
              value={buscaAluno}
              onChange={(event) =>
                setBuscaAluno(event.target.value)
              }
              placeholder="Nome ou ano de matrícula"
              aria-label="Buscar aluno por nome ou ano de matrícula"
              className="pl-9"
            />
          </div>

          <div className="max-h-[35vh] overflow-auto rounded-lg border p-3">
            {alunosFiltrados.length > 0 ? (
              alunosFiltrados.map((aluno) => (
                <label
                  key={aluno.id}
                  className="flex cursor-pointer items-center gap-3 rounded-md py-2 text-sm hover:bg-muted/60"
                >
                  <Checkbox
                    disabled={salvando}
                    checked={form.alunoIds.includes(aluno.id)}
                    onCheckedChange={() =>
                      selecionarAluno(aluno.id)
                    }
                  />

                  <span className="flex min-w-0 flex-col">
                    <span className="font-medium">
                      {aluno.nome}
                    </span>

                    <span className="text-xs text-muted-foreground">
                      Matrícula: {aluno.registro}
                    </span>
                  </span>
                </label>
              ))
            ) : (
              <p className="py-3 text-sm text-muted-foreground">
                Nenhum aluno encontrado.
              </p>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="self-start"
            disabled={salvando || form.alunoIds.length === 0}
            onClick={() => atualizar({ alunoIds: [] })}
          >
            Limpar seleção
          </Button>

          <span className="text-xs text-muted-foreground">
            {form.alunoIds.length} aluno(s) selecionado(s)
          </span>
        </div>
      </div>
    </FieldGroup>
  )
}

export default function CursosPage() {
  const [cursos, setCursos] =
    React.useState<Curso[]>([])

  const [professores, setProfessores] =
    React.useState<User[]>([])

  const [alunos, setAlunos] =
    React.useState<User[]>([])

  const [carregando, setCarregando] =
    React.useState(true)

  const [erroCursos, setErroCursos] =
    React.useState(false)

  const [estadoDisciplinas, setEstadoDisciplinas] =
    React.useState<'carregando' | 'ok' | 'erro'>('carregando')

  const [estadoVinculos, setEstadoVinculos] =
    React.useState<'carregando' | 'ok' | 'erro'>('carregando')

  const [cursoSelecionado, setCursoSelecionado] =
    React.useState('')

  const [cursoParaExcluir, setCursoParaExcluir] =
    React.useState<Curso | null>(null)

  const [disciplinaParaExcluir, setDisciplinaParaExcluir] =
    React.useState<DisciplinaAdmin | null>(null)

  const [dialog, setDialog] =
    React.useState<'curso' | 'disciplina' | null>(null)

  const [editCurso, setEditCurso] =
    React.useState<Curso | null>(null)

  const [editDisc, setEditDisc] =
    React.useState<DisciplinaAdmin | null>(null)

  const [cursoDoFormulario, setCursoDoFormulario] =
    React.useState('')

  const [cursoForms, setCursoForms] =
    React.useState<CursoForm[]>([])

  const [discForms, setDiscForms] =
    React.useState<DisciplinaForm[]>([])

  const [salvando, setSalvando] =
    React.useState(false)

  const [excluindo, setExcluindo] =
    React.useState(false)

  const proximoId = React.useRef(1)
  const bloqueioSalvar = React.useRef(false)
  const bloqueioExcluir = React.useRef(false)

  // Carregamento dos dados reais da API.

  React.useEffect(() => {
    let ativo = true

    async function carregarCursos() {
      let listaCursos: Curso[]

      try {
        listaCursos = await adminService.listarCursos()

        if (!ativo) return

        setCursos(listaCursos)
        setCursoSelecionado(listaCursos[0]?.id ?? '')
      } catch (erro) {
        if (ativo) {
          setErroCursos(true)
          setEstadoDisciplinas('erro')
          toast.error(mensagemErro(erro))
        }

        return
      } finally {
        if (ativo) setCarregando(false)
      }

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
      } catch (erro) {
        if (ativo) {
          setEstadoDisciplinas('erro')
          toast.error(mensagemErro(erro))
        }
      }
    }

    async function carregarVinculos() {
      try {
        const [listaProfessores, listaAlunos] =
          await Promise.all([
            adminService.listarProfessores(),
            adminService.listarAlunos(),
          ])

        if (ativo) {
          setProfessores(listaProfessores)
          setAlunos(listaAlunos)
          setEstadoVinculos('ok')
        }
      } catch (erro) {
        if (ativo) {
          setEstadoVinculos('erro')
          toast.error(mensagemErro(erro))
        }
      }
    }

    void carregarCursos()
    void carregarVinculos()

    return () => {
      ativo = false
    }
  }, [])

  const curso =
    cursos.find((item) => item.id === cursoSelecionado) ??
    cursos[0]

  const cursoEmEdicao = cursos.find(
    (item) => item.id === cursoDoFormulario
  )

  // Criação dos formulários.

  function cursoVazio(): CursoForm {
    return {
      idLocal: proximoId.current++,
      sigla: '',
      nome: '',
      descricao: '',
    }
  }

  function disciplinaVazia(): DisciplinaForm {
    return {
      idLocal: proximoId.current++,
      nome: '',
      codigo: '',
      professorId: '',
      alunoIds: [],
    }
  }

  function novoCurso() {
    setEditCurso(null)
    setCursoForms([cursoVazio()])
    setDialog('curso')
  }

  function novaDisciplina() {
    if (!curso) return

    setEditDisc(null)
    setCursoDoFormulario(curso.id)

    setDiscForms([
      disciplinaVazia(),
    ])

    setDialog('disciplina')
  }

  function adicionarCurso() {
    const novo = cursoVazio()

    setCursoForms((anterior) => [
      ...anterior,
      novo,
    ])
  }

  function adicionarDisciplina() {
    const nova = disciplinaVazia()

    setDiscForms((anterior) => [
      ...anterior,
      nova,
    ])
  }

  function removerCursoForm(idLocal: number) {
    setCursoForms((anterior) =>
      anterior.length === 1
        ? anterior
        : anterior.filter(
            (form) => form.idLocal !== idLocal
          )
    )
  }

  function removerDisciplinaForm(idLocal: number) {
    setDiscForms((anterior) =>
      anterior.length === 1
        ? anterior
        : anterior.filter(
            (form) => form.idLocal !== idLocal
          )
    )
  }

  function atualizarCursoForm(
    idLocal: number,
    patch: Partial<CursoForm>
  ) {
    setCursoForms((anterior) =>
      anterior.map((form) =>
        form.idLocal === idLocal
          ? { ...form, ...patch }
          : form
      )
    )
  }

  function atualizarDisciplinaForm(
    idLocal: number,
    patch: Partial<DisciplinaForm>
  ) {
    setDiscForms((anterior) =>
      anterior.map((form) =>
        form.idLocal === idLocal
          ? { ...form, ...patch }
          : form
      )
    )
  }

  // Edição individual.

  function editarCurso(item: Curso) {
    setEditCurso(item)

    setCursoForms([
      {
        idLocal: proximoId.current++,
        sigla: item.sigla,
        nome: item.nome,
        descricao: item.descricao,
      },
    ])

    setDialog('curso')
  }

  function editarDisciplina(item: DisciplinaAdmin) {
    setEditDisc(item)
    setCursoDoFormulario(item.cursoId)

    setDiscForms([
      {
        idLocal: proximoId.current++,
        nome: item.nome,
        codigo: item.codigo,
        professorId: item.professorId ?? '',
        alunoIds: [...item.alunoIds],
      },
    ])

    setDialog('disciplina')
  }

  // Cadastro múltiplo e edição de cursos.

  async function salvarCurso() {
    if (
      bloqueioSalvar.current ||
      cursoForms.length === 0
    ) return

    if (
      cursoForms.some(
        (form) =>
          !form.sigla.trim() ||
          !form.nome.trim()
      )
    ) {
      toast.error(
        'Informe a sigla e o nome de todos os cursos.'
      )

      return
    }

    bloqueioSalvar.current = true
    setSalvando(true)

    const falhas: CursoForm[] = []
    let total = 0

    try {
      for (const form of cursoForms) {
        const payload = {
          sigla: form.sigla.trim().toUpperCase(),
          nome: form.nome.trim(),
          descricao: form.descricao.trim(),
        }

        try {
          const salvo = editCurso
            ? await adminService.editarCurso(
                editCurso.id,
                payload
              )
            : await adminService.cadastrarCurso(payload)

          setCursos((anterior) =>
            editCurso
              ? anterior.map((item) =>
                  item.id === editCurso.id
                    ? {
                        ...salvo,
                        disciplinas: item.disciplinas,
                      }
                    : item
                )
              : [
                  ...anterior,
                  {
                    ...salvo,
                    disciplinas: [],
                  },
                ]
          )

          setCursoSelecionado(
            (anterior) => anterior || salvo.id
          )

          total++
        } catch (erro) {
          falhas.push(form)

          toast.error(
            `${form.nome}: ${mensagemErro(erro)}`
          )
        }
      }

      if (total > 0) {
        toast.success(
          editCurso
            ? 'Curso atualizado.'
            : `${total} curso(s) cadastrado(s).`
        )
      }

      if (falhas.length > 0) {
        setCursoForms(falhas)
      } else {
        setDialog(null)
      }
    } finally {
      bloqueioSalvar.current = false
      setSalvando(false)
    }
  }

  // Cadastro múltiplo e edição de disciplinas.

  async function salvarDisciplina() {
    if (
      bloqueioSalvar.current ||
      !cursoEmEdicao ||
      discForms.length === 0
    ) return

    if (
      discForms.some(
        (form) =>
          !form.nome.trim() ||
          !form.codigo.trim()
      )
    ) {
      toast.error(
        'Informe o nome e o código de todas as disciplinas.'
      )

      return
    }

    bloqueioSalvar.current = true
    setSalvando(true)

    const falhas: DisciplinaForm[] = []
    let total = 0

    try {
      for (const form of discForms) {
        try {
          const payload = {
            cursoId: toApiId(cursoEmEdicao.id),

            professorId: form.professorId
              ? toApiId(form.professorId)
              : null,

            nome: form.nome.trim(),

            codigo: form.codigo.trim().toUpperCase(),

            alunoIds: form.alunoIds.map(toApiId),
          }

          const salva = editDisc
            ? await adminService.editarDisciplina(
                editDisc.id,
                payload
              )
            : await adminService.cadastrarDisciplina(payload)

          setCursos((anterior) =>
            anterior.map((item) =>
              item.id !== salva.cursoId
                ? item
                : {
                    ...item,

                    disciplinas: editDisc
                      ? item.disciplinas.map(
                          (disciplina) =>
                            disciplina.id === salva.id
                              ? salva
                              : disciplina
                        )
                      : [
                          ...item.disciplinas,
                          salva,
                        ],
                  }
            )
          )

          total++
        } catch (erro) {
          falhas.push(form)

          toast.error(
            `${form.nome}: ${mensagemErro(erro)}`
          )
        }
      }

      if (total > 0) {
        toast.success(
          editDisc
            ? 'Disciplina atualizada.'
            : `${total} disciplina(s) cadastrada(s).`
        )
      }

      if (falhas.length > 0) {
        setDiscForms(falhas)
      } else {
        setDialog(null)
      }
    } finally {
      bloqueioSalvar.current = false
      setSalvando(false)
    }
  }

  // Exclusão de curso.

  async function excluirCurso() {
    if (
      !cursoParaExcluir ||
      bloqueioExcluir.current
    ) return

    const id = cursoParaExcluir.id

    bloqueioExcluir.current = true
    setExcluindo(true)

    try {
      await adminService.excluirCurso(id)

      const restante = cursos.filter(
        (item) => item.id !== id
      )

      setCursos(restante)

      if (cursoSelecionado === id) {
        setCursoSelecionado(restante[0]?.id ?? '')
      }

      toast.success('Curso removido.')
    } catch (erro) {
      toast.error(mensagemErro(erro))
    } finally {
      bloqueioExcluir.current = false
      setExcluindo(false)
      setCursoParaExcluir(null)
    }
  }

  // Exclusão de disciplina após confirmação.

  async function excluirDisciplina() {
    if (
      !disciplinaParaExcluir ||
      bloqueioExcluir.current
    ) return

    const { id, cursoId } = disciplinaParaExcluir

    bloqueioExcluir.current = true
    setExcluindo(true)

    try {
      await adminService.excluirDisciplina(id)

      setCursos((anterior) =>
        anterior.map((item) =>
          item.id === cursoId
            ? {
                ...item,

                disciplinas: item.disciplinas.filter(
                  (disciplina) => disciplina.id !== id
                ),
              }
            : item
        )
      )

      toast.success('Disciplina removida.')
    } catch (erro) {
      toast.error(mensagemErro(erro))
    } finally {
      bloqueioExcluir.current = false
      setExcluindo(false)
      setDisciplinaParaExcluir(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Cursos e disciplinas"
        description="Organize a hierarquia acadêmica e mantenha os vínculos de professores e alunos."
      >
        <Button
          disabled={
            carregando ||
            erroCursos ||
            estadoDisciplinas === 'carregando'
          }
          onClick={novoCurso}
        >
          <Plus data-icon="inline-start" />
          Criar curso
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Cursos
            </CardTitle>

            <CardDescription>
              {carregando
                ? 'Consultando cursos…'
                : erroCursos
                  ? 'Cursos indisponíveis'
                  : `${cursos.length} cursos cadastrados`}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-2">
            {carregando ? (
              <p className="text-sm text-muted-foreground">
                Carregando…
              </p>
            ) : erroCursos ? (
              <p className="text-sm text-destructive">
                Não foi possível carregar os cursos.
              </p>
            ) : cursos.length === 0 ? (
              <Empty className="py-8">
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
              cursos.map((item) => (
                <button
                  key={item.id}
                  onClick={() =>
                    setCursoSelecionado(item.id)
                  }
                  className={`flex flex-col gap-1 rounded-lg border p-3 text-left transition-colors ${
                    item.id === curso?.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:bg-muted/50'
                  }`}
                >
                  <span className="font-medium">
                    {item.nome}
                  </span>

                  <Badge variant="outline">
                    {item.sigla}
                  </Badge>

                  <span className="text-xs text-muted-foreground">
                    {estadoDisciplinas === 'ok'
                      ? `${item.disciplinas.length} disciplinas`
                      : estadoDisciplinas === 'carregando'
                        ? 'Carregando disciplinas…'
                        : 'Vínculos indisponíveis'}
                  </span>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        {curso && (
          <Card>
            <CardHeader className="flex-row items-start justify-between">
              <div>
                <CardTitle>
                  {curso.sigla} — {curso.nome}
                </CardTitle>

                <CardDescription>
                  {curso.descricao}
                </CardDescription>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={estadoDisciplinas === 'carregando'}
                  onClick={() =>
                    setCursoParaExcluir(curso)
                  }
                >
                  <Trash2 data-icon="inline-start" />

                  Excluir curso
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={estadoDisciplinas === 'carregando'}
                  onClick={() => editarCurso(curso)}
                >
                  <Pencil data-icon="inline-start" />

                  Editar curso
                </Button>
              </div>
            </CardHeader>

            <CardContent
              id="disciplinas"
              className="flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <BookOpen />

                  {estadoDisciplinas === 'ok'
                    ? `${curso.disciplinas.length} disciplinas vinculadas`
                    : 'Disciplinas'}
                </div>

                <Button
                  size="sm"
                  disabled={
                    estadoDisciplinas !== 'ok' ||
                    estadoVinculos !== 'ok'
                  }
                  onClick={novaDisciplina}
                >
                  <Plus data-icon="inline-start" />

                  Criar disciplina
                </Button>
              </div>

              <Separator />

              {estadoVinculos === 'erro' && (
                <p className="text-sm text-destructive">
                  Não foi possível carregar professores e alunos.
                  Atualize a página para tentar novamente.
                </p>
              )}

              {estadoDisciplinas !== 'ok' ? (
                <p className="text-sm text-muted-foreground">
                  {estadoDisciplinas === 'carregando'
                    ? 'Carregando disciplinas…'
                    : 'Não foi possível carregar as disciplinas.'}
                </p>
              ) : curso.disciplinas.length === 0 ? (
                <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                  Nenhuma disciplina cadastrada neste curso.
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {curso.disciplinas.map((disciplina) => (
                    <div
                      key={disciplina.id}
                      className="rounded-xl border p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Badge variant="outline">
                            {disciplina.codigo}
                          </Badge>

                          <h3 className="mt-2 font-semibold">
                            {disciplina.nome}
                          </h3>
                        </div>

                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={estadoVinculos !== 'ok'}
                            onClick={() =>
                              editarDisciplina(disciplina)
                            }
                            aria-label={`Editar ${disciplina.nome}`}
                          >
                            <Pencil />
                          </Button>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setDisciplinaParaExcluir(
                                disciplina
                              )
                            }
                            aria-label={`Excluir ${disciplina.nome}`}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
                        <Badge variant="secondary">
                          <Users data-icon="inline-start" />

                          {disciplina.alunoIds.length} alunos
                        </Badge>

                        <Badge variant="secondary">
                          {disciplina.professorId
                            ? '1 professor(a)'
                            : 'Sem professor(a)'}
                        </Badge>
                      </div>

                      <p className="mt-3 text-xs text-muted-foreground">
                        {disciplina.professorNome ||
                          'Sem professor(a) atribuído'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Confirmação de exclusão de curso */}

      <AlertDialog
        open={cursoParaExcluir !== null}
        onOpenChange={(open) => {
          if (!open && !bloqueioExcluir.current) {
            setCursoParaExcluir(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Excluir {cursoParaExcluir?.nome}?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Esta ação removerá o curso se ele não tiver
              disciplinas vinculadas.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={excluindo}>
              Cancelar
            </AlertDialogCancel>

            <AlertDialogAction
              disabled={excluindo}
              onClick={excluirCurso}
              variant="destructive"
            >
              <Trash2 data-icon="inline-start" />

              {excluindo ? 'Excluindo…' : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmação de exclusão de disciplina */}

      <AlertDialog
        open={disciplinaParaExcluir !== null}
        onOpenChange={(open) => {
          if (!open && !bloqueioExcluir.current) {
            setDisciplinaParaExcluir(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Excluir {disciplinaParaExcluir?.nome}?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Tem certeza de que deseja excluir esta
              disciplina? Esta ação não poderá ser desfeita.
              Disciplinas com seminários vinculados não
              podem ser excluídas.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={excluindo}>
              Cancelar
            </AlertDialogCancel>

            <AlertDialogAction
              disabled={excluindo}
              onClick={excluirDisciplina}
              variant="destructive"
            >
              <Trash2 data-icon="inline-start" />

              {excluindo ? 'Excluindo…' : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modal de cadastro e edição */}

      <Dialog
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open && !bloqueioSalvar.current) {
            setDialog(null)
          }
        }}
      >
        <DialogContent
          className={`max-h-[calc(100vh-2rem)] max-w-[calc(100%-2rem)] overflow-y-auto ${
            dialog === 'disciplina'
              ? 'sm:max-w-4xl'
              : 'sm:max-w-xl'
          }`}
        >
          <DialogHeader>
            <DialogTitle>
              {dialog === 'curso'
                ? editCurso
                  ? 'Editar curso'
                  : 'Criar curso'
                : editDisc
                  ? 'Editar disciplina'
                  : 'Criar disciplina'}
            </DialogTitle>

            <DialogDescription>
              {dialog === 'curso'
                ? 'Preencha os dados cadastrais do curso.'
                : `Curso: ${cursoEmEdicao?.nome ?? ''}. Selecione os vínculos de cada disciplina.`}
            </DialogDescription>
          </DialogHeader>

          {dialog === 'curso' ? (
            <>
              {cursoForms.map((form, index) => (
                <fieldset
                  key={form.idLocal}
                  disabled={salvando}
                  className="rounded-lg border p-4"
                >
                  {!editCurso && (
                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-semibold">
                        Curso {index + 1}
                      </span>

                      {cursoForms.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remover curso ${index + 1}`}
                          onClick={() =>
                            removerCursoForm(form.idLocal)
                          }
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                  )}

                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor={`sigla-${form.idLocal}`}>
                        Sigla
                      </FieldLabel>

                      <Input
                        id={`sigla-${form.idLocal}`}
                        value={form.sigla}
                        onChange={(event) =>
                          atualizarCursoForm(form.idLocal, {
                            sigla: event.target.value,
                          })
                        }
                        placeholder="Ex.: TSI"
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`curso-nome-${form.idLocal}`}>
                        Nome do curso
                      </FieldLabel>

                      <Input
                        id={`curso-nome-${form.idLocal}`}
                        value={form.nome}
                        onChange={(event) =>
                          atualizarCursoForm(form.idLocal, {
                            nome: event.target.value,
                          })
                        }
                        placeholder="Ex.: Sistemas para Internet"
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor={`descricao-${form.idLocal}`}>
                        Descrição
                      </FieldLabel>

                      <Input
                        id={`descricao-${form.idLocal}`}
                        value={form.descricao}
                        onChange={(event) =>
                          atualizarCursoForm(form.idLocal, {
                            descricao: event.target.value,
                          })
                        }
                        placeholder="Descrição breve"
                      />
                    </Field>
                  </FieldGroup>
                </fieldset>
              ))}

              {!editCurso && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={salvando}
                  onClick={adicionarCurso}
                >
                  <Plus data-icon="inline-start" />

                  Adicionar outro curso
                </Button>
              )}
            </>
          ) : (
            <>
              {discForms.map((form, index) => (
                <fieldset
                  key={form.idLocal}
                  disabled={salvando}
                  className="rounded-lg border p-4"
                >
                  {!editDisc && (
                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-semibold">
                        Disciplina {index + 1}
                      </span>

                      {discForms.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Remover disciplina ${index + 1}`}
                          onClick={() =>
                            removerDisciplinaForm(form.idLocal)
                          }
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                  )}

                  <CamposDisciplina
                    form={form}
                    professores={professores}
                    alunos={alunos}
                    salvando={salvando}
                    atualizar={(patch) =>
                      atualizarDisciplinaForm(
                        form.idLocal,
                        patch
                      )
                    }
                  />
                </fieldset>
              ))}

              {!editDisc && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={salvando}
                  onClick={adicionarDisciplina}
                >
                  <Plus data-icon="inline-start" />

                  Adicionar outra disciplina
                </Button>
              )}
            </>
          )}

          <DialogFooter>
            <DialogClose
              render={
                <Button
                  variant="outline"
                  disabled={salvando}
                >
                  Cancelar
                </Button>
              }
            />

            <Button
              disabled={salvando}
              onClick={
                dialog === 'curso'
                  ? salvarCurso
                  : salvarDisciplina
              }
            >
              {salvando
                ? 'Salvando…'
                : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}