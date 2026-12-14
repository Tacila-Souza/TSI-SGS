'use client'

import * as React from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'

/**
 * Switch deslizante de tema. A lógica (next-themes, resolvedTheme e
 * prevenção de hydration mismatch) permanece a mesma; apenas o visual
 * passa a ser uma pílula com trilho, ícones e thumb.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [montado, setMontado] = React.useState(false)

  React.useEffect(() => setMontado(true), [])

  const escuro = montado && resolvedTheme === 'dark'
  const rotulo = escuro ? 'Ativar modo claro' : 'Ativar modo escuro'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={escuro}
      aria-label={rotulo}
      title={escuro ? 'Modo claro' : 'Modo escuro'}
      onClick={() => setTheme(escuro ? 'light' : 'dark')}
      className={cn(
        'relative inline-flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full border transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
        'border-border bg-muted/60 dark:border-border dark:bg-muted',
      )}
    >
      <Sun
        aria-hidden="true"
        className={cn(
          'absolute left-1.5 size-3.5 transition-opacity',
          escuro ? 'text-muted-foreground/50' : 'text-amber-600',
        )}
      />
      <Moon
        aria-hidden="true"
        className={cn(
          'absolute right-1.5 size-3.5 transition-opacity',
          escuro ? 'text-sky-300' : 'text-muted-foreground/50',
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-0.5 left-0.5 z-10 size-6 rounded-full bg-background shadow-sm ring-1 ring-black/5',
          escuro && 'translate-x-7',
        )}
        style={{ transition: 'transform 0.25s ease' }}
      />
    </button>
  )
}
