<?php

declare(strict_types=1);

require dirname(__DIR__, 3) . '/src/bootstrap.php';

exigir_metodo('GET');

// Verifica a sessão do usuário autenticado.

$usuario = usuario_autenticado($pdo);

responder_sucesso(
    serializar_usuario_autenticado(
        $pdo,
        $usuario
    )
);