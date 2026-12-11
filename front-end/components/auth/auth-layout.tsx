'use client'

import * as React from 'react'
import Link from 'next/link'
import { Presentation } from 'lucide-react'
import { ThemeToggle } from '@/components/theme-toggle'

/** Casca compartilhada das telas de acesso (login, criação, recuperação). */
export function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
      {/* Painel de marca */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <Link href="/" className="relative z-10 flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary-foreground/15">
            <Presentation className="size-5" />
          </div>
          <span className="font-display text-lg font-semibold">The Seven</span>
        </Link>

        <div className="relative z-10 flex flex-col gap-6">
          <h1 className="max-w-md font-display text-4xl font-semibold leading-tight text-balance">
            Organize e avalie seminários acadêmicos em um só lugar.
          </h1>
          <p className="max-w-md leading-relaxed text-primary-foreground/80 text-pretty">
            Uma plataforma para coordenação, professores e alunos conduzirem
            apresentações presenciais com critérios claros, cronômetro ao vivo e
            avaliação colaborativa.
          </p>
        </div>

        <p className="relative z-10 text-xs text-primary-foreground/60">
          Ambiente de testes · três perfis com autenticação centralizada
        </p>

        <div aria-hidden className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-primary-foreground/5" />
        <div aria-hidden className="pointer-events-none absolute -top-16 -left-10 size-64 rounded-full bg-primary-foreground/5" />
      </div>

      {/* Painel de acesso */}
      <div className="flex items-center justify-center bg-background p-6 sm:p-10">
        <div className="flex w-full max-w-md flex-col gap-8">
          <div className="flex justify-end">
            <ThemeToggle />
          </div>
          <div className="flex flex-col gap-2 lg:hidden">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Presentation className="size-5" />
              </div>
              <span className="font-display text-lg font-semibold">The Seven</span>
            </Link>
          </div>

          {children}
        </div>
      </div>
    </div>
  )
}
