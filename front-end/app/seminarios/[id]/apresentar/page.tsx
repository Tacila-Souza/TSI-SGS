'use client'

import * as React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useApp } from '@/lib/app-context'

/**
 * Rota de compatibilidade para /seminarios/{id}/apresentar.
 * Redireciona para a tela correta conforme o perfil autenticado.
 */
export default function ApresentarLegacyPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { currentUser, carregandoPerfil } = useApp()

  React.useEffect(() => {
    if (carregandoPerfil) return

    const destino = currentUser?.role === 'aluno'
      ? `/aluno/seminarios/${id}/ao-vivo`
      : `/professor/seminarios/${id}/apresentar`

    router.replace(destino)
  }, [carregandoPerfil, currentUser?.role, id, router])

  return (
    <p className="p-8 text-center text-sm text-muted-foreground">
      Redirecionando para a apresentação…
    </p>
  )
}
