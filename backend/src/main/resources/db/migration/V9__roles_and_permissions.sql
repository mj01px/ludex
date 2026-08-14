CREATE TABLE role (
    id          UUID PRIMARY KEY,
    name        VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE permission (
    id          UUID PRIMARY KEY,
    key         VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE role_permission (
    role_id       UUID NOT NULL REFERENCES role (id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permission (id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- Fixed permission keys: each one gates a real endpoint in code, so this set
-- is not meant to be end-user-extensible, only assignable to roles.
INSERT INTO permission (id, key, description) VALUES
    ('c0000000-0000-0000-0000-000000000001', 'games.manage', 'Adicionar e editar jogos do catalogo'),
    ('c0000000-0000-0000-0000-000000000002', 'games.price.manage', 'Definir e remover o preco da Ludex por jogo'),
    ('c0000000-0000-0000-0000-000000000003', 'users.manage', 'Buscar usuarios e atribuir cargos'),
    ('c0000000-0000-0000-0000-000000000004', 'roles.manage', 'Criar cargos e definir quais acessos cada cargo tem');

INSERT INTO role (id, name, description) VALUES
    ('d0000000-0000-0000-0000-000000000001', 'ADMIN', 'Acesso total ao painel administrativo'),
    ('d0000000-0000-0000-0000-000000000002', 'USER', 'Usuario comum, sem acesso administrativo');

INSERT INTO role_permission (role_id, permission_id)
SELECT 'd0000000-0000-0000-0000-000000000001', id FROM permission;

ALTER TABLE app_user ADD COLUMN role_id UUID REFERENCES role (id);

UPDATE app_user SET role_id = 'd0000000-0000-0000-0000-000000000001' WHERE role = 'ADMIN';
UPDATE app_user SET role_id = 'd0000000-0000-0000-0000-000000000002' WHERE role = 'USER';

ALTER TABLE app_user ALTER COLUMN role_id SET NOT NULL;
ALTER TABLE app_user DROP COLUMN role;

CREATE INDEX idx_app_user_role_id ON app_user (role_id);
