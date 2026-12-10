-- Verificações de integridade da modelagem de autenticação.
-- Todas as consultas abaixo devem retornar 0 linhas (exceto a última, informativa).
USE gestao_seminarios;

-- Usuários sem perfil correspondente.
SELECT u.id, u.email, u.tipo_usuario
FROM usuarios u
LEFT JOIN alunos a ON a.usuario_id = u.id
LEFT JOIN professores p ON p.usuario_id = u.id
LEFT JOIN administradores ad ON ad.usuario_id = u.id
WHERE a.id IS NULL AND p.id IS NULL AND ad.id IS NULL;

-- Perfis sem usuário correspondente.
SELECT 'alunos' AS origem, id FROM alunos WHERE usuario_id NOT IN (SELECT id FROM usuarios)
UNION ALL
SELECT 'professores', id FROM professores WHERE usuario_id NOT IN (SELECT id FROM usuarios)
UNION ALL
SELECT 'administradores', id FROM administradores WHERE usuario_id NOT IN (SELECT id FROM usuarios);

-- Tipo de usuário incoerente com a tabela de perfil.
SELECT u.id, u.tipo_usuario FROM usuarios u JOIN alunos a ON a.usuario_id = u.id WHERE u.tipo_usuario <> 'aluno'
UNION ALL
SELECT u.id, u.tipo_usuario FROM usuarios u JOIN professores p ON p.usuario_id = u.id WHERE u.tipo_usuario <> 'professor'
UNION ALL
SELECT u.id, u.tipo_usuario FROM usuarios u JOIN administradores ad ON ad.usuario_id = u.id WHERE u.tipo_usuario <> 'administrador';

-- E-mails duplicados (a restrição UNIQUE já impede, mas a checagem documenta a regra).
SELECT email, COUNT(*) AS total FROM usuarios GROUP BY email HAVING COUNT(*) > 1;

-- Resumo informativo.
SELECT
    (SELECT COUNT(*) FROM usuarios) AS usuarios,
    (SELECT COUNT(*) FROM alunos) AS alunos,
    (SELECT COUNT(*) FROM professores) AS professores,
    (SELECT COUNT(*) FROM administradores) AS administradores;
