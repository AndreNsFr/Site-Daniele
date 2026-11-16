-- name: getAdminByUsuario
SELECT id, usuario, senha_hash, ultimo_login, criado_em
FROM usuario_admin
WHERE usuario = $1;

-- name: getAdminById
SELECT id, usuario, senha_hash, ultimo_login, criado_em
FROM usuario_admin
WHERE id = $1;

-- name: updateAdminLastLogin
UPDATE usuario_admin SET ultimo_login = NOW() WHERE id = $1 RETURNING *;

-- name: createAdmin
INSERT INTO usuario_admin (usuario, senha_hash) VALUES ($1, $2) RETURNING *;