<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('POST');
$dados = ler_json();

$email = campo_email($dados);
$identificador = campo_texto($dados, 'identificador', 30);

registrar_tentativa('primeiro-acesso');
$usuario = validar_identidade_institucional($pdo, $email, $identificador, true);

$token = criar_autorizacao_temporaria('primeiro', (int) $usuario['id']);

responder_sucesso(
    ['token' => $token, 'email' => (string) $usuario['email']],
    200,
    'Identidade validada. Cadastre sua nova senha.'
);
