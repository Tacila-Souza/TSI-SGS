<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('PUT');
exigir_identidade('admin');
$id = query_int('id');
$dados = ler_json();

$aluno = buscar_aluno($pdo, $id);
if ($aluno === null) {
    responder_erro('Aluno não encontrado.', 404);
}

$nome = campo_texto($dados, 'nome', 150);
$email = campo_email($dados);
$registro = campo_texto($dados, 'registro', 30);
$anoMatricula = campo_int($dados, 'anoMatricula', 2000);
$semestreEntrada = campo_enum($dados, 'semestreEntrada', ['1', '2']);

$stmt = $pdo->prepare('SELECT COUNT(*) FROM usuarios WHERE email = ? AND id <> ?');
$stmt->execute([$email, (int) $aluno['usuario_id']]);
if ((int) $stmt->fetchColumn() > 0) {
    throw new HttpErro('Este e-mail já está cadastrado.', 409);
}

$stmt = $pdo->prepare('SELECT COUNT(*) FROM alunos WHERE matricula = ? AND id <> ?');
$stmt->execute([$registro, $id]);
if ((int) $stmt->fetchColumn() > 0) {
    throw new HttpErro('Esta matrícula já está cadastrada.', 409);
}

$pdo->beginTransaction();
try {
    $stmt = $pdo->prepare(
        'UPDATE alunos SET nome_completo = ?, matricula = ?, ano_matricula = ?, semestre_entrada = ? WHERE id = ?'
    );
    $stmt->execute([$nome, $registro, $anoMatricula, (int) $semestreEntrada, $id]);

    $stmt = $pdo->prepare('UPDATE usuarios SET email = ? WHERE id = ?');
    $stmt->execute([$email, (int) $aluno['usuario_id']]);
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    throw $e;
}

responder_sucesso(
    serializar_aluno(buscar_aluno($pdo, $id)),
    200,
    'Aluno atualizado com sucesso.'
);
