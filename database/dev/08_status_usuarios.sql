USE gestao_seminarios;

ALTER TABLE usuarios
ADD status VARCHAR(20) NOT NULL
CONSTRAINT DF_usuarios_status DEFAULT ('ativo'),
CONSTRAINT CK_usuarios_status CHECK (status IN ('ativo', 'inativo'));