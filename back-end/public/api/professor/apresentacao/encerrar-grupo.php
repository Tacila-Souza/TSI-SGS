<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('POST');

$professorId = exigir_identidade('professor');
$grupoId = query_int('grupo_id');

if ($grupoId === null) {
    responder_erro('O parâmetro grupo_id é obrigatório.', 400);
}

$resultado = encerrar_grupo_apresentacao($pdo, $professorId, $grupoId);

responder_sucesso($resultado, 200, 'Apresentação do grupo encerrada e avaliação liberada.');
