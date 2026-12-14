<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('GET');

$professorId = exigir_identidade('professor');
$seminarioId = query_int('seminario_id');

if ($seminarioId === null) {
    responder_erro('O parâmetro seminario_id é obrigatório.', 400);
}

validar_propriedade_seminario($pdo, $seminarioId, $professorId);

$resultados = compilar_resultados_gerais($pdo, $seminarioId);

responder_sucesso($resultados);
