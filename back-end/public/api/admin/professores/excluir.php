<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('DELETE');
exigir_identidade('admin');

$id = query_int('id');

if ($id === null || $id <= 0) {
    responder_erro('ID de professor inválido.', 400);
}

$stmt = $pdo->prepare(
    'SELECT usuario_id FROM professores WHERE id = ?'
);
$stmt->execute([$id]);
$usuarioId = $stmt->fetchColumn();

if ($usuarioId === false) {
    responder_erro('Professor não encontrado.', 404);
}

$pdo->beginTransaction();

try {
    $vinculos = [
        'disciplinas' => 'disciplinas WHERE professor_id = ?',
        'seminários' => 'seminarios WHERE professor_id = ?',
        'notas dadas' => "avaliacoes_notas WHERE avaliador_id = ? AND tipo_avaliador = 'professor'",
        'feedbacks' => "avaliacoes_feedbacks WHERE avaliador_id = ? AND tipo_avaliador = 'professor'",
    ];

    foreach ($vinculos as $rotulo => $tabela) {
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM {$tabela}");
        $stmt->execute([$id]);
        if ((int) $stmt->fetchColumn() > 0) {
            throw new HttpErro(
                "Não é possível excluir este professor: existem {$rotulo} vinculados.",
                409
            );
        }
    }

    $stmt = $pdo->prepare('DELETE FROM professores WHERE id = ?');
    $stmt->execute([$id]);

    $stmt = $pdo->prepare(
        "DELETE FROM usuarios WHERE id = ? AND tipo_usuario = 'professor'"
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
    'Professor excluído com sucesso.'
);
