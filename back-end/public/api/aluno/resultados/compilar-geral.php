<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('GET');

$alunoId = exigir_identidade('aluno');
$seminarioId = query_int('seminario_id');

if ($seminarioId === null) {
    responder_erro('O parâmetro seminario_id é obrigatório.', 400);
}

$resultados = compilar_resultados_gerais(
    $pdo,
    $seminarioId,
    $alunoId
);

responder_sucesso($resultados);
