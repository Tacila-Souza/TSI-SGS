'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, UserPlus } from 'lucide-react'
import { roleTitles } from '@/lib/roles'
import { authPaths, comPerfil, perfilFromParam } from '@/lib/auth'
import { AuthLayout } from '@/components/auth/auth-layout'
import { PasswordField } from '@/components/auth/password-field'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

export default function CriarContaPage() {
  return (
    <React.Suspense fallback={<AuthLayout><p className="text-sm text-muted-foreground">Carregando…</p></AuthLayout>}>
      <CriarContaForm />
    </React.Suspense>
  )
}

function CriarContaForm() {
  const searchParams = useSearchParams()
  const perfil = perfilFromParam(searchParams.get('perfil'))

  const [nome, setNome] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [senha, setSenha] = React.useState('')
  const [confirmacao, setConfirmacao] = React.useState('')

  // Frontend apenas; sem backend, sem persistência.
  function concluir(event: React.FormEvent) {
    event.preventDefault()
  }

  return (
    <AuthLayout>
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-2xl font-semibold tracking-tight">Criar conta</h2>
          <Badge variant="secondary">{roleTitles[perfil]}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">Preencha seus dados para concluir o cadastro.</p>
      </div>

      <form className="flex flex-col gap-4" onSubmit={concluir}>
        <div className="flex flex-col gap-2">
          <Label htmlFor="nome">Nome completo</Label>
          <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome completo" autoComplete="name" required />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu.email@instituicao.edu.br" autoComplete="email" required />
        </div>

        <PasswordField id="senha" label="Senha" value={senha} onChange={setSenha} autoComplete="new-password" required />
        <PasswordField id="confirmar-senha" label="Confirmação de senha" value={confirmacao} onChange={setConfirmacao} autoComplete="new-password" required />

        <Button type="submit" className="w-full">
          <UserPlus data-icon="inline-start" />
          Criar conta
        </Button>
      </form>

      <Link href={comPerfil(authPaths.login, perfil)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Voltar ao login
      </Link>

      <p className="text-center text-xs text-muted-foreground">
        Etapa somente de interface; matrícula é inserida pelo administrador.
      </p>
    </AuthLayout>
  )
}
