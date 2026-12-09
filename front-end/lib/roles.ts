import type { Role } from '@/lib/types'

export const roleNames: Record<Role, string> = {
  coordenador: 'Coordenador(a)',
  professor: 'Professor(a)',
  aluno: 'Aluno(a)',
}

/** Rótulo amigável de cada nível de usuário. */
export const roleTitles: Record<Role, string> = {
  coordenador: 'Administrador',
  professor: 'Professor',
  aluno: 'Aluno',
}

/**
 * E-mail de suporte para contato em caso de problemas no sistema.
 * NOTA: placeholder padrão do projeto; confirmar/ajustar o endereço oficial.
 */
export const SUPPORT_EMAIL = 'suporte@instituicao.edu.br'

export interface NivelAtribuicoes {
  resumo: string
  atribuicoes: string[]
}

/**
 * Atribuições de cada nível de usuário, separadas por tipo de perfil.
 * Cada nível possui apenas as suas próprias atribuições; nenhuma funcionalidade
 * extra é concedida. Conteúdo factual, alinhado a docs/AGENTS.md,
 * docs/especs/* e docs/contrato_api_frontend.md.
 */
export const ATRIBUICOES_POR_NIVEL: Record<Role, NivelAtribuicoes> = {
  coordenador: {
    resumo: 'Coordenação acadêmica; não cria nem conduz seminários por padrão.',
    atribuicoes: [
      'Administrar cursos e disciplinas.',
      'Cadastrar, editar e inativar professores.',
      'Cadastrar, editar e inativar alunos.',
      'Gerenciar vínculos de professor com disciplina.',
      'Gerenciar vínculos de aluno com disciplina (matrícula).',
      'Exclusão lógica (ativo/inativo) e exclusão em lote; sem DELETE físico.',
      'Cursos e disciplinas com vínculos não podem ser excluídos.',
    ],
  },
  professor: {
    resumo: 'Responsável pela disciplina; configura e disponibiliza conteúdos para os alunos.',
    atribuicoes: [
      'Criar, editar e organizar seminários da disciplina.',
      'Definir datas/sessões e horários.',
      'Cadastrar critérios de avaliação (nome, peso, tipo) e pesos professor/alunos.',
      'Montar e editar grupos e ordem de apresentação.',
      'Registrar presença.',
      'Conduzir apresentação ao vivo com cronômetro.',
      'Avaliar grupos e integrantes.',
      'Compilar e consultar resultados.',
      'Definir o que é visível/liberado ao aluno.',
    ],
  },
  aluno: {
    resumo: 'Aluno da disciplina; consome o que o professor configurou e liberou.',
    atribuicoes: [
      'Matrícula em disciplinas.',
      'Acompanhar seminários das disciplinas matriculadas.',
      'Participar como avaliador por pares quando elegível.',
      'Elegibilidade: sessão ativa + presença confirmada + não é integrante + bloqueio de autoavaliação.',
      'Notas por critério + feedback escrito; uma avaliação por grupo.',
      'Não acessa permissões de professor ou admin.',
      'Resultados com privacidade: detalhes/feedbacks só do próprio grupo (DP-036).',
      'Só acompanha seminários cadastrados das disciplinas em que está matriculado.',
    ],
  },
}


/** Rota inicial de cada perfil. */
export const ROLE_HOME: Record<Role, string> = {
  coordenador: '/admin',
  professor: '/professor',
  aluno: '/aluno',
}

export const ORDEM_NIVEIS: Role[] = ['coordenador', 'professor', 'aluno']
