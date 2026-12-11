<?php
declare(strict_types=1);

/**
 * Migração de desenvolvimento (MySQL não implementa password_hash()).
 * Preserva os IDs atuais de alunos/professores, centraliza e-mail e gera
 * a credencial inicial como hash da matrícula/registro institucional.
 */

$host = getenv('DB_HOST') ?: '127.0.0.1';
$porta = getenv('DB_PORT') ?: '3306';
$banco = getenv('DB_NAME') ?: 'gestao_seminarios';
$usuario = getenv('DB_USER') ?: 'root';
$senha = getenv('DB_PASS') ?: 'root';

$pdo = new PDO(
    "mysql:host={$host};port={$porta};dbname={$banco};charset=utf8mb4",
    $usuario,
    $senha,
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
);

$duplicados = $pdo->query(
    'SELECT email, COUNT(*) AS total FROM (
        SELECT email FROM alunos UNION ALL SELECT email FROM professores
     ) AS todos GROUP BY email HAVING COUNT(*) > 1'
)->fetchAll();
if ($duplicados !== []) {
    fwrite(STDERR, "E-mails duplicados entre alunos e professores:\n");
    foreach ($duplicados as $row) {
        fwrite(STDERR, '  ' . $row['email'] . ' (' . $row['total'] . ")\n");
    }
    exit(1);
}

$pdo->beginTransaction();
try {
    foreach (['aluno' => 'alunos', 'professor' => 'professores'] as $tipo => $tabela) {
        $identificador = $tipo === 'aluno' ? 'matricula' : 'registro';
        $linhas = $pdo->query("SELECT id, email, {$identificador} AS identificador FROM {$tabela} ORDER BY id")->fetchAll();

        $insert = $pdo->prepare(
            'INSERT INTO usuarios (email, senha_hash, tipo_usuario, primeiro_acesso)
             VALUES (?, ?, ?, TRUE)'
        );
        $update = $pdo->prepare("UPDATE {$tabela} SET usuario_id = ? WHERE id = ?");

        foreach ($linhas as $linha) {
            $insert->execute([
                $linha['email'],
                password_hash((string) $linha['identificador'], PASSWORD_DEFAULT),
                $tipo,
            ]);
            $update->execute([(int) $pdo->lastInsertId(), (int) $linha['id']]);
        }
        echo "Migrados " . count($linhas) . " registro(s) de {$tabela}.\n";
    }

    $emailAdmin = 'admin@instituicao.edu.br';
    $registroAdmin = 'ADM-000001';
    $insert = $pdo->prepare(
        'INSERT INTO usuarios (email, senha_hash, tipo_usuario, primeiro_acesso)
         VALUES (?, ?, ?, TRUE)'
    );
    $insert->execute([
        $emailAdmin,
        password_hash($registroAdmin, PASSWORD_DEFAULT),
        'administrador',
    ]);
    $usuarioAdminId = (int) $pdo->lastInsertId();

    $insertAdmin = $pdo->prepare(
        'INSERT INTO administradores (usuario_id, nome_completo, registro)
         VALUES (?, ?, ?)'
    );
    $insertAdmin->execute([
        $usuarioAdminId,
        'Administrador do Sistema',
        $registroAdmin,
    ]);

    $pdo->commit();
    echo "Conta administradora de desenvolvimento criada: {$emailAdmin}\n";
    echo "Migração concluída.\n";
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    fwrite(STDERR, 'Falha na migração: ' . $e->getMessage() . "\n");
    exit(1);
}
