-- name: getConfiguracoesHorario
SELECT chave, valor FROM configuracao
WHERE chave IN (
  'horario_abertura_seg_sex', 'horario_fechamento_seg_sex',
  'horario_abertura_sab', 'horario_fechamento_sab',
  'horario_abertura_dom', 'intervalo_padrao_minutos',
  'antecedencia_maxima_dias'
);

-- name: getDatasBloqueadas
SELECT data, dia_semana, recorrente FROM data_bloqueada
WHERE (recorrente = false AND data BETWEEN $1 AND $2)
   OR (recorrente = true);

-- name: getDataBloqueadaById
SELECT id, data, motivo, recorrente, dia_semana, criado_em
FROM data_bloqueada
WHERE id = $1;

-- name: listDatasBloqueadas
SELECT id, data, motivo, recorrente, dia_semana, criado_em
FROM data_bloqueada
ORDER BY 
  CASE WHEN recorrente THEN 0 ELSE 1 END,
  CASE WHEN recorrente THEN dia_semana ELSE data END;

-- name: createDataBloqueada
INSERT INTO data_bloqueada (data, motivo, recorrente, dia_semana)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: deleteDataBloqueada
DELETE FROM data_bloqueada WHERE id = $1 RETURNING *;

-- name: checkDataBloqueada
SELECT 1 FROM data_bloqueada
WHERE (recorrente = false AND data = $1)
   OR (recorrente = true AND dia_semana = $2)
LIMIT 1;