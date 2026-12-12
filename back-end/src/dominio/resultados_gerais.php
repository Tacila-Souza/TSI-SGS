<?php
declare(strict_types=1);

/**
 * C-32: ranking geral de um seminário com mais de uma data de apresentação.
 *
 * Regra (DP-052): para cada grupo, a nota agregada é a média aritmética das
 * suas médias gerais nas datas concluídas. O ranking por sessão continua
 * disponível tanto na API quanto na tela, em `porData`.
 *
 * Nenhuma nota individual é devolvida: para o aluno a visão é apenas de
 * ranking, preservando AL-04/DP-036.
 */
function compilar_resultados_gerais(
    PDO $pdo,
    int $seminarioId,
    ?int $alunoId = null
): array {
    $stmt = $pdo->prepare('SELECT * FROM seminarios WHERE id = ?');
    $stmt->execute([$seminarioId]);
    $seminario = $stmt->fetch();

    if ($seminario === false) {
        responder_erro('Seminário não encontrado.', 404);
    }

    if ($alunoId !== null) {
        validar_matricula_seminario($pdo, $alunoId, $seminarioId);
    }

    $stmt = $pdo->prepare(
        'SELECT id, data_apresentacao, horario
         FROM seminario_datas
         WHERE seminario_id = ? AND status = ?
         ORDER BY data_apresentacao, horario, id'
    );
    $stmt->execute([$seminarioId, 'concluida']);
    $datas = $stmt->fetchAll();

    $porData = [];
    $mediasPorGrupo = [];
    $temasPorGrupo = [];
    $nomesPorGrupo = [];
    $criterios = [];
    $semAvaliadores = true;

    foreach ($datas as $data) {
        $resultado = compilar_resultados(
            $pdo,
            (int) $data['id'],
            $alunoId
        );

        $rankingResumo = [];
        foreach ($resultado['ranking'] as $grupo) {
            $grupoId = (int) $grupo['grupoId'];
            $mediasPorGrupo[$grupoId][] = (float) $grupo['mediaGeral'];
            $temasPorGrupo[$grupoId] = (string) $grupo['tema'];
            $nomesPorGrupo[$grupoId] = (string) $grupo['grupoNome'];

            $rankingResumo[] = [
                'posicao' => (int) $grupo['posicao'],
                'grupoId' => $grupoId,
                'grupoNome' => (string) $grupo['grupoNome'],
                'tema' => (string) $grupo['tema'],
                'mediaGeral' => (float) $grupo['mediaGeral'],
            ];
        }

        if ($criterios === []) {
            $criterios = $resultado['criterios'];
        }
        if (!$resultado['semAvaliadores']) {
            $semAvaliadores = false;
        }

        $porData[] = [
            'dataId' => (int) $data['id'],
            'dataSessao' => (string) $data['data_apresentacao'],
            'horario' => (string) $data['horario'],
            'ranking' => $rankingResumo,
        ];
    }

    $ranking = [];
    foreach ($mediasPorGrupo as $grupoId => $medias) {
        $ranking[] = [
            'posicao' => 0,
            'grupoId' => (int) $grupoId,
            'grupoNome' => $nomesPorGrupo[$grupoId],
            'tema' => $temasPorGrupo[$grupoId],
            'mediaGeral' => round(array_sum($medias) / count($medias), 2),
            'notaProfessor' => 0.0,
            'notaAlunos' => 0.0,
            'avaliadoresConsiderados' => 0,
            'integrantes' => [],
        ];
    }

    usort(
        $ranking,
        static fn (array $a, array $b): int =>
            $b['mediaGeral'] <=> $a['mediaGeral']
    );

    foreach ($ranking as $indice => &$item) {
        $item['posicao'] = $indice + 1;
    }
    unset($item);

    return [
        'seminarioId' => $seminarioId,
        'dataId' => 0,
        'dataSessao' => '',
        'agregado' => true,
        'semAvaliadores' => $semAvaliadores,
        'pesoProfessor' => round((int) $seminario['peso_professor'] / 100, 2),
        'criterios' => $criterios,
        'ranking' => $ranking,
        'feedbacks' => [],
        'porData' => $porData,
    ];
}
