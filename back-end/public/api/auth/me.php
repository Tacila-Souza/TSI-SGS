<?php
declare(strict_types=1);

require dirname(__DIR__, 3) . '/src/bootstrap.php';

exigir_metodo('GET');

if (!isset($_SESSION['usuario_id'])) {
    responder_erro('Não autenticado.', 401);
}

$stmt = $pdo->prepare('SELECT * FROM usuarios WHERE id = ?');
$stmt->execute([(int) $_SESSION['usuario_id']]);
$usuario = $stmt->fetch();
if ($usuario === false || (bool) $usuario['primeiro_acesso']) {
    responder_erro('Sessão inválida.', 401);
}

responder_sucesso(serializar_usuario_autenticado($pdo, $usuario));
