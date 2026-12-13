<?php

declare(strict_types=1);

/**
 * Retorna o usuário autenticado
 * somente se sua conta estiver ativa.
 */
function usuario_autenticado_ativo(PDO $pdo): array
{
    if (
        !isset(
            $_SESSION['usuario_id'],
            $_SESSION['tipo_usuario']
        )
    ) {
        responder_erro(
            'É necessário entrar no sistema.',
            401
        );
    }

    $stmt = $pdo->prepare(
        "SELECT *
         FROM usuarios
         WHERE id = ?
         AND status = 'ativo'"
    );

    $stmt->execute([
        (int) $_SESSION['usuario_id']
    ]);

    $usuario = $stmt->fetch();

    if ($usuario === false) {

        encerrar_sessao();

        responder_erro(
            'Sessão inválida ou conta inativa.',
            401
        );
    }

    if (
        (string) $usuario['tipo_usuario']
        !== (string) $_SESSION['tipo_usuario']
    ) {

        encerrar_sessao();

        responder_erro(
            'Sessão inválida.',
            401
        );
    }

    if (
        !empty($_SESSION['primeiro_acesso_pendente']) ||
        (bool) $usuario['primeiro_acesso']
    ) {

        responder_erro(
            'Conclua o primeiro acesso antes de usar o sistema.',
            403
        );
    }

    return $usuario;
}

/**
 * Identidade da requisição a partir
 * da sessão autenticada.
 *
 * Continua devolvendo o ID do perfil
 * utilizado nas tabelas acadêmicas.
 */
function exigir_identidade(string $perfil): ?int
{
    if (
        !in_array(
            $perfil,
            ['admin', 'professor', 'aluno'],
            true
        )
    ) {

        responder_erro(
            'Perfil desconhecido.',
            500
        );
    }

    global $pdo;

    // Valida se a sessão e a conta estão ativas.

    $usuario = usuario_autenticado_ativo($pdo);

    $tipo = (string) $usuario['tipo_usuario'];

    $esperado = $perfil === 'admin'
        ? 'administrador'
        : $perfil;

    if ($tipo !== $esperado) {

        responder_erro(
            'Sem permissão para esta operação.',
            403
        );
    }

    $perfilRegistro = perfil_do_usuario(
        $pdo,
        $usuario
    );

    if ($perfilRegistro === null) {

        responder_erro(
            'Conta sem perfil correspondente.',
            403
        );
    }

    if ($perfil === 'admin') {
        return null;
    }

    // Identidade autenticada prevalece
    // sobre qualquer ID enviado na URL.

    $idPerfil = (int) $perfilRegistro['id'];

    $_GET[
        $perfil === 'professor'
            ? 'professor_id'
            : 'aluno_id'
    ] = (string) $idPerfil;

    return $idPerfil;
}