# Especificação — Status de seminário e apresentação ao vivo

## 1. Status do seminário

O ciclo de vida usa três estados:

- `agendado`: atribuído no cadastro, sem depender de grupo ou chamada.
- `em_andamento`: apresentação iniciada pelo professor. É um agregado das datas.
- `concluido`: todas as datas concluídas e todos os grupos avaliados.

O status `pendente` foi eliminado de `seminarios` (e o frontend não usa mais `rascunho`). `grupos.status` mantém `pendente` com o sentido de "aguardando apresentação".

## 2. Controle do estado ao vivo

O backend é a fonte oficial. Ao clicar em **Iniciar apresentação**, o professor chama `POST /api/professor/apresentacao/iniciar.php`, que persiste `seminario_datas.status = 'em_andamento'`, grava `iniciado_em` e coloca o grupo em `em_apresentacao`. O React apenas exibe o estado recebido; não há booleano duplicado para "foi iniciada".

## 3. Registro de horários

- `seminario_datas.iniciado_em`: início da apresentação.
- `seminario_datas.encerrado_em`: encerramento da data.
- `grupos.liberado_em`: liberação da avaliação por pares daquele grupo.

Os horários são expostos a professores e alunos (`iniciadoEm`, `encerradoEm`, `liberadoEm`).

## 4. Continuidade após desconexão

`iniciar.php` é idempotente: se a data já está `em_andamento`, `iniciado_em` e o grupo `em_apresentacao` são preservados. Novo login ou recarregamento consulta o estado persistido e retoma o controle, sem criar nova apresentação.

## 5. Cronômetro

Calculado no backend: `tempoApresentacaoMin * 60 - (NOW() - iniciado_em)`, limitado a zero. Pausa e reinício foram removidos durante a apresentação. O término do tempo apenas destaca visualmente o cronômetro; o status permanece `em_andamento` até o encerramento manual.

## 6. Grupo em apresentação

`grupos.status = 'em_apresentacao'` identifica o grupo atual, persistido e compartilhado. O backend garante no máximo um grupo nesse estado por data. Encerrar um grupo o coloca em `avaliado` e preenche `liberado_em`, sem alterar a data nem o seminário.

Os três níveis são independentes:

| Operação | `grupos` | `seminario_datas` | `seminarios` |
| --- | --- | --- | --- |
| Cadastrar seminário | — | `agendada` | `agendado` |
| Iniciar apresentação | `em_apresentacao` | `em_andamento` + `iniciado_em` | `em_andamento` (agregado) |
| Iniciar novamente (reconexão) | inalterado | inalterado | inalterado |
| Encerrar grupo / salvar nota | `avaliado` + `liberado_em` | inalterado | inalterado |
| Finalizar data | exige todos `avaliados` | `concluida` + `encerrado_em` | recalculado |

## 7. Liberação e validação da votação

A votação não é liberada apenas pela existência de horários. `formulario.php` só devolve grupos com `liberado_em` preenchido e `salvar.php` valida liberação, sessão `em_andamento`, presença, não autoavaliação e janela permitida. O frontend reflete as condições, mas a decisão é do backend.

## 8. Atualização simultânea

Polling de ~5 s nos endpoints `estado.php` (professor e aluno), com pausa quando a aba não está ativa e trava contra requisições sobrepostas. O aluno vê `Agendado → Ao vivo`, o horário de início e o grupo atual sem F5. O relógio não depende do intervalo do polling.

## 9. Encerramento

Ações distintas: encerrar apresentação do grupo, finalizar a data e concluir o seminário. O seminário só vira `concluido` quando todas as datas estão `concluidas` e todos os grupos `avaliados`.

## 10. Critérios de aceite

### Fluxo principal

1. Cadastrar seminário → `seminarios.status = 'agendado'` no banco e no DTO, sem grupos ou chamada.
2. Professor inicia apresentação → `seminario_datas.status = 'em_andamento'`, `iniciado_em` preenchido, grupo em `em_apresentacao`, seminário `em_andamento`.
3. Aluno com dashboard aberto vê "Ao vivo" e o horário de início em até ~5 s, sem recarregar.
4. Professor encerra o grupo → `grupos.status = 'avaliado'`, `liberado_em` preenchido; data e seminário permanecem inalterados.
5. Aluno vê a avaliação liberada apenas para aquele grupo e envia nota.
6. Professor finaliza a data → `concluida` + `encerrado_em`; aluno vê o novo estado no polling.
7. Com todas as datas concluídas e grupos avaliados → seminário `concluido`.

### Critérios adicionais

- Nota rejeitada com `403` antes da liberação do grupo, para grupo que ainda não chegou à etapa e após o fim da janela (sessão não `em_andamento`).
- Segundo `iniciar` para a mesma data não altera `iniciado_em`; o grupo `em_apresentacao` permanece o mesmo.
- Tentativa de colocar dois grupos `em_apresentacao` na mesma data é barrada no backend com `409`.
- Tentativa de finalizar data com grupos pendentes é barrada com `409` e informa `gruposPendentes`.
- Polling para com `document.hidden` e retoma sem duplicar requisições.
- Reconectado, o professor vê o mesmo `iniciadoEm` e o mesmo grupo atual do aluno.
- Cronômetro do aluno e do professor deriva de `iniciado_em`; ao fim do tempo, há destaque visual e o status continua `em_andamento`.
- Encerrar um grupo nunca finaliza a data nem o seminário; concluir uma data só recalcula o seminário quando todas as datas e grupos estão prontos.

## 11. Fontes de verdade

- Schema: `database/01_schema_ddl.sql`.
- Contrato: `docs/contrato_api_frontend.md` (§5, §7.11, §9.4).
- Decisões: `docs/documentacao_de_contextualizacao_tecnica.md` (DP-040 a DP-043).
