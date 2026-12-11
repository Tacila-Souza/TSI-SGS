<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('POST');

if (!isset($_SESSION['usuario_id'])) {
    responder_erro('Não autenticado.', 401);
}

$stmt = $pdo->prepare('UPDATE usuarios SET boas_vindas_vista = TRUE WHERE id = ?');
$stmt->execute([(int) $_SESSION['usuario_id']]);

responder_sucesso(['boasVindasVista' => true]);
