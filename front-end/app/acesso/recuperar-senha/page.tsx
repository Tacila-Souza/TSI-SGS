'use client'

import { authService } from '@/lib/services'
import { authPaths } from '@/lib/auth'
import { AuthLayout } from '@/components/auth/auth-layout'
import { TrocaSenhaForm } from '@/components/auth/troca-senha-form'

export default function RecuperarSenhaPage() {
  return (
    <AuthLayout>
      <TrocaSenhaForm
        titulo="Recuperar senha"
        descricao="Informe seu e-mail e identificador institucional para redefinir sua senha."
        identificadorLabel="Matrícula (aluno) ou registro institucional"
        validar={authService.validarRecuperacao}
        salvar={authService.redefinirSenha}
        voltarHref={authPaths.login}
      />
    </AuthLayout>
  )
}
