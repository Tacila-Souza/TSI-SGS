<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('POST');

$professorId = exigir_identidade('professor');
$dataId = query_int('data_id');

if ($dataId === null) {
    responder_erro('O parâmetro data_id é obrigatório.', 400);
}

$grupoId = query_int('grupo_id');

$apresentacao = iniciar_apresentacao($pdo, $professorId, $dataId, $grupoId);

responder_sucesso($apresentacao, 200, 'Apresentação iniciada.');
