'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { alunoService } from '@/lib/services'
import type { Seminario } from '@/lib/types'

/** Lista do aluno com atualização automática (polling) enquanto a aba estiver ativa. */
export function useSeminariosAluno(alunoId: number, intervaloMs = 5000) {
  const [seminarios, setSeminarios] = React.useState<Seminario[]>([])
  const [carregando, setCarregando] = React.useState(true)
  const emCurso = React.useRef(false)
  const primeiroCarregamento = React.useRef(true)

  const carregar = React.useCallback(async () => {
    if (emCurso.current) return
    if (typeof document !== 'undefined' && document.hidden) return

    emCurso.current = true
    try {
      const lista = await alunoService.listarSeminarios(alunoId)
      setSeminarios(lista)
      primeiroCarregamento.current = false
    } catch (erro) {
      if (primeiroCarregamento.current) {
        toast.error(erro instanceof Error ? erro.message : 'Não foi possível carregar os seminários.')
      }
    } finally {
      emCurso.current = false
      setCarregando(false)
    }
  }, [alunoId])

  React.useEffect(() => {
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
  }, [carregar, intervaloMs])

  return { seminarios, carregando, recarregar: carregar }
}
