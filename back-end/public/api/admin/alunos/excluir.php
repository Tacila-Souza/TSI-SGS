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
    "SELECT u.id
     FROM alunos a
     INNER JOIN usuarios u
         ON u.id = a.usuario_id
     WHERE a.id = ?
       AND u.tipo_usuario = 'aluno'"
);

$stmt->execute([$id]);

$usuarioId = $stmt->fetchColumn();

if ($usuarioId === false) {
    responder_erro('Aluno não encontrado.', 404);
}

$stmt = $pdo->prepare(
    "UPDATE usuarios
     SET status = 'inativo'
     WHERE id = ?
       AND tipo_usuario = 'aluno'"
);

$stmt->execute([(int) $usuarioId]);

responder_sucesso(
    ['id' => $id],
    200,
    'Aluno excluído com sucesso.'
);