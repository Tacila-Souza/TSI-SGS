<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('PUT');
exigir_identidade('admin');
$id = query_int('id');
$dados = ler_json();

$professor = buscar_professor($pdo, $id);
if ($professor === null) {
    responder_erro('Professor não encontrado.', 404);
}

$nome = campo_texto($dados, 'nome', 150);
$email = campo_email($dados);
$registro = campo_texto($dados, 'registro', 30);

$stmt = $pdo->prepare('SELECT COUNT(*) FROM usuarios WHERE email = ? AND id <> ?');
$stmt->execute([$email, (int) $professor['usuario_id']]);
if ((int) $stmt->fetchColumn() > 0) {
    throw new HttpErro('Este e-mail já está cadastrado.', 409);
}

$stmt = $pdo->prepare('SELECT COUNT(*) FROM professores WHERE registro = ? AND id <> ?');
$stmt->execute([$registro, $id]);
if ((int) $stmt->fetchColumn() > 0) {
    throw new HttpErro('Este registro já está cadastrado.', 409);
}

$pdo->beginTransaction();
try {
    $stmt = $pdo->prepare('UPDATE professores SET nome_completo = ?, registro = ? WHERE id = ?');
    $stmt->execute([$nome, $registro, $id]);

    $stmt = $pdo->prepare('UPDATE usuarios SET email = ? WHERE id = ?');
    $stmt->execute([$email, (int) $professor['usuario_id']]);
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    throw $e;
}

responder_sucesso(
    serializar_professor(buscar_professor($pdo, $id)),
    200,
    'Professor atualizado com sucesso.'
);
