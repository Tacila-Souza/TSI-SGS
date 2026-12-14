import { api } from './api'
import { mapUsuario } from './mappers'
import type { Role, User } from '@/lib/types'

interface Envelope<T> {
  sucesso: boolean
  dados?: T
  mensagem?: string
  erros?: Record<string, string>
}

function dados<T>(envelope: Envelope<T>): T {
  if (envelope.dados === undefined) throw new Error('A API não retornou dados.')
  return envelope.dados
}

type UsuarioDTO = Parameters<typeof mapUsuario>[0]

export interface ResultadoLogin {
  usuario: User | null
  primeiroAcesso: boolean
  email: string
  token?: string
}

export const authService = {
  async login(email: string, senha: string, perfil: Role): Promise<ResultadoLogin> {
    const resposta = await api.post<{
      primeiroAcesso?: boolean
      email: string
      token?: string
      id?: number
      nome?: string
      role?: 'aluno' | 'professor' | 'coordenador'
      registro?: string
      turmaIds?: number[]
      anoMatricula?: number
      semestreEntrada?: string
    }>('/api/auth/login.php', { email, senha, perfil })
    const dto = dados(resposta)
    if (dto.primeiroAcesso) {
      return {
        usuario: null,
        primeiroAcesso: true,
        email: dto.email,
        token: dto.token,
      }
    }
    return {
      usuario: mapUsuario(dto as UsuarioDTO),
      primeiroAcesso: false,
      email: dto.email,
    }
  },

  async me(): Promise<User> {
    const resposta = await api.get<UsuarioDTO>('/api/auth/me.php')
    return mapUsuario(dados(resposta))
  },

  async listarUsuarios(): Promise<User[]> {
    const resposta = await api.get<UsuarioDTO[]>('/api/auth/usuarios.php')
    return dados(resposta).map(mapUsuario)
  },

  async logout(): Promise<void> {
    await api.post('/api/auth/logout.php', {})
  },

  async marcarBoasVindasVista(): Promise<void> {
    await api.post('/api/auth/boas-vindas/visto.php', {})
  },

  async validarPrimeiroAcesso(email: string, identificador: string): Promise<string> {
    const resposta = await api.post<{ token: string }>(
      '/api/auth/primeiro-acesso/validar.php',
      { email, identificador },
    )
    return dados(resposta).token
  },

  async salvarPrimeiroAcesso(
    token: string,
    novaSenha: string,
    confirmacao: string,
  ): Promise<void> {
    await api.post('/api/auth/primeiro-acesso/salvar.php', {
      token,
      novaSenha,
      confirmacao,
    })
  },

  async validarRecuperacao(email: string, identificador: string): Promise<string> {
    const resposta = await api.post<{ token: string }>(
      '/api/auth/recuperacao/validar.php',
      { email, identificador },
    )
    return dados(resposta).token
  },

  async redefinirSenha(
    token: string,
    novaSenha: string,
    confirmacao: string,
  ): Promise<void> {
    await api.post('/api/auth/recuperacao/redefinir.php', {
      token,
      novaSenha,
      confirmacao,
    })
  },
}
