<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('POST');
$dados = ler_json();

$token = campo_texto($dados, 'token', 128);
$senha = isset($dados['novaSenha']) ? (string) $dados['novaSenha'] : '';
$confirmacao = isset($dados['confirmacao']) ? (string) $dados['confirmacao'] : '';

$usuarioId = consumir_autorizacao_temporaria('recuperacao', $token);
validar_senha_nova($senha, $confirmacao);

$pdo->beginTransaction();
try {
    atualizar_senha($pdo, $usuarioId, $senha, false);
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    throw $e;
}

responder_sucesso(
    ['senhaRedefinida' => true],
    200,
    'Senha redefinida com sucesso.'
);
