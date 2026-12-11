<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('GET');
exigir_identidade('admin');

$linhas = listar_administradores($pdo, query_texto('busca'));

responder_sucesso(array_map('serializar_administrador', $linhas));
