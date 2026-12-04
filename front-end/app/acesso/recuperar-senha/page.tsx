'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Mail } from 'lucide-react'
import { roleTitles } from '@/lib/roles'
import { authPaths, comPerfil, perfilFromParam } from '@/lib/auth'
import { AuthLayout } from '@/components/auth/auth-layout'
import { PasswordField } from '@/components/auth/password-field'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

export default function RecuperarSenhaPage() {
  return (
    <React.Suspense fallback={<AuthLayout><p className="text-sm text-muted-foreground">Carregando…</p></AuthLayout>}>
      <RecuperarSenhaForm />
    </React.Suspense>
  )
}

function RecuperarSenhaForm() {
  const searchParams = useSearchParams()
  const perfil = perfilFromParam(searchParams.get('perfil'))

  const [etapa, setEtapa] = React.useState<1 | 2>(1)
  const [email, setEmail] = React.useState('')
  const [novaSenha, setNovaSenha] = React.useState('')
  const [confirmacao, setConfirmacao] = React.useState('')
  const [concluido, setConcluido] = React.useState(false)

  // Frontend apenas; nenhum e-mail real é enviado, nada é persistido.

  return (
    <AuthLayout>
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-2xl font-semibold tracking-tight">Recuperar senha</h2>
          <Badge variant="secondary">{roleTitles[perfil]}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {etapa === 1 ? 'Informe seu e-mail para iniciar a recuperação.' : 'Defina uma nova senha para sua conta.'}
        </p>
      </div>

      {concluido ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-6 text-center">
          <CheckCircle2 className="size-8 text-primary" />
          <p className="text-sm text-muted-foreground">Senha redefinida. Você pode voltar ao login.</p>
          <Button nativeButton={false} render={<Link href={comPerfil(authPaths.login, perfil)} />} className="w-full">Voltar ao login</Button>
        </div>
      ) : etapa === 1 ? (
        <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); setEtapa(2) }}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu.email@instituicao.edu.br" autoComplete="email" required />
          </div>
          <Button type="submit" className="w-full">
            <Mail data-icon="inline-start" />
            Enviar
          </Button>
        </form>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); setConcluido(true) }}>
          <PasswordField id="nova-senha" label="Nova senha" value={novaSenha} onChange={setNovaSenha} autoComplete="new-password" required />
          <PasswordField id="confirmar-nova-senha" label="Confirmação da nova senha" value={confirmacao} onChange={setConfirmacao} autoComplete="new-password" required />
          <Button type="submit" className="w-full">
            <KeyRound data-icon="inline-start" />
            Redefinir senha
          </Button>
          <Button type="button" variant="outline" onClick={() => setEtapa(1)}>
            <ArrowLeft data-icon="inline-start" />
            Voltar à etapa anterior
          </Button>
        </form>
      )}

      <div className="flex flex-col gap-2 text-sm">
        <Link href={comPerfil(authPaths.login, perfil)} className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Voltar ao login
        </Link>
        {etapa === 2 && !concluido && (
          <Link href={comPerfil(authPaths.recuperarSenha, perfil)} className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground" onClick={() => setEtapa(1)}>
            <ArrowRight className="size-4" /> Reenviar para outro e-mail
          </Link>
        )}
      </div>

      <p className="text-center text-xs text-muted-foreground">Etapa somente de interface; nenhum e-mail real é enviado.</p>
    </AuthLayout>
  )
}
