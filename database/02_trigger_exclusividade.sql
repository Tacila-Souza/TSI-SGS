-- ============================================================================
-- SEGUNDO TRECHO

-- ARQUIVO 2: 02_trigger_exclusividade.sql
-- ============================================================================

USE gestao_seminarios;

-- PR-12: a exclusividade passa a valer para o seminário inteiro. Um aluno não
-- pode pertencer a dois grupos do mesmo seminário, nem na mesma data nem em
-- datas diferentes. Grupos de seminários distintos continuam independentes.
-- Reaplicar este script em bancos já instalados para atualizar os triggers.

DELIMITER $$

DROP TRIGGER IF EXISTS trg_grupo_alunos_exclusividade_data$$

CREATE TRIGGER trg_grupo_alunos_exclusividade_data
BEFORE INSERT ON grupo_alunos
FOR EACH ROW
BEGIN
    DECLARE v_seminario_data_id INT UNSIGNED;
    DECLARE v_seminario_id INT UNSIGNED;
    DECLARE v_conflito INT DEFAULT 0;

    SELECT g.seminario_data_id INTO v_seminario_data_id
    FROM grupos g
    WHERE g.id = NEW.grupo_id;

    SELECT sd.seminario_id INTO v_seminario_id
    FROM seminario_datas sd
    WHERE sd.id = v_seminario_data_id;

    SELECT COUNT(*) INTO v_conflito
    FROM grupo_alunos ga
    INNER JOIN grupos g ON g.id = ga.grupo_id
    INNER JOIN seminario_datas sd ON sd.id = g.seminario_data_id
    WHERE ga.aluno_id = NEW.aluno_id
      AND sd.seminario_id = v_seminario_id
      AND g.id <> NEW.grupo_id;

    IF v_conflito > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Regra violada: Este aluno ja pertence a um grupo neste seminario (mesma data ou outra data).';
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_grupo_alunos_exclusividade_update$$

CREATE TRIGGER trg_grupo_alunos_exclusividade_update
BEFORE UPDATE ON grupo_alunos
FOR EACH ROW
BEGIN
    DECLARE v_seminario_data_id_update INT UNSIGNED;
    DECLARE v_seminario_id_update INT UNSIGNED;
    DECLARE v_conflito_update INT DEFAULT 0;

    SELECT g.seminario_data_id INTO v_seminario_data_id_update
    FROM grupos g
    WHERE g.id = NEW.grupo_id;

    SELECT sd.seminario_id INTO v_seminario_id_update
    FROM seminario_datas sd
    WHERE sd.id = v_seminario_data_id_update;

    SELECT COUNT(*) INTO v_conflito_update
    FROM grupo_alunos ga
    INNER JOIN grupos g ON g.id = ga.grupo_id
    INNER JOIN seminario_datas sd ON sd.id = g.seminario_data_id
    WHERE ga.aluno_id = NEW.aluno_id
      AND sd.seminario_id = v_seminario_id_update
      AND g.id <> NEW.grupo_id
      AND NOT (ga.grupo_id = OLD.grupo_id AND ga.aluno_id = OLD.aluno_id);

    IF v_conflito_update > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Regra violada: Este aluno ja pertence a um grupo neste seminario (mesma data ou outra data).';
    END IF;
END$$

DELIMITER ;
