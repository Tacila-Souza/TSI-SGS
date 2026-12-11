# Especificação — Cadastro e autenticação centralizados

## 1. Decisões vigentes

- A autenticação é centralizada em `usuarios` (`id`, `email` único, `senha_hash`, `tipo_usuario`, `primeiro_acesso`). Não há `status`, `criado_em` ou `atualizado_em` nesta tabela.
- `tipo_usuario` usa `administrador`, `professor` ou `aluno`. Na API e no frontend, administrador é representado como `coordenador`.
- Cada perfil tem seu próprio registro: `alunos`, `professores`, `administradores`, com `usuario_id` único e FK para `usuarios.id`. E-mail existe apenas em `usuarios`.
- Não há cadastro público. O administrador cadastra os três perfis em duas inserções transacionais.
- Credencial inicial: matrícula (aluno) ou registro institucional (professor/administrador), sempre com `password_hash()`.
- Login único por e-mail e senha; o perfil vem de `usuarios.tipo_usuario`, nunca do frontend. O parâmetro `?perfil=` da tela inicial é apenas visual.
- No primeiro acesso, o login já devolve um token que autoriza diretamente a troca de senha; não é preciso repetir e-mail e identificador.
- A autorização temporária vale 1 hora e, se expirar, a mensagem orienta a voltar ao login e reiniciar o fluxo.
- O aviso de bem-vindo aparece apenas uma vez por conta; a informação permanece em Perfil.
- Primeiro acesso exige validação por e-mail + identificador institucional e força a troca da senha antes de liberar funções internas.
- Recuperação usa os mesmos dados institucionais, sem e-mail/SMS, com autorização temporária em sessão (15 min, uso único) e limite de tentativas.
- Não há ativação/desativação de contas nesta etapa; ações de exclusão foram removidas do backend e da interface.

## 2. Estrutura do banco

`administradores` segue a estrutura de `professores`: `id`, `usuario_id`, `nome_completo`, `registro`, `criado_em`, `atualizado_em`.

Para **banco novo**, a modelagem já está em `01_schema_ddl.sql` e `03_seeds_dml.sql`, na ordem `01 → 02 → 03 → 04`. Os seeds incluem os hashes das credenciais iniciais e `primeiro_acesso = TRUE`.

`database/dev/` contém apenas o caminho de migração para um banco criado antes da autenticação centralizada: `05_auth_temporario.sql` → `migrar_auth.php` → `06_auth_consolidar.sql` → `07_verificar_integridade.sql`.

## 3. Endpoints

| Método | Endpoint | Finalidade |
|---|---|---|
| POST | `/api/auth/login.php` | Login compartilhado; retorna usuário ou indica primeiro acesso com token |
| POST | `/api/auth/boas-vindas/visto.php` | Marca o aviso de bem-vindo como já exibido |
| GET | `/api/auth/usuarios.php` | Lista básica de usuários para qualquer perfil autenticado |
| GET | `/api/auth/me.php` | Perfil autenticado da sessão |
| POST | `/api/auth/logout.php` | Encerra a sessão |
| POST | `/api/auth/primeiro-acesso/validar.php` | Valida e-mail + identificador; devolve token |
| POST | `/api/auth/primeiro-acesso/salvar.php` | Salva nova senha e encerra primeiro acesso |
| POST | `/api/auth/recuperacao/validar.php` | Valida identidade para recuperação; devolve token |
| POST | `/api/auth/recuperacao/redefinir.php` | Redefine senha com token válido |
| GET | `/api/admin/administradores/listar.php` | Lista administradores |
| POST | `/api/admin/administradores/cadastrar.php` | Cadastra administrador |

## 4. Critérios de aceite

1. Cadastro de aluno, professor e administrador cria `usuarios` + perfil com o mesmo `usuario_id`, e-mail centralizado e hash inicial.
2. E-mail duplicado e matrícula/registro duplicado retornam `409`.
3. Primeiro acesso funciona para os três perfis; `senha_hash` muda e `primeiro_acesso` passa a `FALSE`.
4. Login com senha errada é rejeitado; primeiro acesso pendente não libera áreas internas.
5. Recuperação com dados de contas diferentes é rejeitada; nova senha é hash e permite login.
6. Acesso direto à etapa de troca, redefinição sem token e reutilização de token são rejeitados.
7. Aluno e professor não acessam endpoints administrativos: bloqueio no backend.
8. `07_verificar_integridade.sql` não encontra usuários sem perfil, perfis sem usuário, tipos incoerentes ou e-mails duplicados.
9. Regressão: login professor → iniciar apresentação → aluno vê "Ao vivo" e horário → voto liberado → encerrar grupo → finalizar data → seminário `concluido`.
