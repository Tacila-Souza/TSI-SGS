'use client'

import * as React from 'react'
import { MoreHorizontal, Pencil, Plus, Search, Users } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/lib/app-context'
import type { Role, User } from '@/lib/types'
import { PageHeader } from '@/components/page-header'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Empty, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'

interface Props { role: Extract<Role, 'aluno' | 'professor' | 'coordenador'> }

const copy = {
  aluno: { title: 'Alunos', description: 'Cadastre e gerencie os alunos vinculados às disciplinas da instituição.', singular: 'aluno', registroLabel: 'Matrícula', addLabel: 'Criar aluno' },
  professor: { title: 'Professores', description: 'Cadastre e gerencie os professores e seus vínculos com as disciplinas.', singular: 'professor', registroLabel: 'Registro', addLabel: 'Criar professor' },
  coordenador: { title: 'Administradores', description: 'Cadastre os administradores do sistema.', singular: 'administrador', registroLabel: 'Registro', addLabel: 'Criar administrador' },
} as const

type FormState = { nome: string; email: string; registro: string; anoMatricula: string; semestreEntrada: '1' | '2' }
const emptyForm: FormState = { nome: '', email: '', registro: '', anoMatricula: '2026', semestreEntrada: '1' }

function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/)
  return (partes[0]?.[0] ?? '') + (partes[partes.length - 1]?.[0] ?? '')
}

export function UserManager({ role }: Props) {
  const { usuarios, carregandoUsuarios, addUsuario, updateUsuario } = useApp()
  const [busca, setBusca] = React.useState('')
  const [dialog, setDialog] = React.useState<'novo' | 'editar' | null>(null)
  const [editing, setEditing] = React.useState<User | null>(null)
  const [form, setForm] = React.useState<FormState>(emptyForm)
  const c = copy[role]
  const usuariosDaFuncao = usuarios.filter((u) => u.role === role)
  const lista = usuariosDaFuncao.filter((u) => `${u.nome} ${u.email} ${u.registro}`.toLowerCase().includes(busca.toLowerCase()))

  function openEdit(user: User) {
    setEditing(user)
    setForm({ nome: user.nome, email: user.email, registro: user.registro, anoMatricula: String(user.anoMatricula ?? 2026), semestreEntrada: user.semestreEntrada ?? '1' })
    setDialog('editar')
  }

  async function save() {
    if (!form.nome.trim() || !form.email.trim() || !form.registro.trim()) {
      toast.error('Preencha nome, e-mail e matrícula/registro.')
      return
    }
    const patch = {
      nome: form.nome.trim(),
      email: form.email.trim(),
      registro: form.registro.trim(),
      ...(role === 'aluno' ? { anoMatricula: Number(form.anoMatricula) || 2026, semestreEntrada: form.semestreEntrada } : {}),
    }
    try {
      if (dialog === 'editar' && editing) await updateUsuario(editing.id, patch)
      else await addUsuario({ ...patch, role, turmaIds: [] })
      toast.success(dialog === 'editar' ? 'Registro atualizado com sucesso.' : `${c.singular.charAt(0).toUpperCase()}${c.singular.slice(1)} cadastrado com sucesso.`)
      setDialog(null)
      setEditing(null)
      setForm(emptyForm)
    } catch {
      // O contexto já exibiu o erro da API.
    }
  }

  return <>
    <PageHeader title={c.title} description={c.description}>
      <Button onClick={() => { setForm(emptyForm); setDialog('novo') }}><Plus data-icon="inline-start" />{c.addLabel}</Button>
    </PageHeader>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative max-w-sm flex-1"><Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={`Buscar ${c.singular}…`} className="pl-9" /></div>
    </div>
    <Card className="overflow-hidden py-0">
      {lista.length === 0 ? (
        <Empty className="py-12">
          <EmptyMedia variant="icon">{usuariosDaFuncao.length === 0 ? <Users /> : <Search />}</EmptyMedia>
          <EmptyTitle>{carregandoUsuarios ? 'Carregando…' : usuariosDaFuncao.length === 0 ? `Nenhum ${c.singular} cadastrado` : 'Nenhum resultado'}</EmptyTitle>
          <EmptyDescription>{carregandoUsuarios ? 'Consultando a API…' : usuariosDaFuncao.length === 0 ? `Nenhum ${c.singular} cadastrado no banco de dados.` : `Nenhum ${c.singular} corresponde à busca atual.`}</EmptyDescription>
        </Empty>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead className="pl-6">Nome</TableHead><TableHead className="hidden md:table-cell">{c.registroLabel}</TableHead>{role === 'aluno' && <TableHead className="hidden lg:table-cell">Entrada</TableHead>}<TableHead className="w-24 pr-6 text-right">Ações</TableHead>
            </TableRow></TableHeader>
            <TableBody>{lista.map((u) => <TableRow key={u.id}>
              <TableCell className="pl-6"><div className="flex items-center gap-3"><Avatar className="size-9"><AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">{iniciais(u.nome)}</AvatarFallback></Avatar><div className="flex flex-col leading-tight"><span className="font-medium text-foreground">{u.nome}</span><span className="text-xs text-muted-foreground">{u.email}</span></div></div></TableCell>
              <TableCell className="hidden font-mono text-sm text-muted-foreground md:table-cell">{u.registro}</TableCell>
              {role === 'aluno' && <TableCell className="hidden lg:table-cell"><Badge variant="secondary" className="font-normal">{u.anoMatricula ?? 2026}.{u.semestreEntrada ?? '1'}</Badge></TableCell>}
              <TableCell className="pr-6 text-right"><div className="flex justify-end"><DropdownMenu><DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8"><MoreHorizontal /><span className="sr-only">Abrir ações</span></Button>} /><DropdownMenuContent align="end"><DropdownMenuGroup><DropdownMenuItem onClick={() => openEdit(u)}><Pencil />Editar</DropdownMenuItem></DropdownMenuGroup></DropdownMenuContent></DropdownMenu></div></TableCell>
            </TableRow>)}</TableBody>
          </Table>
        </div>
      )}
    </Card>
    <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
      <DialogContent>
        <DialogHeader><DialogTitle>{dialog === 'editar' ? `Editar ${c.singular}` : c.addLabel}</DialogTitle><DialogDescription>Atualize os dados cadastrais do registro.</DialogDescription></DialogHeader>
        <FieldGroup>
          <Field><FieldLabel htmlFor="nome">Nome completo</FieldLabel><Input id="nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="email">E-mail</FieldLabel><Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field><FieldLabel htmlFor="registro">{c.registroLabel}</FieldLabel><Input id="registro" value={form.registro} onChange={(e) => setForm({ ...form, registro: e.target.value })} /></Field>
          {role === 'aluno' && <div className="grid grid-cols-2 gap-3">
            <Field><FieldLabel htmlFor="ano">Ano de matrícula</FieldLabel><Input id="ano" type="number" min="2000" value={form.anoMatricula} onChange={(e) => setForm({ ...form, anoMatricula: e.target.value })} /></Field>
            <Field><FieldLabel>Semestre de entrada</FieldLabel><Select value={form.semestreEntrada} onValueChange={(v) => v && setForm({ ...form, semestreEntrada: v as '1' | '2' })}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="1">1º semestre</SelectItem><SelectItem value="2">2º semestre</SelectItem></SelectContent></Select></Field>
          </div>}
        </FieldGroup>
        <DialogFooter><DialogClose render={<Button variant="outline">Cancelar</Button>} /><Button onClick={save}>{dialog === 'editar' ? 'Salvar alterações' : 'Cadastrar'}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  </>
}
