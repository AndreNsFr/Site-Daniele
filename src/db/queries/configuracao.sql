-- name: getAllConfiguracoes
SELECT chave, valor, descricao FROM configuracao ORDER BY chave;

-- name: getConfiguracaoByChave
SELECT chave, valor, descricao FROM configuracao WHERE chave = $1;

-- name: updateConfiguracao
UPDATE configuracao SET valor = $2 WHERE chave = $1 RETURNING *;

-- name: getConfiguracoesMultiplas
SELECT chave, valor FROM configuracao WHERE chave = ANY($1);