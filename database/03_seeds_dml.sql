-- ============================================================================

-- TERCEIRO TRECHO

-- ARQUIVO 3: 03_seeds_dml.sql
-- ============================================================================

USE gestao_seminarios;
SET NAMES utf8mb4;

INSERT INTO cursos (id, sigla, nome, descricao) VALUES
(1, 'TSI', 'Tecnologia em Sistemas para Internet', 'Curso superior focado em desenvolvimento Full Stack, banco de dados, redes e design de interação.'),
(2, 'ES', 'Engenharia de Software', 'Curso voltado à arquitetura, qualidade e gestão de projetos de software.');

-- Credencial inicial: matricula (alunos) ou registro (professores/administradores).
-- Os hashes abaixo foram gerados com password_hash() do PHP; primeiro_acesso = TRUE.
INSERT INTO usuarios (id, email, senha_hash, tipo_usuario, primeiro_acesso) VALUES
(1, 'tacila.souza@aluno.edu.br', '$2y$12$UbQTrJskRMmJYYBGxz6CGuH/e9gPJC0UAXVa4xHKns.aYCPaDBDna', 'aluno', TRUE),
(2, 'nathasha.scanoni@aluno.edu.br', '$2y$12$8gX20HBxUWcO3ajDS3HedObJc8M7hi/uUq7EtduGHdmUrlwwok.6O', 'aluno', TRUE),
(3, 'lucas.mendes@aluno.edu.br', '$2y$12$l52SrRdRgFaM1/ZtG2DCmunPDvcoEn5gKPM5k2S1dSUTEtrOVCHSy', 'aluno', TRUE),
(4, 'beatriz.costa@aluno.edu.br', '$2y$12$hVGocNhvT3mD8OFzvTO0mOPuIQwdmMkgUxzz9XFcqvC7JhRtgwtiW', 'aluno', TRUE),
(5, 'rafael.santos@aluno.edu.br', '$2y$12$qC/yvRxzOXr37UpS7iOtEuCaEfaNEmmtvVzOITz3Cf9xPLYYZOoAy', 'aluno', TRUE),
(6, 'juliana.pereira@aluno.edu.br', '$2y$12$aoH.gq4jGFthE2RtwzkbT.Ysstv0iE.D0nqpdNN5vp1igHHdKDFx.', 'aluno', TRUE),
(7, 'carlos.albuquerque@instituicao.edu.br', '$2y$12$HqB3aVXQcPv/J2Gjy9ea3.DBqr3BZ/gNqZ3XcfqgSqI80su6QmeZC', 'professor', TRUE),
(8, 'fernanda.cavalcanti@instituicao.edu.br', '$2y$12$Md/xR9krbbt9Dv7yeFLRVebkkONqSxa5GH71ShxdxlhZ7cYEFLKSC', 'professor', TRUE),
(9, 'admin@instituicao.edu.br', '$2y$12$D2HOFxY.0uk/4hcyeGAfVeS1GgPCcKZbC4hYNz5yigvnJRlT8c85u', 'administrador', TRUE),
(10, 'bruno.lima@aluno.edu.br', '$2y$12$k9tnvfoSuBeTapT1vLyxteF0CEca.cVge/WfPW.LbIt6AsJZA43n2', 'aluno', TRUE),
(11, 'camila.rocha@aluno.edu.br', '$2y$12$b6ZpvFaPmkk/4QBOWRXHJ.AAftbch2PpmO.sUB6xLxHHbPt36b/Y2', 'aluno', TRUE),
(12, 'diego.alves@aluno.edu.br', '$2y$12$R/sF5cCXeQ6ldzA7EAR7/Oqq.SdFN5m67sqAfA1BXToITZBIIkYy.', 'aluno', TRUE),
(13, 'ana.soares@instituicao.edu.br', '$2y$12$MS.HN4xRwHh.eLcjlKSXp.eFtoWhSYH8Sy7UfD2eUBixAMRU5KIy2', 'professor', TRUE),
(14, 'admin2@instituicao.edu.br', '$2y$12$AlNtdw/Y4VIVUiP6F1QCXeoj1JHwBQ8ckaWk.VJcGtkGJQe.emKty', 'administrador', TRUE);

INSERT INTO administradores (id, usuario_id, nome_completo, registro) VALUES
(1, 9, 'Administrador do Sistema', 'ADM-000001'),
(2, 14, 'Ana Paula Soares', 'ADM-000002');

INSERT INTO professores (id, usuario_id, nome_completo, registro) VALUES
(1, 7, 'Prof. Dr. Carlos Eduardo Albuquerque', 'SIAPE-102938'),
(2, 8, 'Profa. Dra. Fernanda Lima Cavalcanti', 'SIAPE-495821'),
(3, 13, 'Profa. Ana Soares', 'SIAPE-773310');

INSERT INTO alunos (id, usuario_id, nome_completo, matricula, ano_matricula, semestre_entrada) VALUES
(1, 1, 'Tacila Souza Silva', '20261TSI001', 2026, 1),
(2, 2, 'Nathasha Scanoni', '20261TSI002', 2026, 1),
(3, 3, 'Lucas Gabriel Mendes', '20261TSI003', 2026, 1),
(4, 4, 'Beatriz Helena Costa', '20261TSI004', 2026, 1),
(5, 5, 'Rafael Oliveira Santos', '20262TSI005', 2026, 2),
(6, 6, 'Juliana Martins Pereira', '20262TSI006', 2026, 2),
(7, 10, 'Bruno Lima', '20261TSI007', 2026, 1),
(8, 11, 'Camila Rocha', '20261TSI008', 2026, 1),
(9, 12, 'Diego Alves', '20262TSI009', 2026, 2);

INSERT INTO disciplinas (id, curso_id, professor_id, nome, codigo) VALUES
(1, 1, 1, 'Banco de Dados Relacionais', 'TSI-BDR01'),
(2, 1, 2, 'Design de Interação e UX', 'TSI-DIU02'),
(3, 1, NULL, 'Arquitetura de Computadores', 'TSI-ARC03');

INSERT INTO disciplina_aluno (disciplina_id, aluno_id) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6);

INSERT INTO seminarios (id, disciplina_id, professor_id, titulo, descricao, tempo_apresentacao, peso_professor, peso_alunos, status) VALUES
(1, 1, 1, 'Seminário Integrador: Modelagem e Otimização SQL', 'Apresentação prática de modelagem relacional, indexação e normalização.', 20, 70, 30, 'em_andamento');

INSERT INTO seminario_datas (id, seminario_id, data_apresentacao, horario, status) VALUES
(1, 1, '2026-11-24', '14:00:00', 'concluida'),
(2, 1, '2026-12-01', '14:00:00', 'agendada');

INSERT INTO seminario_criterios (id, seminario_id, nome_criterio, peso_criterio, tipo_avaliacao) VALUES
(1, 1, 'Qualidade da Modelagem e Script SQL', 40, 'grupo'),
(2, 1, 'Organização Visual dos Slides e Tempo', 20, 'grupo'),
(3, 1, 'Domínio Técnico e Oratória Individual', 40, 'individual');

INSERT INTO grupos (id, seminario_data_id, tema, ordem_apresentacao, status) VALUES
(1, 1, 'Grupo A: Arquitetura InnoDB, Índices B-Tree e ACID', 1, 'avaliado'),
(2, 1, 'Grupo B: Normalização (1FN à 3FN) e Relacionamentos Polimórficos', 2, 'avaliado');

INSERT INTO grupo_alunos (grupo_id, aluno_id) VALUES
(1, 1), (1, 2), (1, 3),
(2, 4), (2, 5);

INSERT INTO presencas (seminario_data_id, aluno_id, presente) VALUES
(1, 1, 1), (1, 2, 1), (1, 3, 1), (1, 4, 1), (1, 5, 1), (1, 6, 0);

INSERT INTO avaliacoes_notas (seminario_data_id, grupo_id, criterio_id, avaliador_id, tipo_avaliador, aluno_avaliado_id, nota) VALUES
(1, 1, 1, 1, 'professor', NULL, 9.50),
(1, 1, 2, 1, 'professor', NULL, 9.00),
(1, 1, 3, 1, 'professor', 1, 10.00),
(1, 1, 3, 1, 'professor', 2, 9.50),
(1, 1, 3, 1, 'professor', 3, 8.80),
(1, 2, 1, 1, 'professor', NULL, 8.70),
(1, 2, 2, 1, 'professor', NULL, 9.20),
(1, 2, 3, 1, 'professor', 4, 9.00),
(1, 2, 3, 1, 'professor', 5, 8.60);

INSERT INTO avaliacoes_feedbacks (seminario_data_id, grupo_id, avaliador_id, tipo_avaliador, feedback_texto) VALUES
(1, 1, 1, 'professor', 'Excelente demonstração prática dos índices compostos e clareza na explicação das constraints.'),
(1, 2, 1, 'professor', 'Boa cobertura dos níveis de normalização.');

-- ============================================================================
-- Dados adicionais para testes de integração (perfis múltiplos e vários seminários)
-- ============================================================================

INSERT INTO disciplina_aluno (disciplina_id, aluno_id) VALUES
(2, 7), (2, 8), (2, 9),
(3, 7), (3, 8), (3, 9);

INSERT INTO seminarios (id, disciplina_id, professor_id, titulo, descricao, tempo_apresentacao, peso_professor, peso_alunos, status) VALUES
(2, 2, 2, 'Seminário de Design de Interação', 'Apresentação de protótipos e heurísticas de usabilidade.', 15, 60, 40, 'concluido'),
(3, 3, 3, 'Seminário de Arquitetura de Computadores', 'Estudo de caso de pipelines e organização de memória.', 25, 70, 30, 'agendado');

INSERT INTO seminario_datas (id, seminario_id, data_apresentacao, horario, status, iniciado_em, encerrado_em) VALUES
(4, 2, '2026-11-20', '10:00:00', 'concluida', '2026-11-20 10:00:00', '2026-11-20 10:22:00'),
(5, 3, '2026-12-15', '09:00:00', 'agendada', NULL, NULL),
(6, 3, '2026-12-18', '09:00:00', 'agendada', NULL, NULL);

INSERT INTO seminario_criterios (id, seminario_id, nome_criterio, peso_criterio, tipo_avaliacao) VALUES
(6, 2, 'Clareza do protótipo', 50, 'grupo'),
(7, 2, 'Fundamentação das heurísticas', 50, 'grupo'),
(8, 3, 'Correção técnica', 60, 'grupo'),
(9, 3, 'Comunicação individual', 40, 'individual');

INSERT INTO grupos (id, seminario_data_id, tema, ordem_apresentacao, status) VALUES
(4, 4, 'Grupo: Heurísticas de Nielsen', 1, 'avaliado'),
(5, 4, 'Grupo: Testes com usuários', 2, 'avaliado'),
(6, 5, 'Grupo: Pipeline de instruções', 1, 'pendente');

INSERT INTO grupo_alunos (grupo_id, aluno_id) VALUES
(4, 7), (4, 8),
(5, 9),
(6, 1), (6, 2);

INSERT INTO presencas (seminario_data_id, aluno_id, presente) VALUES
(4, 7, 1), (4, 8, 1), (4, 9, 1),
(5, 1, 1), (5, 2, 1),
(6, 1, 1), (6, 2, 0);

INSERT INTO avaliacoes_notas (seminario_data_id, grupo_id, criterio_id, avaliador_id, tipo_avaliador, aluno_avaliado_id, nota) VALUES
(4, 4, 6, 2, 'professor', NULL, 9.00),
(4, 4, 7, 2, 'professor', NULL, 8.50),
(4, 5, 6, 2, 'professor', NULL, 7.80),
(4, 5, 7, 2, 'professor', NULL, 8.00);

INSERT INTO avaliacoes_feedbacks (seminario_data_id, grupo_id, avaliador_id, tipo_avaliador, feedback_texto) VALUES
(4, 4, 2, 'professor', 'Protótipo bem estruturado e heurísticas bem justificadas.'),
(4, 5, 2, 'professor', 'Boa execução, mas faltou profundidade na análise dos testes.');