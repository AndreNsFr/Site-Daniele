-- name: getServicosAtivos
SELECT id, nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, criado_em, atualizado_em
FROM servico
WHERE ativo = true
ORDER BY nome;

-- name: getServicoById
SELECT id, nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, criado_em, atualizado_em
FROM servico
WHERE id = $1;

-- name: getAllServicos
SELECT id, nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, criado_em, atualizado_em
FROM servico
ORDER BY nome;

-- name: createServico
INSERT INTO servico (nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;

-- name: updateServico
UPDATE servico
SET nome = $2,
    descricao = $3,
    preco = $4,
    duracao_minutos = $5,
    intervalo_minutos = $6,
    ativo = $7
WHERE id = $1
RETURNING *;

-- name: deleteServico
UPDATE servico SET ativo = false WHERE id = $1 RETURNING *;