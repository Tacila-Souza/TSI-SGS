'use client'

import * as React from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { authService } from '@/lib/services'
import { authPaths, comPerfil, perfilFromParam } from '@/lib/auth'
import { AuthLayout } from '@/components/auth/auth-layout'
import { TrocaSenhaForm } from '@/components/auth/troca-senha-form'

export default function PrimeiroAcessoPage() {
  return (
    <React.Suspense fallback={<AuthLayout><p className="text-sm text-muted-foreground">Carregando…</p></AuthLayout>}>
      <PrimeiroAcessoForm />
    </React.Suspense>
  )
}

function PrimeiroAcessoForm() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const perfil = perfilFromParam(searchParams.get('perfil'))
  const loginDoNivel = perfil
    ? comPerfil(authPaths.login, perfil)
    : authPaths.login

  return (
    <AuthLayout>
      {token && (
        <p className="rounded-md border bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
          Sua identidade já foi validada no login. Basta cadastrar a nova senha abaixo.
        </p>
      )}
      <TrocaSenhaForm
        titulo="Primeiro acesso"
        descricao="Informe seu e-mail e identificador institucional para cadastrar sua senha."
        identificadorLabel="Matrícula (aluno) ou registro institucional"
        validar={authService.validarPrimeiroAcesso}
        salvar={authService.salvarPrimeiroAcesso}
        voltarHref={loginDoNivel}
        tokenInicial={token}
      />
      <Link href={loginDoNivel} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3" /> Se a autorização expirou, volte ao login e comece novamente.
      </Link>
    </AuthLayout>
  )
}
