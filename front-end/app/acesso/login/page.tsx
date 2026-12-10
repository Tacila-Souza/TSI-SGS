'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, LogIn } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/lib/app-context'
import { ROLE_HOME } from '@/lib/roles'
import { authPaths } from '@/lib/auth'
import { AuthLayout } from '@/components/auth/auth-layout'
import { PasswordField } from '@/components/auth/password-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const router = useRouter()
  const { login } = useApp()
  const [email, setEmail] = React.useState('')
  const [senha, setSenha] = React.useState('')
  const [enviando, setEnviando] = React.useState(false)

  async function entrar(event: React.FormEvent) {
    event.preventDefault()
    setEnviando(true)
    try {
      const resultado = await login(email, senha)
      if (resultado.primeiroAcesso) {
        router.push(authPaths.primeiroAcesso)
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
        <h2 className="font-display text-2xl font-semibold tracking-tight">Entrar</h2>
        <p className="text-sm text-muted-foreground">Acesse com seu e-mail e senha institucionais.</p>
      </div>

      <form noValidate className="flex flex-col gap-4" onSubmit={entrar}>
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
