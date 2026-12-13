<?php

declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('DELETE');

exigir_identidade('admin');

$id = query_int('id');

if ($id === null || $id <= 0) {

    responder_erro(
        'Informe um ID de professor válido.',
        400
    );
}

// Busca a conta vinculada ao professor.

$stmt = $pdo->prepare(
    "SELECT u.id
     FROM professores p
     INNER JOIN usuarios u
         ON u.id = p.usuario_id
     WHERE p.id = ?
     AND u.tipo_usuario = 'professor'"
);

$stmt->execute([$id]);

$usuarioId = $stmt->fetchColumn();

if ($usuarioId === false) {

    responder_erro(
        'Professor não encontrado.',
        404
    );
}

// Exclusão lógica do professor.

$stmt = $pdo->prepare(
    "UPDATE usuarios
     SET status = 'inativo'
     WHERE id = ?
     AND tipo_usuario = 'professor'"
);

$stmt->execute([
    (int) $usuarioId
]);

responder_sucesso(
    ['id' => $id],
    200,
    'Professor excluído com sucesso.'
);