-- ============================================================================

-- TERCEIRO TRECHO

-- ARQUIVO 3: 03_seeds_dml.sql
-- ============================================================================

USE gestao_seminarios;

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
(9, 'admin@instituicao.edu.br', '$2y$12$D2HOFxY.0uk/4hcyeGAfVeS1GgPCcKZbC4hYNz5yigvnJRlT8c85u', 'administrador', TRUE);

INSERT INTO administradores (id, usuario_id, nome_completo, registro) VALUES
(1, 9, 'Administrador do Sistema', 'ADM-000001');

INSERT INTO professores (id, usuario_id, nome_completo, registro) VALUES
(1, 7, 'Prof. Dr. Carlos Eduardo Albuquerque', 'SIAPE-102938'),
(2, 8, 'Profa. Dra. Fernanda Lima Cavalcanti', 'SIAPE-495821');

INSERT INTO alunos (id, usuario_id, nome_completo, matricula, ano_matricula, semestre_entrada) VALUES
(1, 1, 'Tacila Souza Silva', '20261TSI001', 2026, 1),
(2, 2, 'Nathasha Scanoni', '20261TSI002', 2026, 1),
(3, 3, 'Lucas Gabriel Mendes', '20261TSI003', 2026, 1),
(4, 4, 'Beatriz Helena Costa', '20261TSI004', 2026, 1),
(5, 5, 'Rafael Oliveira Santos', '20262TSI005', 2026, 2),
(6, 6, 'Juliana Martins Pereira', '20262TSI006', 2026, 2);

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
(2, 1, 'Grupo B: Normalização (1FN à 3FN) e Relacionamentos Polimórficos', 2, 'pendente');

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
(1, 1, 3, 1, 'professor', 3, 8.80);

INSERT INTO avaliacoes_feedbacks (seminario_data_id, grupo_id, avaliador_id, tipo_avaliador, feedback_texto) VALUES
(1, 1, 1, 'professor', 'Excelente demonstração prática dos índices compostos e clareza na explicação das constraints.');