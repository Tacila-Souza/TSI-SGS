<?php
declare(strict_types=1);

require dirname(__DIR__, 3) . '/src/bootstrap.php';

exigir_metodo('POST');
$dados = ler_json();

$email = campo_email($dados);
$senha = isset($dados['senha']) ? (string) $dados['senha'] : '';
if ($senha === '') {
    responder_erro('Informe a senha.', 400);
}

// O nível de acesso é escolhido explicitamente na tela de login.
$nivel = (string) ($dados['perfil'] ?? '');
$esperado = match ($nivel) {
    'coordenador', 'administrador' => 'administrador',
    'professor' => 'professor',
    'aluno' => 'aluno',
    default => null,
};
if ($esperado === null) {
    responder_erro('Selecione um nível de acesso válido.', 400);
}

registrar_tentativa('login');
$usuario = verificar_credenciais($pdo, $email, $senha);

// Validação estrita: credenciais válidas de outro nível não podem entrar
// no nível selecionado (bloqueio de login cruzado).
if ((string) $usuario['tipo_usuario'] !== $esperado) {
    responder_erro(
        'Credenciais inválidas para o nível de acesso selecionado.',
        401
    );
}

if ((bool) $usuario['primeiro_acesso']) {
    regenerar_sessao();
    $token = criar_autorizacao_temporaria('primeiro', (int) $usuario['id']);
    responder_sucesso(
        [
            'primeiroAcesso' => true,
            'email' => (string) $usuario['email'],
            'token' => $token,
        ],
        200,
        'É necessário cadastrar uma nova senha no primeiro acesso.'
    );
}

regenerar_sessao();
$_SESSION['usuario_id'] = (int) $usuario['id'];
$_SESSION['tipo_usuario'] = (string) $usuario['tipo_usuario'];

responder_sucesso(
    serializar_usuario_autenticado($pdo, $usuario),
    200,
    'Login realizado com sucesso.'
);
