<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('DELETE');
exigir_identidade('admin');

$id = query_int('id');

if ($id === null || $id <= 0) {
    responder_erro('ID de aluno inválido.', 400);
}

$stmt = $pdo->prepare(
    'SELECT usuario_id FROM alunos WHERE id = ?'
);
$stmt->execute([$id]);
$usuarioId = $stmt->fetchColumn();

if ($usuarioId === false) {
    responder_erro('Aluno não encontrado.', 404);
}

$pdo->beginTransaction();

try {
    $vinculos = [
        'disciplina_aluno' => 'disciplina_aluno WHERE aluno_id = ?',
        'grupo_alunos' => 'grupo_alunos WHERE aluno_id = ?',
        'presencas' => 'presencas WHERE aluno_id = ?',
        'notas recebidas' => 'avaliacoes_notas WHERE aluno_avaliado_id = ?',
        'notas dadas' => "avaliacoes_notas WHERE avaliador_id = ? AND tipo_avaliador = 'aluno'",
        'feedbacks' => "avaliacoes_feedbacks WHERE avaliador_id = ? AND tipo_avaliador = 'aluno'",
    ];

    foreach ($vinculos as $rotulo => $tabela) {
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM {$tabela}");
        $stmt->execute([$id]);
        if ((int) $stmt->fetchColumn() > 0) {
            throw new HttpErro(
                "Não é possível excluir este aluno: existem {$rotulo} vinculados.",
                409
            );
        }
    }

    $stmt = $pdo->prepare('DELETE FROM alunos WHERE id = ?');
    $stmt->execute([$id]);

    $stmt = $pdo->prepare(
        "DELETE FROM usuarios WHERE id = ? AND tipo_usuario = 'aluno'"
    );
    $stmt->execute([(int) $usuarioId]);

    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    throw $e;
}

responder_sucesso(
    ['id' => $id],
    200,
    'Aluno excluído com sucesso.'
);
