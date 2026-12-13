<?php

declare(strict_types=1);

function turma_ids_aluno(PDO $pdo, int $alunoId): array
{
    $stmt = $pdo->prepare(
        'SELECT disciplina_id
         FROM disciplina_aluno
         WHERE aluno_id = ?
         ORDER BY disciplina_id'
    );

    $stmt->execute([$alunoId]);

    return array_column(
        $stmt->fetchAll(),
        'disciplina_id'
    );
}

function turma_ids_professor(PDO $pdo, int $professorId): array
{
    $stmt = $pdo->prepare(
        'SELECT id
         FROM disciplinas
         WHERE professor_id = ?
         ORDER BY id'
    );

    $stmt->execute([$professorId]);

    return array_column(
        $stmt->fetchAll(),
        'id'
    );
}

function turmas_por_alunos(PDO $pdo, array $ids): array
{
    if ($ids === []) {
        return [];
    }

    $marcadores = implode(
        ',',
        array_fill(0, count($ids), '?')
    );

    $stmt = $pdo->prepare(
        "SELECT aluno_id, disciplina_id
         FROM disciplina_aluno
         WHERE aluno_id IN ({$marcadores})
         ORDER BY disciplina_id"
    );

    $stmt->execute($ids);

    $mapa = [];

    foreach ($stmt->fetchAll() as $linha) {
        $mapa[(int) $linha['aluno_id']][] =
            (int) $linha['disciplina_id'];
    }

    return $mapa;
}

function turmas_por_professores(PDO $pdo, array $ids): array
{
    if ($ids === []) {
        return [];
    }

    $marcadores = implode(
        ',',
        array_fill(0, count($ids), '?')
    );

    $stmt = $pdo->prepare(
        "SELECT professor_id, id
         FROM disciplinas
         WHERE professor_id IN ({$marcadores})
         ORDER BY id"
    );

    $stmt->execute($ids);

    $mapa = [];

    foreach ($stmt->fetchAll() as $linha) {
        $mapa[(int) $linha['professor_id']][] =
            (int) $linha['id'];
    }

    return $mapa;
}

// ==========================================
// LISTAR ALUNOS ATIVOS
// ==========================================

function listar_alunos(PDO $pdo, string $busca): array
{
    $sql = "SELECT
                a.id,
                a.nome_completo,
                u.email,
                a.matricula,
                a.ano_matricula,
                a.semestre_entrada
            FROM alunos a
            INNER JOIN usuarios u
                ON u.id = a.usuario_id
            WHERE u.status = 'ativo'";

    $params = [];

    if ($busca !== '') {

        $sql .= ' AND (
            a.nome_completo LIKE ?
            OR a.matricula LIKE ?
        )';

        $params[] = "%{$busca}%";
        $params[] = "%{$busca}%";
    }

    $sql .= ' ORDER BY a.nome_completo';

    $stmt = $pdo->prepare($sql);

    $stmt->execute($params);

    $linhas = $stmt->fetchAll();

    $ids = array_map(
        static fn (array $l): int => (int) $l['id'],
        $linhas
    );

    $mapa = turmas_por_alunos($pdo, $ids);

    foreach ($linhas as &$linha) {

        $linha['turma_ids'] =
            $mapa[(int) $linha['id']] ?? [];
    }

    return $linhas;
}

// ==========================================
// LISTAR PROFESSORES ATIVOS
// ==========================================

function listar_professores(PDO $pdo, string $busca): array
{
    $sql = "SELECT
                p.id,
                p.nome_completo,
                u.email,
                p.registro
            FROM professores p
            INNER JOIN usuarios u
                ON u.id = p.usuario_id
            WHERE u.status = 'ativo'";

    $params = [];

    if ($busca !== '') {

        $sql .= ' AND (
            p.nome_completo LIKE ?
            OR p.registro LIKE ?
        )';

        $params[] = "%{$busca}%";
        $params[] = "%{$busca}%";
    }

    $sql .= ' ORDER BY p.nome_completo';

    $stmt = $pdo->prepare($sql);

    $stmt->execute($params);

    $linhas = $stmt->fetchAll();

    $ids = array_map(
        static fn (array $l): int => (int) $l['id'],
        $linhas
    );

    $mapa = turmas_por_professores($pdo, $ids);

    foreach ($linhas as &$linha) {

        $linha['turma_ids'] =
            $mapa[(int) $linha['id']] ?? [];
    }

    return $linhas;
}

// ==========================================
// LISTAR ADMINISTRADORES
// ==========================================

function listar_administradores(PDO $pdo, string $busca): array
{
    $sql = "SELECT
                ad.id,
                ad.nome_completo,
                u.email,
                ad.registro
            FROM administradores ad
            INNER JOIN usuarios u
                ON u.id = ad.usuario_id
            WHERE u.status = 'ativo'";

    $params = [];

    if ($busca !== '') {

        $sql .= ' AND (
            ad.nome_completo LIKE ?
            OR ad.registro LIKE ?
        )';

        $params[] = "%{$busca}%";
        $params[] = "%{$busca}%";
    }

    $sql .= ' ORDER BY ad.nome_completo';

    $stmt = $pdo->prepare($sql);

    $stmt->execute($params);

    return $stmt->fetchAll();
}

// ==========================================
// BUSCAR ALUNO
// ==========================================

function buscar_aluno(PDO $pdo, int $id): ?array
{
    $stmt = $pdo->prepare(
        'SELECT a.*, u.email
         FROM alunos a
         INNER JOIN usuarios u
             ON u.id = a.usuario_id
         WHERE a.id = ?'
    );

    $stmt->execute([$id]);

    $linha = $stmt->fetch();

    if ($linha === false) {
        return null;
    }

    $linha['turma_ids'] =
        turma_ids_aluno($pdo, $id);

    return $linha;
}

// ==========================================
// BUSCAR PROFESSOR
// ==========================================

function buscar_professor(PDO $pdo, int $id): ?array
{
    $stmt = $pdo->prepare(
        'SELECT p.*, u.email
         FROM professores p
         INNER JOIN usuarios u
             ON u.id = p.usuario_id
         WHERE p.id = ?'
    );

    $stmt->execute([$id]);

    $linha = $stmt->fetch();

    if ($linha === false) {
        return null;
    }

    $linha['turma_ids'] =
        turma_ids_professor($pdo, $id);

    return $linha;
}

// ==========================================
// BUSCAR ADMINISTRADOR
// ==========================================

function buscar_administrador(PDO $pdo, int $id): ?array
{
    $stmt = $pdo->prepare(
        'SELECT ad.*, u.email
         FROM administradores ad
         INNER JOIN usuarios u
             ON u.id = ad.usuario_id
         WHERE ad.id = ?'
    );

    $stmt->execute([$id]);

    $linha = $stmt->fetch();

    return $linha === false
        ? null
        : $linha;
}

// ==========================================
// LISTAR CURSOS
// ==========================================

function listar_cursos(PDO $pdo): array
{
    $stmt = $pdo->query(
        'SELECT id, sigla, nome, descricao
         FROM cursos
         ORDER BY nome'
    );

    return $stmt->fetchAll();
}

// ==========================================
// LISTAR DISCIPLINAS
// ==========================================

function listar_disciplinas(
    PDO $pdo,
    ?int $cursoId
): array
{
    $sql = 'SELECT
                d.id,
                d.curso_id,
                d.nome,
                d.codigo,
                d.professor_id,
                p.nome_completo AS professor_nome
            FROM disciplinas d
            LEFT JOIN professores p
                ON p.id = d.professor_id';

    $params = [];

    if ($cursoId !== null) {

        $sql .= ' WHERE d.curso_id = ?';

        $params[] = $cursoId;
    }

    $sql .= ' ORDER BY d.nome';

    $stmt = $pdo->prepare($sql);

    $stmt->execute($params);

    $linhas = $stmt->fetchAll();

    foreach ($linhas as &$linha) {

        $stmtAlunos = $pdo->prepare(
            'SELECT aluno_id
             FROM disciplina_aluno
             WHERE disciplina_id = ?
             ORDER BY aluno_id'
        );

        $stmtAlunos->execute([
            (int) $linha['id']
        ]);

        $linha['aluno_ids'] = array_column(
            $stmtAlunos->fetchAll(),
            'aluno_id'
        );

        $linha['alunos_count'] =
            count($linha['aluno_ids']);
    }

    return $linhas;
}

// ==========================================
// BUSCAR DISCIPLINA
// ==========================================

function buscar_disciplina(
    PDO $pdo,
    int $id
): ?array
{
    $stmt = $pdo->prepare(
        'SELECT
            d.id,
            d.curso_id,
            d.nome,
            d.codigo,
            d.professor_id,
            p.nome_completo AS professor_nome
         FROM disciplinas d
         LEFT JOIN professores p
             ON p.id = d.professor_id
         WHERE d.id = ?'
    );

    $stmt->execute([$id]);

    $linha = $stmt->fetch();

    if ($linha === false) {
        return null;
    }

    $stmtAlunos = $pdo->prepare(
        'SELECT aluno_id
         FROM disciplina_aluno
         WHERE disciplina_id = ?
         ORDER BY aluno_id'
    );

    $stmtAlunos->execute([$id]);

    $linha['aluno_ids'] = array_column(
        $stmtAlunos->fetchAll(),
        'aluno_id'
    );

    $linha['alunos_count'] =
        count($linha['aluno_ids']);

    return $linha;
}