-- ============================================================================
-- QUINTO TRECHO (C-36)
--
-- ARQUIVO 5: 05_seeds_ampliados.sql
-- ============================================================================
-- População ampliada para testes de volume, filtros, ranking geral (C-32),
-- exclusividade entre datas (PR-12) e unicidade data/horário (PR-07).
--
-- Aplicar DEPOIS de 01_schema_ddl.sql, 02_trigger_exclusividade.sql e
-- 03_seeds_dml.sql, em um banco recém-criado. Usa IDs altos e explícitos
-- para não colidir com os registros dos seeds originais.
--
-- Credencial inicial: matrícula (alunos) ou registro (professores/admins).
-- Todos os usuários vêm com primeiro_acesso = TRUE; a senha inicial é o
-- identificador indicado no comentário de cada linha de usuário.
-- ============================================================================

USE gestao_seminarios;
SET NAMES utf8mb4;

-- ----------------------------------------------------------------------------
-- 1. CURSOS ADICIONAIS
-- ----------------------------------------------------------------------------
INSERT INTO cursos (id, sigla, nome, descricao) VALUES
(3, 'TSI-A', 'Tecnologia em Sistemas para Internet — Ênfase em Dados', 'Formação avançada em modelagem, indexação e análise de dados.'),
(4, 'ADS', 'Análise e Desenvolvimento de Sistemas', 'Formação em desenvolvimento full stack, algoritmos e design de interfaces.'),
(5, 'ES', 'Engenharia de Software — Ênfase em Qualidade', 'Formação em arquitetura, testes e microsserviços.'),
(6, 'BD', 'Banco de Dados', 'Formação em administração de SGBD e modelagem de dados.');

-- ----------------------------------------------------------------------------
-- 2. USUÁRIOS (autenticação centralizada)
-- Hash gerado com password_hash() do PHP 8.5, PASSWORD_DEFAULT (bcrypt 12).
-- ----------------------------------------------------------------------------
INSERT INTO usuarios (id, email, senha_hash, tipo_usuario, primeiro_acesso) VALUES
-- Professores: senha inicial = SIAPE
(100, 'ana.nunes@instituicao.edu.br', '$2y$12$D86CsDLrsk8ZoO6o3qyIp.8Xj7Y27qZUy86Kv/69zGLNWXsrGQWqu', 'professor', TRUE),
(101, 'rafael.antunes@instituicao.edu.br', '$2y$12$EO9p9.GVXoOeCiRBpY.yveFOeT6opIiQDUnX.fvv/Ed./lWW0cdya', 'professor', TRUE),
(102, 'camila.ferreira@instituicao.edu.br', '$2y$12$9Opxy56NXqYCQdQVuaTuF.bgcPtsCTZc4iNV54r0w3YtNfZF./sOS', 'professor', TRUE),
(103, 'diego.marques@instituicao.edu.br', '$2y$12$bGyS7ZnjXwWClzJQj5HLcOae2jZu1HPCEfj8niVbWw.LgfgAuAxA.', 'professor', TRUE),
(104, 'elisa.barbosa@instituicao.edu.br', '$2y$12$JaRy3TZYePD1Mn.aCRz7cufQ7TzNZ8zDsZPGYKMK9PyF3Uf/pSEXy', 'professor', TRUE),
(105, 'gustavo.lima@instituicao.edu.br', '$2y$12$WcLuvJQvkySyGK7hetp8bOhOyIN0ekkoPcNVSNtfFGbRB7tbU2356', 'professor', TRUE),
-- Administradores: senha inicial = registro
(106, 'admin.regional@instituicao.edu.br', '$2y$12$QXoDwswWUaRV35t3/KeqJeILtvPsJjnPehylIGk/u9GVcfste5uey', 'administrador', TRUE),
(107, 'admin.local@instituicao.edu.br', '$2y$12$fPObs1wup5iu4xT13zV9.OrYhqMxqxgM9jQdEsDzt7iRyLKgeWFIG', 'administrador', TRUE),
-- Alunos 10-24: senha inicial = 20261TSI010 ... 20261TSI024
(108, 'aluno010@aluno.edu.br', '$2y$12$sGwp26bBnXSZF30djdEz4OzF28mPFwOr1mNnT22KycBsLytJiYahu', 'aluno', TRUE),
(109, 'aluno011@aluno.edu.br', '$2y$12$m/7pN3v38re038V/ykc1GO05tIjmm3g8oUBmcqQH64fN6NwlffCka', 'aluno', TRUE),
(110, 'aluno012@aluno.edu.br', '$2y$12$pGYcpPn3/Y9OCK58parJ5OmU8mg.E0ODH1kEPb3fvrQVuRLzmT6re', 'aluno', TRUE),
(111, 'aluno013@aluno.edu.br', '$2y$12$434dNfqV2T.7trQ5VBq.oevorJKnYf.uIUNyurDgsLyYpRVpAmwk.', 'aluno', TRUE),
(112, 'aluno014@aluno.edu.br', '$2y$12$j7n1pZkMZANytbHA5xNOieYJH5wZAm.BDWMNgP9wphk19KBrSDdsS', 'aluno', TRUE),
(113, 'aluno015@aluno.edu.br', '$2y$12$rmSosDbuLNWKyh8bGJ/5wum8/yumjlS71yt04ETuAAFqkrJmovqHS', 'aluno', TRUE),
(114, 'aluno016@aluno.edu.br', '$2y$12$bTDcIG75pxqazJcg2XR9z.Gla.CWLvo/NpCQ57jeqwVtpOeYATUoG', 'aluno', TRUE),
(115, 'aluno017@aluno.edu.br', '$2y$12$kDCuVIkkzw97ABglBD3Rl.MkneYmbKkLREqx5uM6Ao3FpPb.jDO2i', 'aluno', TRUE),
(116, 'aluno018@aluno.edu.br', '$2y$12$BCG5sKbR3CbIebeHdxWLeeZ66kGapaUXcNaYSD5FkUUlhJKeMi/M2', 'aluno', TRUE),
(117, 'aluno019@aluno.edu.br', '$2y$12$JadDI9SSwj0uDfCAfOO1tedF55.jqbMmxw/q087MQsok9qDgAJlAq', 'aluno', TRUE),
(118, 'aluno020@aluno.edu.br', '$2y$12$1RB7xaw8NxMFyDqq2QZbve/6dJe1mRzbap8kl0mPX77mjLdEvXZ3q', 'aluno', TRUE),
(119, 'aluno021@aluno.edu.br', '$2y$12$cYB/9NmRd5ukGFEUvzyp5ubVsmcWVxjLQqVFsTINXS2P9X19Cniqm', 'aluno', TRUE),
(120, 'aluno022@aluno.edu.br', '$2y$12$Bh37NSlCsDfufEjZ3qZTbul5302v5lmiwKcTb3tLV59.N7KPPXblC', 'aluno', TRUE),
(121, 'aluno023@aluno.edu.br', '$2y$12$TeMAoG6woe8lXI0bvD9p8uRlcXkgi37rTD29HxDsPkLRiDihgjUQ.', 'aluno', TRUE),
(122, 'aluno024@aluno.edu.br', '$2y$12$EM/In6JVq3JCOcYAaoug1OIIXG0qAIz4E5WyH3OSJX2qzGiYOXSDy', 'aluno', TRUE),
-- Alunos 25-39: senha inicial = 20262TSI025 ... 20262TSI039
(123, 'aluno025@aluno.edu.br', '$2y$12$RZdYpTI3lKTahEOL4Wce/OvwGo.YHVEjzU7AfyodH0PtSTJwBsFRW', 'aluno', TRUE),
(124, 'aluno026@aluno.edu.br', '$2y$12$8HTVtvv//wyN7VhPn5cHK.7WY2pc6LRoG6.1eQykfkB5JDNk3KGn.', 'aluno', TRUE),
(125, 'aluno027@aluno.edu.br', '$2y$12$l.5BuzkMqeDwIh0Ixa.V4ONoK1EJfDnPEG3aTrlLtkP82.LJ3vqwO', 'aluno', TRUE),
(126, 'aluno028@aluno.edu.br', '$2y$12$w79NM3eHRz7iM/kn.39ApOp7JG2Yo.8PFWl4swA3kViy7vUpf1awG', 'aluno', TRUE),
(127, 'aluno029@aluno.edu.br', '$2y$12$3xmmTxW6NKLbjKS8Lp5DlOHqSaIKPPOALxlAP92/Pcf7aTFUt4qbO', 'aluno', TRUE),
(128, 'aluno030@aluno.edu.br', '$2y$12$mbjJdxYBZ9Whr/UyCogLAOOtCc1I/0JodbbrD8n3FVRMyOaddNoYC', 'aluno', TRUE),
(129, 'aluno031@aluno.edu.br', '$2y$12$50OtZzHraC0V7z5DR6GPDuINyD0lN4QmnPYMuGFP02mjLnegtNcbC', 'aluno', TRUE),
(130, 'aluno032@aluno.edu.br', '$2y$12$2Tz87fymDu0qzrD1b9aQuufZI0tknbXqF3lg6g7eg1DZ5LaD.o1v2', 'aluno', TRUE),
(131, 'aluno033@aluno.edu.br', '$2y$12$e2TU6XB.32ZTMjHuj5Iovus2.FiRpvSS6Oeo1z/jRS7sgYHn4Qn46', 'aluno', TRUE),
(132, 'aluno034@aluno.edu.br', '$2y$12$EwO0..WCz8CTv0b00P030.5xVIibU0LC/n.1e4iUg/.Lwt77W98ii', 'aluno', TRUE),
(133, 'aluno035@aluno.edu.br', '$2y$12$LmfQmBTBPFDcszUO9dc.VeXQ1rnHz8e8hMBe9LExYnX5cvrsufs7O', 'aluno', TRUE),
(134, 'aluno036@aluno.edu.br', '$2y$12$ul5yCkqHS1xK.0nHIfxlxe2fSB8OJPJwsu7mvXtez2pz5uXRitF.S', 'aluno', TRUE),
(135, 'aluno037@aluno.edu.br', '$2y$12$Ml.t9SHYk5b4A2G3cBVBsuYCodBQUTJUFKuaOKj0YYfR0cG9lL3k.', 'aluno', TRUE),
(136, 'aluno038@aluno.edu.br', '$2y$12$mam9MsndyWqVdHlPIfpGnOsmFKFStzAsBvfdsmkDNjXcZ7uPJICyC', 'aluno', TRUE),
(137, 'aluno039@aluno.edu.br', '$2y$12$0uOY9yo5nT0IGbPrnq0wKOhiRyK7M0qc.h9frmttt8zZ2PJLvkucC', 'aluno', TRUE);

-- ----------------------------------------------------------------------------
-- 3. PERFIS
-- ----------------------------------------------------------------------------
INSERT INTO administradores (id, usuario_id, nome_completo, registro) VALUES
(3, 106, 'Administrador Regional', 'ADM-000003'),
(4, 107, 'Administrador Local', 'ADM-000004');

INSERT INTO professores (id, usuario_id, nome_completo, registro) VALUES
(4, 100, 'Profa. Ana Beatriz Nunes', 'SIAPE-200001'),
(5, 101, 'Prof. Rafael Antunes', 'SIAPE-200002'),
(6, 102, 'Profa. Camila Ferreira', 'SIAPE-200003'),
(7, 103, 'Prof. Diego Marques', 'SIAPE-200004'),
(8, 104, 'Profa. Elisa Barbosa', 'SIAPE-200005'),
(9, 105, 'Prof. Gustavo Lima', 'SIAPE-200006');

INSERT INTO alunos (id, usuario_id, nome_completo, matricula, ano_matricula, semestre_entrada) VALUES
(10, 108, 'Ana Clara Ribeiro', '20261TSI010', 2026, 1),
(11, 109, 'Bruno Henrique Dias', '20261TSI011', 2026, 1),
(12, 110, 'Carla Patrícia Gomes', '20261TSI012', 2026, 1),
(13, 111, 'Daniel Oliveira Costa', '20261TSI013', 2026, 1),
(14, 112, 'Eduarda Martins', '20261TSI014', 2026, 1),
(15, 113, 'Felipe Andrade', '20261TSI015', 2026, 1),
(16, 114, 'Gabriela Nogueira', '20261TSI016', 2026, 1),
(17, 115, 'Hugo Leonardo Prado', '20261TSI017', 2026, 1),
(18, 116, 'Isabela Cardoso', '20261TSI018', 2026, 1),
(19, 117, 'João Victor Sampaio', '20261TSI019', 2026, 1),
(20, 118, 'Karina Barreto', '20261TSI020', 2026, 1),
(21, 119, 'Lucas Eduardo Vieira', '20261TSI021', 2026, 1),
(22, 120, 'Mariana Azevedo', '20261TSI022', 2026, 1),
(23, 121, 'Nicolas Ferraz', '20261TSI023', 2026, 1),
(24, 122, 'Olívia Santana', '20261TSI024', 2026, 1),
(25, 123, 'Pedro Henrique Rocha', '20262TSI025', 2026, 2),
(26, 124, 'Queila Almeida', '20262TSI026', 2026, 2),
(27, 125, 'Renata Cavalcanti', '20262TSI027', 2026, 2),
(28, 126, 'Samuel Teixeira', '20262TSI028', 2026, 2),
(29, 127, 'Tatiane Melo', '20262TSI029', 2026, 2),
(30, 128, 'Uéliton Gomes', '20262TSI030', 2026, 2),
(31, 129, 'Vanessa Lira', '20262TSI031', 2026, 2),
(32, 130, 'Wesley Campos', '20262TSI032', 2026, 2),
(33, 131, 'Ximena Duarte', '20262TSI033', 2026, 2),
(34, 132, 'Yara Nascimento', '20262TSI034', 2026, 2),
(35, 133, 'Yuri Albuquerque', '20262TSI035', 2026, 2),
(36, 134, 'Beatriz Pinheiro', '20262TSI036', 2026, 2),
(37, 135, 'Cauê Menezes', '20262TSI037', 2026, 2),
(38, 136, 'Débora Freitas', '20262TSI038', 2026, 2),
(39, 137, 'Emanuelly Castro', '20262TSI039', 2026, 2);

-- ----------------------------------------------------------------------------
-- 4. DISCIPLINAS E MATRÍCULAS
-- ----------------------------------------------------------------------------
INSERT INTO disciplinas (id, curso_id, professor_id, nome, codigo) VALUES
(4, 3, 4, 'Banco de Dados Avançado', 'TSIA-BDA04'),
(5, 5, 5, 'Engenharia de Software II', 'ES-ESW05'),
(6, 4, 6, 'Pesquisa com Usuários', 'ADS-PU06'),
(7, 4, 7, 'Algoritmos Avançados', 'ADS-AA07'),
(8, 5, 8, 'Arquitetura de Microsserviços', 'ES-AM08'),
(9, 6, 9, 'Administração de SGBD', 'BD-ASGBD09'),
(10, 3, 4, 'Projeto Integrador I', 'TSIA-PI10'),
(11, 5, 5, 'Testes de Software', 'ES-TS11'),
(12, 4, 6, 'Design Systems', 'ADS-DS12'),
(13, 6, 7, 'Modelagem de Dados', 'BD-MD13');

INSERT INTO disciplina_aluno (disciplina_id, aluno_id) VALUES
(4, 10), (4, 11), (4, 12), (4, 13), (4, 14), (4, 35), (4, 36), (4, 37), (4, 38), (4, 39),
(5, 15), (5, 16), (5, 17), (5, 18), (5, 19),
(6, 20), (6, 21), (6, 22), (6, 23), (6, 24),
(7, 25), (7, 26), (7, 27), (7, 28), (7, 29),
(8, 30), (8, 31), (8, 32), (8, 33), (8, 34),
(9, 35), (9, 36), (9, 37), (9, 38), (9, 39),
(10, 10), (10, 11), (10, 12), (10, 13), (10, 14),
(11, 15), (11, 16), (11, 17), (11, 18), (11, 19),
(12, 20), (12, 21), (12, 22), (12, 23), (12, 24),
(13, 25), (13, 26), (13, 27), (13, 28), (13, 29);

-- ----------------------------------------------------------------------------
-- 5. SEMINÁRIOS, DATAS E CRITÉRIOS
-- PR-07: nenhum seminário repete a mesma data com o mesmo horário.
-- O seminário 4 tem duas datas concluídas (C-32); o 8 tem datas com o mesmo
-- horário em dias diferentes e horários diferentes na mesma data.
-- ----------------------------------------------------------------------------
INSERT INTO seminarios (id, disciplina_id, professor_id, titulo, descricao, tempo_apresentacao, peso_professor, peso_alunos, status) VALUES
(4, 4, 4, 'Seminário de Banco de Dados Avançado', 'Comparação de estratégias de indexação e normalização.', 20, 70, 30, 'concluido'),
(5, 5, 5, 'Seminário de Engenharia de Software II', 'Apresentação de arquitetura e práticas de testes.', 15, 60, 40, 'concluido'),
(6, 6, 6, 'Seminário de Pesquisa com Usuários', 'Estudos de caso de entrevistas e testes de usabilidade.', 18, 50, 50, 'agendado'),
(7, 7, 7, 'Seminário de Algoritmos Avançados', 'Análise de complexidade e estruturas de dados.', 20, 65, 35, 'agendado'),
(8, 8, 8, 'Microsserviços em Prática', 'Comunicação, resiliência e observabilidade entre serviços.', 25, 70, 30, 'agendado'),
(9, 9, 9, 'Seminário de Administração de SGBD', 'Rotinas de backup, restauração e monitoramento.', 20, 60, 40, 'agendado'),
(10, 10, 4, 'Projeto Integrador I', 'Integração das disciplinas do primeiro período.', 15, 80, 20, 'concluido'),
(11, 11, 5, 'Seminário de Testes de Software', 'Planejamento e execução de suítes de testes.', 15, 60, 40, 'em_andamento');

INSERT INTO seminario_datas (id, seminario_id, data_apresentacao, horario, status, iniciado_em, encerrado_em) VALUES
(7, 4, '2026-10-05', '14:00:00', 'concluida', '2026-10-05 14:00:00', '2026-10-05 14:45:00'),
(8, 4, '2026-10-12', '14:00:00', 'concluida', '2026-10-12 14:00:00', '2026-10-12 14:42:00'),
(9, 5, '2026-10-20', '10:00:00', 'concluida', '2026-10-20 10:00:00', '2026-10-20 10:35:00'),
(10, 6, '2026-11-03', '19:00:00', 'agendada', NULL, NULL),
(11, 6, '2026-11-10', '19:00:00', 'agendada', NULL, NULL),
(12, 7, '2026-11-17', '14:00:00', 'agendada', NULL, NULL),
(13, 8, '2026-11-24', '09:00:00', 'agendada', NULL, NULL),
(14, 8, '2026-12-01', '14:00:00', 'agendada', NULL, NULL),
(15, 8, '2026-12-01', '10:00:00', 'agendada', NULL, NULL),
(16, 9, '2026-12-08', '13:00:00', 'agendada', NULL, NULL),
(17, 10, '2026-09-15', '15:00:00', 'concluida', '2026-09-15 15:00:00', '2026-09-15 15:40:00'),
(18, 11, '2026-12-15', '11:00:00', 'em_andamento', '2026-12-15 11:00:00', NULL);

INSERT INTO seminario_criterios (id, seminario_id, nome_criterio, peso_criterio, tipo_avaliacao) VALUES
(10, 4, 'Modelagem ER', 50, 'grupo'),
(11, 4, 'Otimização de consultas', 50, 'grupo'),
(12, 5, 'Arquitetura de testes', 60, 'grupo'),
(13, 5, 'Comunicação individual', 40, 'individual'),
(14, 6, 'Pesquisa com usuários', 50, 'grupo'),
(15, 6, 'Apresentação do protótipo', 50, 'grupo'),
(16, 7, 'Complexidade dos algoritmos', 100, 'grupo'),
(17, 8, 'Comunicação entre serviços', 70, 'grupo'),
(18, 8, 'Observabilidade', 30, 'individual'),
(19, 9, 'Backup e restore', 100, 'grupo'),
(20, 10, 'Integração entre disciplinas', 100, 'grupo'),
(21, 11, 'Casos de teste', 60, 'grupo'),
(22, 11, 'Execução da suíte', 40, 'grupo');

-- ----------------------------------------------------------------------------
-- 6. GRUPOS E VÍNCULOS
-- PR-12: nenhum aluno aparece em dois grupos de datas diferentes do mesmo
-- seminário (o seminário 4 tem duas datas com conjuntos disjuntos).
-- ----------------------------------------------------------------------------
INSERT INTO grupos (id, seminario_data_id, tema, ordem_apresentacao, status) VALUES
(7, 7, 'Índices B-Tree e chaves estrangeiras', 1, 'avaliado'),
(8, 7, 'Normalização até 3FN', 2, 'avaliado'),
(9, 8, 'Consultas analíticas e CTEs', 1, 'avaliado'),
(10, 8, 'Particionamento de tabelas', 2, 'avaliado'),
(11, 9, 'Testes pirâmide em CI', 1, 'avaliado'),
(12, 9, 'Contratos de API e mocks', 2, 'avaliado'),
(13, 17, 'Integração de sensores e API', 1, 'avaliado'),
(14, 18, 'Suíte de testes de regressão', 1, 'pendente'),
(15, 10, 'Entrevistas com usuários reais', 1, 'pendente'),
(16, 13, 'Malha de serviços e circuit breaker', 1, 'pendente');

INSERT INTO grupo_alunos (grupo_id, aluno_id) VALUES
(7, 10), (7, 11),
(8, 12), (8, 13),
(9, 14), (9, 35),
(10, 36), (10, 37),
(11, 15), (11, 16),
(12, 17),
(13, 30), (13, 31),
(14, 18), (14, 19),
(15, 20), (15, 21),
(16, 32), (16, 33);

-- ----------------------------------------------------------------------------
-- 7. CHAMADA
-- ----------------------------------------------------------------------------
INSERT INTO presencas (seminario_data_id, aluno_id, presente) VALUES
(7, 10, 1), (7, 11, 1), (7, 12, 1), (7, 13, 1), (7, 14, 1), (7, 35, 1), (7, 36, 0), (7, 37, 1), (7, 38, 1), (7, 39, 1),
(8, 10, 1), (8, 11, 1), (8, 12, 1), (8, 13, 1), (8, 14, 1), (8, 35, 1), (8, 36, 1), (8, 37, 1), (8, 38, 1), (8, 39, 1),
(9, 15, 1), (9, 16, 1), (9, 17, 1), (9, 18, 1), (9, 19, 0),
(10, 20, 1), (10, 21, 1), (10, 22, 1), (10, 23, 1), (10, 24, 1),
(13, 30, 1), (13, 31, 1), (13, 32, 1), (13, 33, 1), (13, 34, 1),
(17, 30, 1), (17, 31, 1), (17, 32, 1), (17, 33, 1), (17, 34, 1),
(18, 15, 1), (18, 16, 1), (18, 17, 1), (18, 18, 1), (18, 19, 1);

-- ----------------------------------------------------------------------------
-- 8. NOTAS E FEEDBACKS DAS DATAS CONCLUÍDAS
-- ----------------------------------------------------------------------------
INSERT INTO avaliacoes_notas (seminario_data_id, grupo_id, criterio_id, avaliador_id, tipo_avaliador, aluno_avaliado_id, nota) VALUES
-- Data 7 — seminário 4, professor 4
(7, 7, 10, 4, 'professor', NULL, 9.20),
(7, 7, 11, 4, 'professor', NULL, 8.80),
(7, 8, 10, 4, 'professor', NULL, 8.50),
(7, 8, 11, 4, 'professor', NULL, 9.00),
(7, 7, 10, 12, 'aluno', NULL, 9.00),
(7, 8, 10, 11, 'aluno', NULL, 8.50),
-- Data 8 — seminário 4, professor 4
(8, 9, 10, 4, 'professor', NULL, 9.50),
(8, 9, 11, 4, 'professor', NULL, 9.10),
(8, 10, 10, 4, 'professor', NULL, 8.70),
(8, 10, 11, 4, 'professor', NULL, 8.90),
-- Data 9 — seminário 5, professor 5 — critério 13 é individual
(9, 11, 12, 5, 'professor', NULL, 9.30),
(9, 11, 13, 5, 'professor', 15, 9.00),
(9, 11, 13, 5, 'professor', 16, 8.80),
(9, 12, 12, 5, 'professor', NULL, 8.60),
(9, 12, 13, 5, 'professor', 17, 9.20),
-- Data 17 — seminário 10, professor 4
(17, 13, 20, 4, 'professor', NULL, 9.40);

INSERT INTO avaliacoes_feedbacks (seminario_data_id, grupo_id, avaliador_id, tipo_avaliador, feedback_texto) VALUES
(7, 7, 4, 'professor', 'Boa explicação sobre índices e integridade referencial.'),
(7, 8, 4, 'professor', 'Normalização bem apresentada; faltou exemplificar exceções.'),
(7, 7, 12, 'aluno', 'Olhar interessante sobre custo de manutenção dos índices.'),
(8, 9, 4, 'professor', 'CTEs bem estruturadas e consultas legíveis.'),
(8, 10, 4, 'professor', 'Particionamento explicado com clareza.'),
(9, 11, 5, 'professor', 'Suíte em CI muito bem organizada.'),
(9, 12, 5, 'professor', 'Mocks bem aplicados nos contratos de API.'),
(17, 13, 4, 'professor', 'Integração entre disciplinas madura e bem documentada.');

-- ============================================================================
-- RESUMO (C-36)
-- 4 cursos novos, 6 professores, 2 administradores, 30 alunos, 10 disciplinas,
-- 8 seminários, 12 datas, 13 critérios, 10 grupos, 45 presenças,
-- 16 notas e 8 feedbacks — todos com IDs explícitos e coerentes com 01-03.
-- ============================================================================
