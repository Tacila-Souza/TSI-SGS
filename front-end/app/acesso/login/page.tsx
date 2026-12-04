'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, LogIn } from 'lucide-react'
import { useApp } from '@/lib/app-context'
import type { Role, User } from '@/lib/types'
import { roleTitles } from '@/lib/roles'
import { ROLE_HOME } from '@/lib/roles'
import { authPaths, comPerfil, perfilFromParam } from '@/lib/auth'
import { AuthLayout } from '@/components/auth/auth-layout'
import { PasswordField } from '@/components/auth/password-field'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

const adminUsuario: User = {
  id: 'u-coord',
  nome: 'Administrador do Sistema',
  email: '',
  role: 'coordenador',
  status: 'ativo',
  registro: 'Coordenação',
  turmaIds: [],
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={<AuthLayout><p className="text-sm text-muted-foreground">Carregando…</p></AuthLayout>}>
      <LoginForm />
    </React.Suspense>
  )
}

function LoginForm() {
  const { loginAs, usuarios } = useApp()
  const router = useRouter()
  const searchParams = useSearchParams()
  const perfil = perfilFromParam(searchParams.get('perfil'))

  const [email, setEmail] = React.useState('')
  const [senha, setSenha] = React.useState('')

  function resolveUser(role: Role): User | null {
    if (role === 'coordenador') return adminUsuario
    return usuarios.find((item) => item.role === role && item.status === 'ativo') ?? null
  }

  function entrar(event: React.FormEvent) {
    event.preventDefault()
    const user = resolveUser(perfil)
    // Sem autenticação real; não validar senha nem guardá-la.
    if (user) loginAs(user)
    router.push(ROLE_HOME[perfil])
  }

  return (
    <AuthLayout>
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-2xl font-semibold tracking-tight">Entrar</h2>
          <Badge variant="secondary">{roleTitles[perfil]}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">Acesse com seu e-mail e senha.</p>
      </div>

      <form noValidate className="flex flex-col gap-4" onSubmit={entrar}>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu.email@instituicao.edu.br" autoComplete="email" required />
        </div>

        <PasswordField id="senha" label="Senha" value={senha} onChange={setSenha} autoComplete="current-password" required />

        <Button type="submit" className="w-full">
          <LogIn data-icon="inline-start" />
          Entrar
        </Button>
      </form>

      <div className="flex flex-col gap-2 text-sm">
        <Link href={comPerfil(authPaths.criarConta, perfil)} className="font-medium text-primary underline-offset-4 hover:underline">Criar uma conta</Link>
        <Link href={comPerfil(authPaths.recuperarSenha, perfil)} className="font-medium text-primary underline-offset-4 hover:underline">Esqueci minha senha</Link>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Acesso de demonstração sem validação real de credenciais; não representa autenticação real.
      </p>

      <Link href="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Voltar aos perfis
      </Link>
    </AuthLayout>
  )
}
