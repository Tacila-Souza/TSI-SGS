'use client'

import * as React from 'react'
import { useSearchParams } from 'next/navigation'
import { authService } from '@/lib/services'
import { authPaths, comPerfil, perfilFromParam } from '@/lib/auth'
import { AuthLayout } from '@/components/auth/auth-layout'
import { TrocaSenhaForm } from '@/components/auth/troca-senha-form'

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
  const loginDoNivel = perfil
    ? comPerfil(authPaths.login, perfil)
    : authPaths.login

  return (
    <AuthLayout>
      <TrocaSenhaForm
        titulo="Recuperar senha"
        descricao="Informe seu e-mail e identificador institucional para redefinir sua senha."
        identificadorLabel="Matrícula (aluno) ou registro institucional"
        validar={authService.validarRecuperacao}
        salvar={authService.redefinirSenha}
        voltarHref={loginDoNivel}
      />
    </AuthLayout>
  )
}
