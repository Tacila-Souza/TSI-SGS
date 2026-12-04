import type { Role } from '@/lib/types'

/** Normaliza o parâmetro `perfil`. */
export function perfilFromParam(valor: string | null): Role {
  return valor === 'coordenador' || valor === 'professor' || valor === 'aluno'
    ? valor
    : 'aluno'
}

export const authPaths = {
  login: '/acesso/login',
  criarConta: '/acesso/criar-conta',
  recuperarSenha: '/acesso/recuperar-senha',
} as const

/** Monta link preservando `perfil`. */
export function comPerfil(caminho: string, perfil: Role): string {
  return `${caminho}?perfil=${perfil}`
}
