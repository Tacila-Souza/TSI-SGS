'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, LogIn } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/lib/app-context'
import type { Role } from '@/lib/types'
import { ROLE_HOME, roleTitles } from '@/lib/roles'
import { authPaths, perfilFromParam } from '@/lib/auth'
import { Badge } from '@/components/ui/badge'
import { AuthLayout } from '@/components/auth/auth-layout'
import { PasswordField } from '@/components/auth/password-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export default function LoginPage() {
  return (
    <React.Suspense fallback={<AuthLayout><p className="text-sm text-muted-foreground">Carregando…</p></AuthLayout>}>
      <LoginForm />
    </React.Suspense>
  )
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const perfilVisual = perfilFromParam(searchParams.get('perfil'))
  const { login } = useApp()
  const [perfil, setPerfil] = React.useState<Role | ''>(
    perfilVisual ?? ''
  )
  const [email, setEmail] = React.useState('')
  const [senha, setSenha] = React.useState('')
  const [enviando, setEnviando] = React.useState(false)

  async function entrar(event: React.FormEvent) {
    event.preventDefault()
    if (!email.trim() || !senha) {
      toast.error('Preencha o e-mail e a senha.')
      return
    }
    if (!perfil) {
      toast.error('Selecione o nível de acesso.')
      return
    }
    if (!email.includes('@')) {
      toast.error('Informe um e-mail válido.')
      return
    }
    setEnviando(true)
    try {
      const resultado = await login(email, senha, perfil)
      if (resultado.primeiroAcesso) {
        const sufixo = resultado.token
          ? `?token=${encodeURIComponent(resultado.token)}`
          : ''
        router.push(`${authPaths.primeiroAcesso}${sufixo}`)
        return
      }
      if (resultado.usuario) {
        router.push(ROLE_HOME[resultado.usuario.role])
      }
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : 'Não foi possível entrar.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AuthLayout>
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-2xl font-semibold tracking-tight">Entrar</h2>
          {perfilVisual && (
            <Badge variant="secondary">Entrando como {roleTitles[perfilVisual]}</Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground">Acesse com seu e-mail e senha institucionais.</p>
      </div>

      <form noValidate className="flex flex-col gap-4" onSubmit={entrar}>
        <div className="flex flex-col gap-2">
          <Label htmlFor="nivel-acesso">Nível de acesso *</Label>
          <Select
            value={perfil}
            onValueChange={(valor) => setPerfil(valor as Role)}
          >
            <SelectTrigger id="nivel-acesso" className="w-full" aria-required="true">
              <SelectValue placeholder="Selecione o nível de acesso" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="coordenador">Administrador</SelectItem>
              <SelectItem value="professor">Professor</SelectItem>
              <SelectItem value="aluno">Aluno</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu.email@instituicao.edu.br"
            autoComplete="email"
            required
          />
        </div>

        <PasswordField
          id="senha"
          label="Senha"
          value={senha}
          onChange={setSenha}
          autoComplete="current-password"
          required
        />

        <Button type="submit" className="w-full" disabled={enviando}>
          <LogIn data-icon="inline-start" />
          {enviando ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>

      <div className="flex flex-col gap-2 text-sm">
        <Link href={authPaths.primeiroAcesso} className="font-medium text-primary underline-offset-4 hover:underline">
          Primeiro acesso
        </Link>
        <Link href={authPaths.recuperarSenha} className="font-medium text-primary underline-offset-4 hover:underline">
          Esqueci minha senha
        </Link>
      </div>

      <Link href="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Voltar aos perfis
      </Link>
    </AuthLayout>
  )
}
