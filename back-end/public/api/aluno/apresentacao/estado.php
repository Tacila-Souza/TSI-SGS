<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('GET');

$alunoId = exigir_identidade('aluno');
$dataId = query_int('data_id');

if ($dataId === null) {
    responder_erro('O parâmetro data_id é obrigatório.', 400);
}

$stmt = $pdo->prepare(
    'SELECT s.id FROM seminarios s
     INNER JOIN seminario_datas sd ON sd.seminario_id = s.id
     WHERE sd.id = ?'
);
$stmt->execute([$dataId]);
$seminarioId = $stmt->fetchColumn();
if ($seminarioId === false) {
    responder_erro('Sessão não encontrada.', 404);
}
validar_matricula_seminario($pdo, $alunoId, (int) $seminarioId);

responder_sucesso(estado_apresentacao($pdo, $dataId));
