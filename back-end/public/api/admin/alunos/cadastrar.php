<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('POST');
exigir_identidade('admin');
$dados = ler_json();

$nome = campo_texto($dados, 'nome', 150);
$email = campo_email($dados);
$registro = campo_texto($dados, 'registro', 30);
$anoMatricula = campo_int($dados, 'anoMatricula', 2000);
$semestreEntrada = campo_enum($dados, 'semestreEntrada', ['1', '2']);

$perfil = criar_usuario_perfil(
    $pdo,
    'aluno',
    $nome,
    $email,
    $registro,
    [
        'anoMatricula' => $anoMatricula,
        'semestreEntrada' => $semestreEntrada,
    ]
);

responder_sucesso(
    serializar_aluno(buscar_aluno($pdo, (int) $perfil['id'])),
    201,
    'Aluno cadastrado com sucesso. Credencial inicial: matrícula.'
);
