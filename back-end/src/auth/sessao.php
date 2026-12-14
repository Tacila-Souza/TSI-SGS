<?php

declare(strict_types=1);

/**
 * Sessão centralizada.
 */

function iniciar_sessao(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    session_name('sgs_sessao');

    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',

        'secure' =>
            !empty($_SERVER['HTTPS']) &&
            $_SERVER['HTTPS'] !== 'off',
    ]);

    session_start();
}

// ==========================================
// REGENERAR SESSÃO
// ==========================================

function regenerar_sessao(): void
{
    session_regenerate_id(true);
}

// ==========================================
// ENCERRAR SESSÃO
// ==========================================

function encerrar_sessao(): void
{
    $_SESSION = [];

    if (ini_get('session.use_cookies')) {

        $parametros = session_get_cookie_params();

        setcookie(
            session_name(),
            '',
            time() - 42000,
            $parametros['path'],
            $parametros['domain'],
            $parametros['secure'],
            $parametros['httponly']
        );
    }

    session_destroy();
}

// ==========================================
// VERIFICAR AUTORIZAÇÃO TEMPORÁRIA
// ==========================================

function autorizacao_temporaria(
    string $tipo
): ?array
{
    $temp = $_SESSION['autorizacao_temporaria']
        ?? null;

    if (
        !is_array($temp) ||
        ($temp['tipo'] ?? null) !== $tipo
    ) {
        return null;
    }

    if (($temp['expira'] ?? 0) < time()) {

        unset(
            $_SESSION['autorizacao_temporaria']
        );

        return null;
    }

    return $temp;
}

// ==========================================
// CRIAR AUTORIZAÇÃO TEMPORÁRIA
// ==========================================

function criar_autorizacao_temporaria(
    string $tipo,
    int $usuarioId
): string
{
    $token = bin2hex(random_bytes(32));

    $_SESSION['autorizacao_temporaria'] = [
        'tipo' => $tipo,

        'usuario_id' => $usuarioId,

        'token' => $token,

        'expira' => time() + 3600,
    ];

    return $token;
}

// ==========================================
// CONSUMIR AUTORIZAÇÃO TEMPORÁRIA
// ==========================================

function consumir_autorizacao_temporaria(
    string $tipo,
    string $token
): int
{
    $temp = autorizacao_temporaria($tipo);

    if (
        $temp === null ||
        !hash_equals(
            (string) $temp['token'],
            $token
        )
    ) {

        responder_erro(
            'Esta autorização expirou ou já foi usada. Volte à tela inicial de login e inicie novamente o processo.',
            403
        );
    }

    $usuarioId = (int) $temp['usuario_id'];

    unset(
        $_SESSION['autorizacao_temporaria']
    );

    // Impede o uso de tokens gerados antes
    // da inativação da conta.

    global $pdo;

    $stmt = $pdo->prepare(
        "SELECT id
         FROM usuarios
         WHERE id = ?
         AND status = 'ativo'"
    );

    $stmt->execute([$usuarioId]);

    if ($stmt->fetchColumn() === false) {

        responder_erro(
            'Esta autorização não é mais válida.',
            403
        );
    }

    return $usuarioId;
}

// ==========================================
// REGISTRAR TENTATIVA DE LOGIN
// ==========================================

function registrar_tentativa(string $chave): int
{
    $agora = time();

    $tentativas =
        $_SESSION['tentativas'][$chave] ?? [];

    $tentativas = array_values(
        array_filter(
            $tentativas,

            static fn (int $instante): bool =>
                ($agora - $instante) < 300
        )
    );

    $tentativas[] = $agora;

    $_SESSION['tentativas'][$chave] =
        $tentativas;

    $total = count($tentativas);

    if ($total > 8) {

        responder_erro(
            'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
            429
        );
    }

    return $total;
}