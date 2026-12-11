import type { Role } from '@/lib/types'

/** Caminhos públicos de autenticação. O login é compartilhado pelos três perfis. */
export const authPaths = {
  login: '/acesso/login',
  primeiroAcesso: '/acesso/primeiro-acesso',
  recuperarSenha: '/acesso/recuperar-senha',
} as const

/** Apenas para fins visuais; a autorização vem do backend. */
export function perfilFromParam(valor: string | null): Role | null {
  return valor === 'coordenador' || valor === 'professor' || valor === 'aluno'
    ? valor
    : null
}

/** Preserva o perfil selecionado na tela inicial apenas como contexto visual. */
export function comPerfil(caminho: string, perfil: Role): string {
  return `${caminho}?perfil=${perfil}`
}
