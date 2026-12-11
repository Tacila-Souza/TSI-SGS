'use client'

import * as React from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { PasswordField } from '@/components/auth/password-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface Props {
  titulo: string
  descricao: string
  identificadorLabel: string
  validar: (email: string, identificador: string) => Promise<string>
  salvar: (token: string, novaSenha: string, confirmacao: string) => Promise<void>
  voltarHref: string
  tokenInicial?: string | null
}

/** Etapas compartilhadas entre primeiro acesso e recuperação de senha. */
export function TrocaSenhaForm({
  titulo,
  descricao,
  identificadorLabel,
  validar,
  salvar,
  voltarHref,
  tokenInicial = null,
}: Props) {
  const [etapa, setEtapa] = React.useState<1 | 2>(tokenInicial ? 2 : 1)
  const [email, setEmail] = React.useState('')
  const [identificador, setIdentificador] = React.useState('')
  const [token, setToken] = React.useState(tokenInicial ?? '')
  const [novaSenha, setNovaSenha] = React.useState('')
  const [confirmacao, setConfirmacao] = React.useState('')
  const [concluido, setConcluido] = React.useState(false)
  const [enviando, setEnviando] = React.useState(false)

  async function validarIdentidade(event: React.FormEvent) {
    event.preventDefault()
    if (!email.trim() || !identificador.trim()) {
      toast.error('Preencha todos os campos obrigatórios.')
      return
    }
    if (!email.includes('@')) {
      toast.error('Informe um e-mail válido.')
      return
    }
    setEnviando(true)
    try {
      setToken(await validar(email, identificador))
      setEtapa(2)
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : 'Dados institucionais inválidos.')
    } finally {
      setEnviando(false)
    }
  }

  async function salvarSenha(event: React.FormEvent) {
    event.preventDefault()
    if (!novaSenha || !confirmacao) {
      toast.error('Preencha todos os campos obrigatórios.')
      return
    }
    if (novaSenha !== confirmacao) {
      toast.error('As senhas não coincidem.')
      return
    }
    setEnviando(true)
    try {
      await salvar(token, novaSenha, confirmacao)
      setConcluido(true)
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : 'Não foi possível salvar a senha.')
    } finally {
      setEnviando(false)
    }
  }

  if (concluido) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-6 text-center">
        <CheckCircle2 className="size-8 text-primary" />
        <p className="text-sm text-muted-foreground">Senha cadastrada. Você pode entrar normalmente.</p>
        <Button nativeButton={false} render={<Link href={voltarHref} />} className="w-full">
          Voltar ao login
        </Button>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h2 className="font-display text-2xl font-semibold tracking-tight">{titulo}</h2>
        <p className="text-sm text-muted-foreground">
          {etapa === 1 ? descricao : 'Defina uma nova senha para sua conta.'}
        </p>
      </div>

      {etapa === 1 ? (
        <form noValidate className="flex flex-col gap-4" onSubmit={validarIdentidade}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu.email@instituicao.edu.br"
              autoComplete="email"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="identificador">{identificadorLabel}</Label>
            <Input
              id="identificador"
              value={identificador}
              onChange={(e) => setIdentificador(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={enviando}>
            <Mail data-icon="inline-start" />
            {enviando ? 'Validando…' : 'Validar identidade'}
          </Button>
        </form>
      ) : (
        <form noValidate className="flex flex-col gap-4" onSubmit={salvarSenha}>
          <PasswordField
            id="nova-senha"
            label="Nova senha"
            value={novaSenha}
            onChange={setNovaSenha}
            autoComplete="new-password"
            required
          />
          <PasswordField
            id="confirmar-nova-senha"
            label="Confirmação da nova senha"
            value={confirmacao}
            onChange={setConfirmacao}
            autoComplete="new-password"
            required
          />
          <Button type="submit" className="w-full" disabled={enviando}>
            <KeyRound data-icon="inline-start" />
            {enviando ? 'Salvando…' : 'Salvar nova senha'}
          </Button>
          <Button type="button" variant="outline" onClick={() => setEtapa(1)}>
            <ArrowLeft data-icon="inline-start" />
            Voltar à etapa anterior
          </Button>
        </form>
      )}

      <Link href={voltarHref} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Voltar ao login
      </Link>
      {etapa === 2 && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ArrowRight className="size-3" /> Após salvar, entre com a nova senha.
        </p>
      )}
    </>
  )
}
