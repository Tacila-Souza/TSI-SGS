<?php
declare(strict_types=1);

/**
 * Identidade da requisição a partir da sessão autenticada.
 * A função continua devolvendo o ID do perfil (alunos.id / professores.id),
 * que é o valor usado como chave estrangeira nas tabelas de seminários,
 * grupos, presenças e avaliações.
 */
function exigir_identidade(string $perfil): ?int
{
    if (!in_array($perfil, ['admin', 'professor', 'aluno'], true)) {
        responder_erro('Perfil desconhecido.', 500);
    }

    if (!isset($_SESSION['usuario_id'], $_SESSION['tipo_usuario'])) {
        responder_erro('É necessário entrar no sistema.', 401);
    }

    $tipo = (string) $_SESSION['tipo_usuario'];
    $esperado = $perfil === 'admin' ? 'administrador' : $perfil;
    if ($tipo !== $esperado) {
        responder_erro('Sem permissão para esta operação.', 403);
    }

    if (!empty($_SESSION['primeiro_acesso_pendente'])) {
        responder_erro('Conclua o primeiro acesso antes de usar o sistema.', 403);
    }

    global $pdo;

    $stmt = $pdo->prepare('SELECT * FROM usuarios WHERE id = ?');
    $stmt->execute([(int) $_SESSION['usuario_id']]);
    $usuario = $stmt->fetch();
    if ($usuario === false) {
        responder_erro('Conta autenticada não encontrada.', 401);
    }
    if ((bool) $usuario['primeiro_acesso']) {
        responder_erro('Conclua o primeiro acesso antes de usar o sistema.', 403);
    }

    if ($perfil === 'admin') {
        return null;
    }

    $perfilRegistro = perfil_do_usuario($pdo, $usuario);
    if ($perfilRegistro === null) {
        responder_erro('Conta sem perfil correspondente.', 403);
    }

    // A identidade autenticada prevalece sobre qualquer ID enviado na URL.
    // Mantém compatíveis os endpoints que ainda leem ?professor_id=/?aluno_id=.
    $idPerfil = (int) $perfilRegistro['id'];
    $_GET[$perfil === 'professor' ? 'professor_id' : 'aluno_id'] = (string) $idPerfil;

    return $idPerfil;
}
