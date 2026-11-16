-- name: getFeedbacksPublicados
SELECT f.*, a.data_agendamento, s.nome as servico_nome
FROM feedback f
JOIN agendamento a ON a.id = f.agendamento_id
JOIN servico s ON s.id = a.servico_id
WHERE f.publicado = true
ORDER BY f.publicado_em DESC
LIMIT $1 OFFSET $2;

-- name: countFeedbacksPublicados
SELECT COUNT(*) FROM feedback WHERE publicado = true;

-- name: getAllFeedbacks
SELECT f.*, a.data_agendamento, s.nome as servico_nome
FROM feedback f
JOIN agendamento a ON a.id = f.agendamento_id
JOIN servico s ON s.id = a.servico_id
ORDER BY f.criado_em DESC
LIMIT $1 OFFSET $2;

-- name: getFeedbackById
SELECT f.*, a.data_agendamento, s.nome as servico_nome
FROM feedback f
JOIN agendamento a ON a.id = f.agendamento_id
JOIN servico s ON s.id = a.servico_id
WHERE f.id = $1;

-- name: createFeedback
INSERT INTO feedback (agendamento_id, nome_cliente, nota, comentario, publicado)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: updateFeedbackPublicado
UPDATE feedback SET publicado = $2, publicado_em = CASE WHEN $2 THEN NOW() ELSE NULL END WHERE id = $1 RETURNING *;

-- name: checkFeedbackExists
SELECT 1 FROM feedback WHERE agendamento_id = $1 LIMIT 1;