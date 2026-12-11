-- ============================================================================
-- SCRIPT TEMPORÁRIO DE DESENVOLVIMENTO — consolida a migração de autenticação.
-- Aplicar depois de migrar_auth.php.
-- ============================================================================

USE gestao_seminarios;

ALTER TABLE alunos MODIFY COLUMN usuario_id INT UNSIGNED NOT NULL;
ALTER TABLE professores MODIFY COLUMN usuario_id INT UNSIGNED NOT NULL;
ALTER TABLE administradores MODIFY COLUMN usuario_id INT UNSIGNED NOT NULL;

ALTER TABLE alunos
    ADD CONSTRAINT fk_alunos_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    DROP COLUMN email,
    DROP COLUMN status,
    DROP INDEX idx_alunos_status,
    DROP INDEX uk_alunos_email;

ALTER TABLE professores
    ADD CONSTRAINT fk_professores_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE,
    DROP COLUMN email,
    DROP COLUMN status,
    DROP INDEX idx_professores_status,
    DROP INDEX uk_professores_email;

ALTER TABLE administradores
    ADD CONSTRAINT fk_administradores_usuario FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id) ON DELETE RESTRICT ON UPDATE CASCADE;
