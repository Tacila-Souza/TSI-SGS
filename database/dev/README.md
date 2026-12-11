# Scripts de desenvolvimento — migração de autenticação

Para **banco novo**, não use esta pasta. A modelagem já está consolidada nos scripts oficiais:

```
01_schema_ddl.sql → 02_trigger_exclusividade.sql → 03_seeds_dml.sql → 04_dev_sessao_avaliacao.sql
```

Eles criam `usuarios`, `administradores`, `alunos.usuario_id` e `professores.usuario_id` e populam as contas iniciais com hashes das credenciais iniciais (matrícula/registro) e `primeiro_acesso = TRUE`.

Esta pasta existe apenas para **migrar um banco antigo** (criado antes da autenticação centralizada), que ainda tem `email`/`status` em alunos e professores:

```
05_auth_temporario.sql → migrar_auth.php → 06_auth_consolidar.sql → 07_verificar_integridade.sql
```

Não reaplique `05`/`06` em um banco já consolidado.
