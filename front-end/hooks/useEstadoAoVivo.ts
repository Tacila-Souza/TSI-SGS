'use client'

import * as React from 'react'
import { alunoService, professorService } from '@/lib/services'
import type { EstadoApresentacao } from '@/lib/types'

type Perfil =
  | { tipo: 'aluno'; id: number }
  | { tipo: 'professor'; id: number }

/**
 * Estado oficial da apresentação, consultado no backend em intervalos regulares.
 * A contagem do cronômetro NÃO depende deste intervalo: o valor devolvido pela
 * API é calculado a partir do horário de início persistido.
 */
export function useEstadoAoVivo(
  dataId: number | null,
  perfil: Perfil,
  intervaloMs = 5000,
) {
  const [estado, setEstado] = React.useState<EstadoApresentacao | null>(null)
  const [carregando, setCarregando] = React.useState(false)
  const emCurso = React.useRef(false)
  const ativo = React.useRef(true)

  React.useEffect(() => {
    ativo.current = true
    return () => {
      ativo.current = false
    }
  }, [])

  const carregar = React.useCallback(async () => {
    if (dataId === null || emCurso.current) return
    if (typeof document !== 'undefined' && document.hidden) return

    emCurso.current = true
    setCarregando(true)
    try {
      const resposta = perfil.tipo === 'aluno'
        ? await alunoService.estadoApresentacao(perfil.id, dataId)
        : await professorService.estadoApresentacao(perfil.id, dataId)
      if (ativo.current) setEstado(resposta)
    } catch {
      // Uma falha pontual não derruba a tela; a próxima consulta tenta de novo.
    } finally {
      emCurso.current = false
      if (ativo.current) setCarregando(false)
    }
  }, [dataId, perfil.id, perfil.tipo])

  React.useEffect(() => {
    if (dataId === null) return

    void carregar()
    const intervalo = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return
      void carregar()
    }, intervaloMs)

    const aoVoltar = () => {
      if (!document.hidden) void carregar()
    }
    document.addEventListener('visibilitychange', aoVoltar)

    return () => {
      window.clearInterval(intervalo)
      document.removeEventListener('visibilitychange', aoVoltar)
    }
  }, [dataId, intervaloMs, carregar])

  return { estado, carregando, recarregar: carregar }
}
