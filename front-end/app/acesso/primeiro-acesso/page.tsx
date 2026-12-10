'use client'

import { authService } from '@/lib/services'
import { authPaths } from '@/lib/auth'
import { AuthLayout } from '@/components/auth/auth-layout'
import { TrocaSenhaForm } from '@/components/auth/troca-senha-form'

export default function PrimeiroAcessoPage() {
  return (
    <AuthLayout>
      <TrocaSenhaForm
        titulo="Primeiro acesso"
        descricao="Informe seu e-mail e identificador institucional para cadastrar sua senha."
        identificadorLabel="Matrícula (aluno) ou registro institucional"
        validar={authService.validarPrimeiroAcesso}
        salvar={authService.salvarPrimeiroAcesso}
        voltarHref={authPaths.login}
      />
    </AuthLayout>
  )
}
