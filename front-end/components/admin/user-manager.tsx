'use client'

import * as React from 'react'

import {
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react'

import { toast } from 'sonner'

import { useApp } from '@/lib/app-context'
import type { Role, User } from '@/lib/types'

import { PageHeader } from '@/components/page-header'

import {
  Avatar,
  AvatarFallback,
} from '@/components/ui/avatar'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import {
  Field,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'

import { Input } from '@/components/ui/input'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import {
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

// Habilitar somente após concluir a integração
// do status com a autenticação e as listagens.

const EXCLUSAO_HABILITADA = true

interface Props {
  role: Extract<
    Role,
    'aluno' | 'professor' | 'coordenador'
  >
}

const copy = {

  aluno: {
    title: 'Alunos',

    description:
      'Cadastre e gerencie os alunos vinculados às disciplinas da instituição.',

    singular: 'aluno',
    registroLabel: 'Matrícula',
    addLabel: 'Criar aluno',
  },

  professor: {
    title: 'Professores',

    description:
      'Cadastre e gerencie os professores e seus vínculos com as disciplinas.',

    singular: 'professor',
    registroLabel: 'Registro',
    addLabel: 'Criar professor',
  },

  coordenador: {
    title: 'Administradores',

    description:
      'Cadastre os administradores do sistema.',

    singular: 'administrador',
    registroLabel: 'Registro',
    addLabel: 'Criar administrador',
  },

} as const

type FormState = {
  idLocal: number
  nome: string
  email: string
  registro: string
  anoMatricula: string
  semestreEntrada: '1' | '2'
}

function formularioVazio(
  idLocal: number
): FormState {
  return {
    idLocal,
    nome: '',
    email: '',
    registro: '',
    anoMatricula: '2026',
    semestreEntrada: '1',
  }
}

function iniciais(nome: string): string {

  const partes = nome.trim().split(/\s+/)

  return (
    (partes[0]?.[0] ?? '') +
    (partes[partes.length - 1]?.[0] ?? '')
  )
}

export function UserManager({ role }: Props) {

  const {
    usuarios,
    carregandoUsuarios,
    addUsuario,
    updateUsuario,
    removeUsuario,
  } = useApp()

  const [busca, setBusca] =
    React.useState('')

  const [dialog, setDialog] =
    React.useState<'novo' | 'editar' | null>(null)

  const [editing, setEditing] =
    React.useState<User | null>(null)

  const [forms, setForms] =
    React.useState<FormState[]>([
      formularioVazio(0),
    ])

  const [salvando, setSalvando] =
    React.useState(false)

  // ==========================================
  // ESTADOS DA EXCLUSÃO
  // ==========================================

  const [
    usuarioParaExcluir,
    setUsuarioParaExcluir,
  ] = React.useState<User | null>(null)

  const [excluindo, setExcluindo] =
    React.useState(false)

  const proximoId = React.useRef(1)

  const bloqueio = React.useRef(false)

  const bloqueioExclusao = React.useRef(false)

  const c = copy[role]

  // Cadastro múltiplo somente para alunos
  // e professores.

  const multiplo =
    dialog === 'novo' &&
    role !== 'coordenador'

  const usuariosDaFuncao = usuarios.filter(
    (usuario) => usuario.role === role
  )

  const lista = usuariosDaFuncao.filter(
    (usuario) =>
      `${usuario.nome} ${usuario.email} ${usuario.registro}`
        .toLowerCase()
        .includes(busca.toLowerCase())
  )

  // ==========================================
  // NOVO CADASTRO
  // ==========================================

  function novoCadastro() {

    setEditing(null)

    setForms([
      formularioVazio(proximoId.current++),
    ])

    setDialog('novo')
  }

  // ==========================================
  // ADICIONAR FORMULÁRIO
  // ==========================================

  function adicionarFormulario() {

    const novo =
      formularioVazio(proximoId.current++)

    setForms((anterior) => [
      ...anterior,
      novo,
    ])
  }

  // ==========================================
  // REMOVER FORMULÁRIO
  // ==========================================

  function removerFormulario(
    idLocal: number
  ) {

    setForms((anterior) => {

      if (anterior.length === 1) {
        return anterior
      }

      return anterior.filter(
        (form) => form.idLocal !== idLocal
      )
    })
  }

  // ==========================================
  // ATUALIZAR FORMULÁRIO
  // ==========================================

  function atualizarFormulario(
    idLocal: number,
    patch: Partial<FormState>
  ) {

    setForms((anterior) =>
      anterior.map((form) =>
        form.idLocal === idLocal

          ? {
              ...form,
              ...patch,
            }

          : form
      )
    )
  }

  // ==========================================
  // EDITAR USUÁRIO
  // ==========================================

  function openEdit(user: User) {

    setEditing(user)

    setForms([
      {
        idLocal: proximoId.current++,

        nome: user.nome,

        email: user.email,

        registro: user.registro,

        anoMatricula: String(
          user.anoMatricula ?? 2026
        ),

        semestreEntrada:
          user.semestreEntrada ?? '1',
      },
    ])

    setDialog('editar')
  }

  // ==========================================
  // SALVAR CADASTRO OU EDIÇÃO
  // ==========================================

  async function save() {

    if (bloqueio.current || !dialog) {
      return
    }

    // Validação dos campos obrigatórios.

    for (const [index, form] of forms.entries()) {

      if (
        !form.nome.trim() ||
        !form.email.trim() ||
        !form.registro.trim()
      ) {

        toast.error(
          `Registro ${index + 1}: preencha todos os campos obrigatórios.`
        )

        return
      }

      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          form.email.trim()
        )
      ) {

        toast.error(
          `Registro ${index + 1}: informe um e-mail válido.`
        )

        return
      }

      if (
        role === 'aluno' &&
        (
          !Number.isInteger(
            Number(form.anoMatricula)
          ) ||
          Number(form.anoMatricula) < 2000
        )
      ) {

        toast.error(
          `Registro ${index + 1}: informe um ano de matrícula válido.`
        )

        return
      }
    }

    bloqueio.current = true

    setSalvando(true)

    const falhas: FormState[] = []

    let totalCadastrados = 0

    try {

      for (const form of forms) {

        const patch = {

          nome: form.nome.trim(),

          email: form.email.trim(),

          registro: form.registro.trim(),

          ...(role === 'aluno'

            ? {
                anoMatricula:
                  Number(form.anoMatricula),

                semestreEntrada:
                  form.semestreEntrada,
              }

            : {}),
        }

        try {

          if (
            dialog === 'editar' &&
            editing
          ) {

            await updateUsuario(
              editing.id,
              patch
            )

          } else {

            await addUsuario({
              ...patch,
              role,
              turmaIds: [],
            })
          }

          totalCadastrados++

        } catch {

          // Mantém somente os registros
          // que apresentaram erro.

          falhas.push(form)
        }
      }

      if (falhas.length > 0) {

        setForms(falhas)

        if (totalCadastrados > 0) {

          toast.success(
            `${totalCadastrados} registro(s) salvo(s). Corrija os restantes.`
          )
        }

        return
      }

      toast.success(
        dialog === 'editar'

          ? 'Registro atualizado com sucesso.'

          : `${totalCadastrados} registro(s) cadastrado(s) com sucesso.`
      )

      setDialog(null)

      setEditing(null)

      setForms([
        formularioVazio(proximoId.current++),
      ])

    } finally {

      bloqueio.current = false

      setSalvando(false)
    }
  }

  // ==========================================
  // CONFIRMAR EXCLUSÃO
  // ==========================================

  async function confirmarExclusao() {

    if (
      !EXCLUSAO_HABILITADA ||
      !usuarioParaExcluir ||
      bloqueioExclusao.current
    ) {
      return
    }

    bloqueioExclusao.current = true

    setExcluindo(true)

    try {

      await removeUsuario(
        usuarioParaExcluir.id
      )

      const nomePerfil =
        c.singular.charAt(0).toUpperCase() +
        c.singular.slice(1)

      toast.success(
        `${nomePerfil} removido com sucesso.`
      )

      setUsuarioParaExcluir(null)

    } catch (erro) {

      toast.error(

        erro instanceof Error

          ? erro.message

          : 'Não foi possível excluir o usuário.'
      )

    } finally {

      bloqueioExclusao.current = false

      setExcluindo(false)
    }
  }

  return (
    <>

      {/* CABEÇALHO */}

      <PageHeader
        title={c.title}
        description={c.description}
      >

        <Button
          disabled={carregandoUsuarios}
          onClick={novoCadastro}
        >

          <Plus data-icon="inline-start" />

          {c.addLabel}

        </Button>

      </PageHeader>

      {/* CAMPO DE BUSCA */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div className="relative max-w-sm flex-1">

          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={busca}

            onChange={(event) =>
              setBusca(event.target.value)
            }

            placeholder={`Buscar ${c.singular}…`}

            className="pl-9"
          />

        </div>

      </div>

      {/* LISTAGEM DE USUÁRIOS */}

      <Card className="overflow-hidden py-0">

        {lista.length === 0 ? (

          <Empty className="py-12">

            <EmptyMedia variant="icon">

              {usuariosDaFuncao.length === 0

                ? <Users />

                : <Search />}

            </EmptyMedia>

            <EmptyTitle>

              {carregandoUsuarios

                ? 'Carregando…'

                : usuariosDaFuncao.length === 0

                  ? `Nenhum ${c.singular} cadastrado`

                  : 'Nenhum resultado'}

            </EmptyTitle>

            <EmptyDescription>

              {carregandoUsuarios

                ? 'Consultando a API…'

                : usuariosDaFuncao.length === 0

                  ? `Nenhum ${c.singular} cadastrado na lista.`

                  : `Nenhum ${c.singular} corresponde à busca atual.`}

            </EmptyDescription>

          </Empty>

        ) : (

          <div className="overflow-x-auto">

            <Table>

              <TableHeader>

                <TableRow>

                  <TableHead className="pl-6">

                    Nome

                  </TableHead>

                  <TableHead className="hidden md:table-cell">

                    {c.registroLabel}

                  </TableHead>

                  {role === 'aluno' && (

                    <TableHead className="hidden lg:table-cell">

                      Entrada

                    </TableHead>

                  )}

                  <TableHead className="w-24 pr-6 text-right">

                    Ações

                  </TableHead>

                </TableRow>

              </TableHeader>

              <TableBody>

                {lista.map((usuario) => (

                  <TableRow key={usuario.id}>

                    <TableCell className="pl-6">

                      <div className="flex items-center gap-3">

                        <Avatar className="size-9">

                          <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">

                            {iniciais(usuario.nome)}

                          </AvatarFallback>

                        </Avatar>

                        <div className="flex flex-col leading-tight">

                          <span className="font-medium text-foreground">

                            {usuario.nome}

                          </span>

                          <span className="text-xs text-muted-foreground">

                            {usuario.email}

                          </span>

                        </div>

                      </div>

                    </TableCell>

                    <TableCell className="hidden font-mono text-sm text-muted-foreground md:table-cell">

                      {usuario.registro}

                    </TableCell>

                    {role === 'aluno' && (

                      <TableCell className="hidden lg:table-cell">

                        <Badge
                          variant="secondary"
                          className="font-normal"
                        >

                          {usuario.anoMatricula ?? 2026}.

                          {usuario.semestreEntrada ?? '1'}

                        </Badge>

                      </TableCell>

                    )}

                    {/* MENU DE AÇÕES */}

                    <TableCell className="pr-6 text-right">

                      <div className="flex justify-end">

                        <DropdownMenu>

                          <DropdownMenuTrigger

                            render={

                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8"
                              >

                                <MoreHorizontal />

                                <span className="sr-only">

                                  Abrir ações

                                </span>

                              </Button>

                            }
                          />

                          <DropdownMenuContent align="end">

                            <DropdownMenuGroup>

                              {/* BOTÃO EDITAR */}

                              <DropdownMenuItem

                                onClick={() =>
                                  openEdit(usuario)
                                }
                              >

                                <Pencil />

                                Editar

                              </DropdownMenuItem>

                              {/* BOTÃO EXCLUIR */}

                              {role !== 'coordenador' && (

                                <DropdownMenuItem

                                  disabled={
                                    !EXCLUSAO_HABILITADA ||
                                    excluindo
                                  }

                                  className="text-destructive focus:text-destructive"

                                  onClick={() =>
                                    setUsuarioParaExcluir(
                                      usuario
                                    )
                                  }
                                >

                                  <Trash2 />

                                  Excluir

                                </DropdownMenuItem>

                              )}

                            </DropdownMenuGroup>

                          </DropdownMenuContent>

                        </DropdownMenu>

                      </div>

                    </TableCell>

                  </TableRow>

                ))}

              </TableBody>

            </Table>

          </div>

        )}

      </Card>

      {/* MODAL DE CADASTRO E EDIÇÃO */}

      <Dialog

        open={dialog !== null}

        onOpenChange={(open) => {

          if (
            !open &&
            !bloqueio.current
          ) {

            setDialog(null)
          }
        }}
      >

        <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-xl">

          <DialogHeader>

            <DialogTitle>

              {dialog === 'editar'

                ? `Editar ${c.singular}`

                : c.addLabel}

            </DialogTitle>

            <DialogDescription>

              {dialog === 'editar'

                ? 'Atualize os dados cadastrais do registro.'

                : 'Preencha os dados cadastrais.'}

            </DialogDescription>

          </DialogHeader>

          {/* FORMULÁRIOS DINÂMICOS */}

          {forms.map((form, index) => (

            <fieldset

              key={form.idLocal}

              disabled={salvando}

              className="rounded-lg border p-4"
            >

              {multiplo && (

                <div className="mb-4 flex items-center justify-between">

                  <span className="font-semibold capitalize">

                    {c.singular} {index + 1}

                  </span>

                  {forms.length > 1 && (

                    <Button

                      type="button"

                      variant="ghost"

                      size="icon"

                      disabled={salvando}

                      aria-label={`Remover ${c.singular} ${index + 1}`}

                      onClick={() =>
                        removerFormulario(form.idLocal)
                      }
                    >

                      <Trash2 />

                    </Button>

                  )}

                </div>

              )}

              <FieldGroup>

                {/* NOME */}

                <Field>

                  <FieldLabel
                    htmlFor={`nome-${form.idLocal}`}
                  >

                    Nome completo

                  </FieldLabel>

                  <Input

                    id={`nome-${form.idLocal}`}

                    value={form.nome}

                    onChange={(event) =>
                      atualizarFormulario(
                        form.idLocal,
                        {
                          nome: event.target.value,
                        }
                      )
                    }
                  />

                </Field>

                {/* E-MAIL */}

                <Field>

                  <FieldLabel
                    htmlFor={`email-${form.idLocal}`}
                  >

                    E-mail

                  </FieldLabel>

                  <Input

                    id={`email-${form.idLocal}`}

                    type="email"

                    value={form.email}

                    onChange={(event) =>
                      atualizarFormulario(
                        form.idLocal,
                        {
                          email: event.target.value,
                        }
                      )
                    }
                  />

                </Field>

                {/* MATRÍCULA OU REGISTRO */}

                <Field>

                  <FieldLabel
                    htmlFor={`registro-${form.idLocal}`}
                  >

                    {c.registroLabel}

                  </FieldLabel>

                  <Input

                    id={`registro-${form.idLocal}`}

                    value={form.registro}

                    onChange={(event) =>
                      atualizarFormulario(
                        form.idLocal,
                        {
                          registro: event.target.value,
                        }
                      )
                    }
                  />

                </Field>

                {/* CAMPOS EXCLUSIVOS DO ALUNO */}

                {role === 'aluno' && (

                  <div className="grid grid-cols-2 gap-3">

                    <Field>

                      <FieldLabel
                        htmlFor={`ano-${form.idLocal}`}
                      >

                        Ano de matrícula

                      </FieldLabel>

                      <Input

                        id={`ano-${form.idLocal}`}

                        type="number"

                        min="2000"

                        value={form.anoMatricula}

                        onChange={(event) =>
                          atualizarFormulario(
                            form.idLocal,
                            {
                              anoMatricula:
                                event.target.value,
                            }
                          )
                        }
                      />

                    </Field>

                    <Field>

                      <FieldLabel>

                        Semestre de entrada

                      </FieldLabel>

                      <Select

                        disabled={salvando}

                        value={form.semestreEntrada}

                        onValueChange={(valor) => {

                          if (
                            valor === '1' ||
                            valor === '2'
                          ) {

                            atualizarFormulario(
                              form.idLocal,
                              {
                                semestreEntrada: valor,
                              }
                            )
                          }
                        }}
                      >

                        <SelectTrigger
                          className="w-full"

                          aria-label={`Semestre do aluno ${index + 1}`}
                        >

                          <SelectValue />

                        </SelectTrigger>

                        <SelectContent>

                          <SelectItem value="1">

                            1º semestre

                          </SelectItem>

                          <SelectItem value="2">

                            2º semestre

                          </SelectItem>

                        </SelectContent>

                      </Select>

                    </Field>

                  </div>

                )}

              </FieldGroup>

            </fieldset>

          ))}

          {/* ADICIONAR OUTRO CADASTRO */}

          {multiplo && (

            <Button

              type="button"

              variant="outline"

              disabled={salvando}

              onClick={adicionarFormulario}
            >

              <Plus data-icon="inline-start" />

              Adicionar outro {c.singular}

            </Button>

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

              onClick={save}
            >

              {salvando

                ? 'Salvando…'

                : dialog === 'editar'

                  ? 'Salvar alterações'

                  : forms.length > 1

                    ? `Cadastrar ${forms.length} registros`

                    : 'Cadastrar'}

            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>

      {/* MODAL DE CONFIRMAÇÃO DA EXCLUSÃO */}

      <AlertDialog

        open={usuarioParaExcluir !== null}

        onOpenChange={(open) => {

          if (
            !open &&
            !bloqueioExclusao.current
          ) {

            setUsuarioParaExcluir(null)
          }
        }}
      >

        <AlertDialogContent>

          <AlertDialogHeader>

            <AlertDialogTitle>

              Excluir {usuarioParaExcluir?.nome}?

            </AlertDialogTitle>

            <AlertDialogDescription>

              Tem certeza de que deseja excluir este
              {` ${c.singular}`}?

              O usuário será inativado, mas seu
              histórico acadêmico será preservado.

            </AlertDialogDescription>

          </AlertDialogHeader>

          <AlertDialogFooter>

            <AlertDialogCancel
              disabled={excluindo}
            >

              Cancelar

            </AlertDialogCancel>

            <AlertDialogAction

              variant="destructive"

              disabled={
                excluindo ||
                !EXCLUSAO_HABILITADA
              }

              onClick={confirmarExclusao}
            >

              <Trash2 data-icon="inline-start" />

              {excluindo

                ? 'Excluindo…'

                : 'Excluir'}

            </AlertDialogAction>

          </AlertDialogFooter>

        </AlertDialogContent>

      </AlertDialog>

    </>
  )
}