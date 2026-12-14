<?php

declare(strict_types=1);

/**
 * Regras de autenticação centralizada
 * em usuarios + tabela de perfil.
 */

function tabela_perfil(string $tipo): string
{
    return match ($tipo) {
        'administrador' => 'administradores',
        'professor' => 'professores',
        'aluno' => 'alunos',

        default => responder_erro(
            'Tipo de usuário desconhecido.',
            500
        ),
    };
}

function coluna_identificador(string $tipo): string
{
    return $tipo === 'aluno'
        ? 'matricula'
        : 'registro';
}

// ==========================================
// BUSCAR PERFIL DO USUÁRIO
// ==========================================

function perfil_do_usuario(
    PDO $pdo,
    array $usuario
): ?array
{
    $tipo = (string) $usuario['tipo_usuario'];

    $tabela = tabela_perfil($tipo);

    $coluna = coluna_identificador($tipo);

    $stmt = $pdo->prepare(
        "SELECT
            id,
            usuario_id,
            nome_completo,
            {$coluna} AS identificador
         FROM {$tabela}
         WHERE usuario_id = ?"
    );

    $stmt->execute([
        (int) $usuario['id']
    ]);

    $perfil = $stmt->fetch();

    return $perfil === false
        ? null
        : $perfil;
}

// ==========================================
// VALIDAR IDENTIDADE INSTITUCIONAL
// ==========================================

function validar_identidade_institucional(
    PDO $pdo,
    string $email,
    string $identificador,
    ?bool $somentePrimeiroAcesso = null
): array
{
    $stmt = $pdo->prepare(
        "SELECT *
         FROM usuarios
         WHERE email = ?
         AND status = 'ativo'"
    );

    $stmt->execute([$email]);

    $usuario = $stmt->fetch();

    if ($usuario === false) {

        responder_erro(
            'Dados institucionais não conferem com a conta informada.',
            403
        );
    }

    if (
        $somentePrimeiroAcesso !== null &&
        (bool) $usuario['primeiro_acesso']
            !== $somentePrimeiroAcesso
    ) {

        responder_erro(
            $somentePrimeiroAcesso

                ? 'Esta conta já concluiu o primeiro acesso.'

                : 'É necessário concluir o primeiro acesso antes de redefinir a senha.',

            403
        );
    }

    $tipo = (string) $usuario['tipo_usuario'];

    $tabela = tabela_perfil($tipo);

    $coluna = coluna_identificador($tipo);

    $stmt = $pdo->prepare(
        "SELECT COUNT(*)
         FROM {$tabela}
         WHERE usuario_id = ?
         AND {$coluna} = ?"
    );

    $stmt->execute([
        (int) $usuario['id'],
        $identificador
    ]);

    if ((int) $stmt->fetchColumn() === 0) {

        responder_erro(
            'Dados institucionais não conferem com a conta informada.',
            403
        );
    }

    return $usuario;
}

// ==========================================
// VERIFICAR CREDENCIAIS DO LOGIN
// ==========================================

function verificar_credenciais(
    PDO $pdo,
    string $email,
    string $senha
): array
{
    $stmt = $pdo->prepare(
        "SELECT *
         FROM usuarios
         WHERE email = ?
         AND status = 'ativo'"
    );

    $stmt->execute([$email]);

    $usuario = $stmt->fetch();

    if (
        $usuario === false ||
        !password_verify(
            $senha,
            (string) $usuario['senha_hash']
        )
    ) {

        responder_erro(
            'E-mail ou senha incorretos.',
            401
        );
    }

    if (perfil_do_usuario($pdo, $usuario) === null) {

        responder_erro(
            'Conta sem perfil correspondente.',
            403
        );
    }

    return $usuario;
}

// ==========================================
// VALIDAR NOVA SENHA
// ==========================================

function validar_senha_nova(
    string $senha,
    string $confirmacao
): string
{
    if ($senha !== $confirmacao) {

        responder_erro(
            'A confirmação da senha não confere.',
            400
        );
    }

    if (strlen($senha) < 8) {

        responder_erro(
            'A nova senha deve ter ao menos 8 caracteres.',
            400
        );
    }

    return $senha;
}

// ==========================================
// ATUALIZAR SENHA
// ==========================================

function atualizar_senha(
    PDO $pdo,
    int $usuarioId,
    string $senha,
    bool $concluirPrimeiroAcesso = false
): void
{
    $hash = password_hash(
        $senha,
        PASSWORD_DEFAULT
    );

    if ($concluirPrimeiroAcesso) {

        $stmt = $pdo->prepare(
            "UPDATE usuarios
             SET senha_hash = ?,
                 primeiro_acesso = FALSE
             WHERE id = ?
             AND status = 'ativo'"
        );

    } else {

        $stmt = $pdo->prepare(
            "UPDATE usuarios
             SET senha_hash = ?
             WHERE id = ?
             AND status = 'ativo'"
        );
    }

    $stmt->execute([
        $hash,
        $usuarioId
    ]);

    if ($stmt->rowCount() === 0) {

        responder_erro(
            'Não foi possível atualizar a senha desta conta.',
            403
        );
    }
}

// ==========================================
// CRIAR USUÁRIO E PERFIL
// ==========================================

function criar_usuario_perfil(
    PDO $pdo,
    string $tipo,
    string $nome,
    string $email,
    string $identificador,
    array $extras = []
): array
{
    $tabela = tabela_perfil($tipo);

    $coluna = coluna_identificador($tipo);

    // Verifica se o e-mail já está cadastrado.

    $stmt = $pdo->prepare(
        'SELECT COUNT(*)
         FROM usuarios
         WHERE email = ?'
    );

    $stmt->execute([$email]);

    if ((int) $stmt->fetchColumn() > 0) {

        throw new HttpErro(
            'Este e-mail já está cadastrado.',
            409
        );
    }

    // Verifica matrícula ou registro duplicado.

    $stmt = $pdo->prepare(
        "SELECT COUNT(*)
         FROM {$tabela}
         WHERE {$coluna} = ?"
    );

    $stmt->execute([$identificador]);

    if ((int) $stmt->fetchColumn() > 0) {

        throw new HttpErro(
            $tipo === 'aluno'

                ? 'Esta matrícula já está cadastrada.'

                : 'Este registro já está cadastrado.',

            409
        );
    }

    $pdo->beginTransaction();

    try {

        // Toda nova conta começa ativa.

        $stmt = $pdo->prepare(
            "INSERT INTO usuarios (
                email,
                senha_hash,
                tipo_usuario,
                primeiro_acesso,
                status
             )
             VALUES (?, ?, ?, TRUE, 'ativo')"
        );

        $stmt->execute([
            $email,

            password_hash(
                $identificador,
                PASSWORD_DEFAULT
            ),

            $tipo,
        ]);

        $usuarioId = (int) $pdo->lastInsertId();

        if ($tipo === 'aluno') {

            $stmt = $pdo->prepare(
                "INSERT INTO {$tabela} (
                    usuario_id,
                    nome_completo,
                    {$coluna},
                    ano_matricula,
                    semestre_entrada
                 )
                 VALUES (?, ?, ?, ?, ?)"
            );

            $stmt->execute([
                $usuarioId,
                $nome,
                $identificador,

                (int) (
                    $extras['anoMatricula'] ?? 2026
                ),

                (int) (
                    $extras['semestreEntrada'] ?? 1
                ),
            ]);

        } else {

            $stmt = $pdo->prepare(
                "INSERT INTO {$tabela} (
                    usuario_id,
                    nome_completo,
                    {$coluna}
                 )
                 VALUES (?, ?, ?)"
            );

            $stmt->execute([
                $usuarioId,
                $nome,
                $identificador
            ]);
        }

        $pdo->commit();

    } catch (Throwable $e) {

        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }

        throw $e;
    }

    $stmt = $pdo->prepare(
        "SELECT *
         FROM {$tabela}
         WHERE usuario_id = ?"
    );

    $stmt->execute([$usuarioId]);

    $perfil = $stmt->fetch();

    $perfil['email'] = $email;

    $perfil['role'] = $tipo;

    return $perfil;
}