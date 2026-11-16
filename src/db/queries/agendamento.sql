-- name: createAgendamento
INSERT INTO agendamento (servico_id, nome_cliente, telefone_cliente, email_cliente, data_agendamento, hora_agendamento, observacoes, status, confirmado_em)
VALUES ($1, $2, $3, $4, $5, $6, $7, 'confirmado', NOW())
RETURNING *;

-- name: getAgendamentoById
SELECT a.*, s.nome as servico_nome, s.duracao_minutos, s.intervalo_minutos, s.preco as servico_preco
FROM agendamento a
JOIN servico s ON s.id = a.servico_id
WHERE a.id = $1;

-- name: listAgendamentos
SELECT a.*, s.nome as servico_nome
FROM agendamento a
JOIN servico s ON s.id = a.servico_id
WHERE ($1::varchar IS NULL OR a.status = $1)
  AND ($2::date IS NULL OR a.data_agendamento >= $2)
  AND ($3::date IS NULL OR a.data_agendamento <= $3)
  AND ($4::int IS NULL OR a.servico_id = $4)
ORDER BY a.data_agendamento, a.hora_agendamento
LIMIT $5 OFFSET $6;

-- name: countAgendamentos
SELECT COUNT(*)
FROM agendamento
WHERE ($1::varchar IS NULL OR status = $1)
  AND ($2::date IS NULL OR data_agendamento >= $2)
  AND ($3::date IS NULL OR data_agendamento <= $3)
  AND ($4::int IS NULL OR servico_id = $4);

-- name: updateAgendamentoStatus
UPDATE agendamento
SET status = $2,
    observacoes = COALESCE($3, observacoes),
    cancelado_em = CASE WHEN $2 = 'cancelado' THEN NOW() ELSE cancelado_em END,
    confirmado_em = CASE WHEN $2 = 'confirmado' AND confirmado_em IS NULL THEN NOW() ELSE confirmado_em END
WHERE id = $1
RETURNING *;

-- name: checkConflitoHorario
SELECT 1 FROM agendamento
WHERE servico_id = $1
  AND data_agendamento = $2
  AND hora_agendamento = $3
  AND status IN ('confirmado', 'concluido')
LIMIT 1;

-- name: getAgendamentosPeriodo
SELECT servico_id, data_agendamento, hora_agendamento
FROM agendamento
WHERE data_agendamento BETWEEN $1 AND $2
  AND status IN ('confirmado', 'concluido');

-- name: getAgendamentosConcluidosSemFeedback
SELECT a.*, s.nome as servico_nome
FROM agendamento a
JOIN servico s ON s.id = a.servico_id
WHERE a.status = 'concluido'
  AND NOT EXISTS (SELECT 1 FROM feedback f WHERE f.agendamento_id = a.id)
  AND a.data_agendamento = CURRENT_DATE - INTERVAL '1 day';