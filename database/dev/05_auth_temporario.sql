-- ============================================================================
-- SCRIPT TEMPORÁRIO DE DESENVOLVIMENTO — NÃO FAZ PARTE DOS SCRIPTS OFICIAIS
-- Modelo centralizado de autenticação (vide docs/especs/autenticacao.md).
-- Aplicar depois de 01, 02, 03 e 04.
-- ============================================================================

USE gestao_seminarios;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    tipo_usuario ENUM('administrador', 'professor', 'aluno') NOT NULL,
    primeiro_acesso BOOLEAN NOT NULL DEFAULT TRUE,
    boas_vindas_vista BOOLEAN NOT NULL DEFAULT FALSE,

    CONSTRAINT uk_usuarios_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS administradores (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT UNSIGNED NULL,
    nome_completo VARCHAR(150) NOT NULL,
    registro VARCHAR(30) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uk_administradores_usuario (usuario_id),
    UNIQUE KEY uk_administradores_registro (registro)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE alunos ADD COLUMN usuario_id INT UNSIGNED NULL AFTER id;
ALTER TABLE professores ADD COLUMN usuario_id INT UNSIGNED NULL AFTER id;
