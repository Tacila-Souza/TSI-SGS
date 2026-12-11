<?php
declare(strict_types=1);

function validar_matricula_seminario(PDO $pdo, int $alunoId, int $seminarioId): array
{
    $stmt = $pdo->prepare(
        'SELECT s.* FROM seminarios s
         INNER JOIN disciplina_aluno da ON da.disciplina_id = s.disciplina_id
         WHERE s.id = ? AND da.aluno_id = ?'
    );
    $stmt->execute([$seminarioId, $alunoId]);
    $seminario = $stmt->fetch();
    if ($seminario === false) {
        responder_erro('Este seminário não está vinculado às suas disciplinas.', 403);
    }
    return $seminario;
}

function listar_seminarios_aluno(PDO $pdo, int $alunoId): array
{
    $stmt = $pdo->prepare(
        'SELECT s.* FROM seminarios s
         INNER JOIN disciplina_aluno da ON da.disciplina_id = s.disciplina_id
         WHERE da.aluno_id = ?
           AND s.status <> \'pendente\'
         ORDER BY s.id DESC'
    );
    $stmt->execute([$alunoId]);
    $seminarios = $stmt->fetchAll();

    foreach ($seminarios as &$seminario) {
        carregar_detalhes_seminario($pdo, $seminario);
    }
    return $seminarios;
}

function listar_datas_aluno(PDO $pdo, int $alunoId, int $seminarioId): array
{
    validar_matricula_seminario($pdo, $alunoId, $seminarioId);
    $stmt = $pdo->prepare(
        'SELECT sd.* FROM seminario_datas sd WHERE sd.seminario_id = ? ORDER BY data_apresentacao, horario, id'
    );
    $stmt->execute([$seminarioId]);
    return $stmt->fetchAll();
}

function formulario_avaliacao_aluno(PDO $pdo, int $alunoId, int $dataId): array
{
    $stmt = $pdo->prepare(
        'SELECT sd.*, s.id AS seminario_id, s.disciplina_id
         FROM seminario_datas sd
         INNER JOIN seminarios s ON s.id = sd.seminario_id
         WHERE sd.id = ?'
    );
    $stmt->execute([$dataId]);
    $data = $stmt->fetch();
    if ($data === false) {
        responder_erro('Sessão não encontrada.', 404);
    }
    validar_matricula_seminario($pdo, $alunoId, (int) $data['seminario_id']);

    $stmt = $pdo->prepare('SELECT id, nome_criterio, peso_criterio, tipo_avaliacao FROM seminario_criterios WHERE seminario_id = ? ORDER BY id');
    $stmt->execute([(int) $data['seminario_id']]);
    $criterios = $stmt->fetchAll();

    $grupos = carregar_grupos_sessao($pdo, $dataId);
    $grupos = array_values(array_filter($grupos, static function (array $grupo) use ($alunoId): bool {
        // Um grupo encerrado pelo professor (avaliado) continua elegível enquanto
        // a avaliação estiver liberada e a sessão em andamento: é exatamente a
        // janela de votação. O bloqueio é feito por liberado_em e pelo status da data.
        return !in_array($alunoId, $grupo['integrantes_ids'], true)
            && ($grupo['liberado_em'] ?? null) !== null
            && !empty($grupo['integrantes_ids']);
    }));

    $stmtAvaliacoes = $pdo->prepare(
        'SELECT n.grupo_id, n.criterio_id, n.aluno_avaliado_id, n.nota, f.feedback_texto
         FROM avaliacoes_notas n
         LEFT JOIN avaliacoes_feedbacks f
           ON f.seminario_data_id = n.seminario_data_id
          AND f.grupo_id = n.grupo_id
          AND f.avaliador_id = n.avaliador_id
          AND f.tipo_avaliador = n.tipo_avaliador
         WHERE n.seminario_data_id = ? AND n.avaliador_id = ? AND n.tipo_avaliador = ?
         ORDER BY n.grupo_id, n.criterio_id, n.aluno_avaliado_id'
    );
    $stmtAvaliacoes->execute([$dataId, $alunoId, 'aluno']);
    $minhasAvaliacoes = [];
    foreach ($stmtAvaliacoes->fetchAll() as $linha) {
        $grupoId = (int) $linha['grupo_id'];
        if (!isset($minhasAvaliacoes[$grupoId])) {
            $minhasAvaliacoes[$grupoId] = [
                'grupoId' => $grupoId,
                'notas' => [],
                'feedback' => (string) ($linha['feedback_texto'] ?? ''),
            ];
        }
        $minhasAvaliacoes[$grupoId]['notas'][] = [
            'criterioId' => (int) $linha['criterio_id'],
            'alunoId' => isset($linha['aluno_avaliado_id']) ? (int) $linha['aluno_avaliado_id'] : null,
            'nota' => (float) $linha['nota'],
        ];
    }

    // Nomes dos integrantes para os critérios individuais do formulário.
    // Mantido aqui para não alterar o DTO compartilhado do serializador.
    $stmtIntegrantes = $pdo->prepare(
        'SELECT ga.grupo_id, a.id AS aluno_id, a.nome_completo
         FROM grupo_alunos ga
         INNER JOIN alunos a ON a.id = ga.aluno_id
         WHERE ga.grupo_id = ?
         ORDER BY a.nome_completo'
    );
    $gruposApi = [];
    foreach ($grupos as $grupo) {
        $item = serializar_grupo($grupo);
        $stmtIntegrantes->execute([(int) $grupo['id']]);
        $item['integrantes'] = array_map(
            static fn (array $aluno): array => [
                'alunoId' => (int) $aluno['aluno_id'],
                'nome' => (string) $aluno['nome_completo'],
            ],
            $stmtIntegrantes->fetchAll()
        );
        $gruposApi[] = $item;
    }

    return [
        'seminarioId' => (int) $data['seminario_id'],
        'dataId' => $dataId,
        'dataSessao' => (string) $data['data_apresentacao'],
        'criterios' => array_map('serializar_criterio', $criterios),
        'grupos' => $gruposApi,
        'minhasAvaliacoes' => array_values($minhasAvaliacoes),
    ];
}
