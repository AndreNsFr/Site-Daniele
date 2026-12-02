import { query } from '../config/db.js';

export async function listFeedbacksPublicados({ pagina = 1, porPagina = 10 }) {
  const offset = (pagina - 1) * porPagina;
  const [dadosResult, totalResult] = await Promise.all([
    query(`
      SELECT f.*, a.data_agendamento, s.nome as servico_nome
      FROM feedback f
      JOIN agendamento a ON a.id = f.agendamento_id
      JOIN servico s ON s.id = a.servico_id
      WHERE f.publicado = true
      ORDER BY f.publicado_em DESC
      LIMIT $1 OFFSET $2
    `, [porPagina, offset]),
    query('SELECT COUNT(*) FROM feedback WHERE publicado = true'),
  ]);

  const total = parseInt(totalResult.rows[0].count, 10);
  return {
    dados: dadosResult.rows,
    paginacao: { pagina, por_pagina: porPagina, total, total_paginas: Math.ceil(total / porPagina) },
  };
}

export async function listAllFeedbacks({ pagina = 1, porPagina = 20 }) {
  const offset = (pagina - 1) * porPagina;
  const [dadosResult, totalResult] = await Promise.all([
    query(`
      SELECT f.*, a.data_agendamento, s.nome as servico_nome
      FROM feedback f
      JOIN agendamento a ON a.id = f.agendamento_id
      JOIN servico s ON s.id = a.servico_id
      ORDER BY f.criado_em DESC
      LIMIT $1 OFFSET $2
    `, [porPagina, offset]),
    query('SELECT COUNT(*) FROM feedback'),
  ]);

  const total = parseInt(totalResult.rows[0].count, 10);
  return {
    dados: dadosResult.rows,
    paginacao: { pagina, por_pagina: porPagina, total, total_paginas: Math.ceil(total / porPagina) },
  };
}

export async function getFeedbackById(id) {
  const result = await query(`
    SELECT f.*, a.data_agendamento, s.nome as servico_nome
    FROM feedback f
    JOIN agendamento a ON a.id = f.agendamento_id
    JOIN servico s ON s.id = a.servico_id
    WHERE f.id = $1
  `, [id]);
  return result.rows[0];
}

export async function createFeedback({ agendamento_id, nome_cliente, nota, comentario, publicado }) {
  const result = await query(`
    INSERT INTO feedback (agendamento_id, nome_cliente, nota, comentario, publicado)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `, [agendamento_id, nome_cliente, nota, comentario || null, publicado || false]);
  return result.rows[0];
}

export async function updateFeedbackPublicado(id, publicado) {
  const result = await query(`
    UPDATE feedback 
    SET publicado = $2, publicado_em = CASE WHEN $2 THEN NOW() ELSE NULL END
    WHERE id = $1
    RETURNING *
  `, [id, publicado]);
  return result.rows[0];
}

export async function listAgendamentosSemFeedback() {
  const result = await query(`
    SELECT a.id, a.nome_cliente, a.data_agendamento, s.nome as servico_nome
    FROM agendamento a
    JOIN servico s ON s.id = a.servico_id
    WHERE a.status = 'concluido'
      AND NOT EXISTS (SELECT 1 FROM feedback f WHERE f.agendamento_id = a.id)
    ORDER BY a.data_agendamento DESC
  `);
  return result.rows;
}

export async function checkFeedbackExists(agendamentoId) {
  const result = await query('SELECT 1 FROM feedback WHERE agendamento_id = $1 LIMIT 1', [agendamentoId]);
  return result.rows.length > 0;
}