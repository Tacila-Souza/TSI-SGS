<?php
declare(strict_types=1);

require dirname(__DIR__, 3) . '/src/bootstrap.php';

exigir_metodo('GET');

if (!isset($_SESSION['usuario_id'])) {
    responder_erro('Não autenticado.', 401);
}

$usuarios = array_merge(
    array_map('serializar_aluno', listar_alunos($pdo, '')),
    array_map('serializar_professor', listar_professores($pdo, '')),
    array_map('serializar_administrador', listar_administradores($pdo, ''))
);

responder_sucesso($usuarios);
