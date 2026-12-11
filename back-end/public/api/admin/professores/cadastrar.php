<?php
declare(strict_types=1);

require dirname(__DIR__, 4) . '/src/bootstrap.php';

exigir_metodo('POST');
exigir_identidade('admin');
$dados = ler_json();

$nome = campo_texto($dados, 'nome', 150);
$email = campo_email($dados);
$registro = campo_texto($dados, 'registro', 30);

$perfil = criar_usuario_perfil($pdo, 'professor', $nome, $email, $registro);

responder_sucesso(
    serializar_professor(buscar_professor($pdo, (int) $perfil['id'])),
    201,
    'Professor cadastrado com sucesso. Credencial inicial: registro institucional.'
);
