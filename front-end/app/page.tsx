'use client'

import Link from 'next/link'
import {
  ArrowRight,
  GraduationCap,
  ListChecks,
  Presentation,
  Radio,
  Star,
  Users,
} from 'lucide-react'
import type { Role } from '@/lib/types'
import { roleTitles } from '@/lib/roles'
import { authPaths, comPerfil } from '@/lib/auth'
import { AuthLayout } from '@/components/auth/auth-layout'
import { Button } from '@/components/ui/button'

const roleInfo: Record<Role, { icon: typeof Users; descricao: string }> = {
  coordenador: {
    icon: Users,
    descricao: 'Gerencia alunos, professores e vínculos de disciplinas.',
  },
  professor: {
    icon: GraduationCap,
    descricao: 'Cria seminários, define critérios e conduz apresentações.',
  },
  aluno: {
    icon: Presentation,
    descricao: 'Acompanha seminários, apresenta e avalia os colegas.',
  },
}

const destaques = [
  { icon: ListChecks, texto: 'Critérios de avaliação personalizáveis por seminário' },
  { icon: Radio, texto: 'Cronômetro por apresentação ao vivo' },
  { icon: Star, texto: 'Avaliação por pares com peso maior para o professor' },
]

const perfis: Role[] = ['coordenador', 'professor', 'aluno']

export default function AccessPage() {
  return (
    <AuthLayout>
      <div className="flex flex-col gap-1.5">
        <h2 className="font-display text-2xl font-semibold tracking-tight">Acessar plataforma</h2>
        <p className="text-sm text-muted-foreground">Escolha seu perfil para entrar.</p>
      </div>

      <div className="flex flex-col gap-3">
        {perfis.map((role) => {
          const info = roleInfo[role]
          return (
            <Button
              key={role}
              variant="outline"
              className="h-auto justify-between gap-4 p-4 text-left"
              nativeButton={false}
              render={<Link href={comPerfil(authPaths.login, role)} />}
              aria-label={`Entrar como ${roleTitles[role]}`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <info.icon className="size-5" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="font-medium">{roleTitles[role]}</span>
                  <span className="truncate text-xs text-muted-foreground">{info.descricao}</span>
                </span>
              </span>
              <ArrowRight data-icon="inline-end" />
            </Button>
          )
        })}
      </div>

      <ul className="flex flex-col gap-3" aria-label="Recursos">
        {destaques.map((d) => (
          <li key={d.texto} className="flex items-center gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <d.icon className="size-4" />
            </div>
            <span className="text-sm text-foreground">{d.texto}</span>
          </li>
        ))}
      </ul>
    </AuthLayout>
  )
}
