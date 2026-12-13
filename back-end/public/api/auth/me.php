<?php

declare(strict_types=1);

require dirname(__DIR__, 3) . '/src/bootstrap.php';

exigir_metodo('GET');

// Verifica a sessão e o status do usuário.

$usuario = usuario_autenticado_ativo($pdo);

responder_sucesso(
    serializar_usuario_autenticado(
        $pdo,
        $usuario
    )
);