import { query } from '../config/db.js';

export async function exportarDadosCliente(email) {
  const [agendamentosResult, feedbacksResult] = await Promise.all([
    query(`
      SELECT a.*, s.nome as servico_nome
      FROM agendamento a
      JOIN servico s ON s.id = a.servico_id
      WHERE a.email_cliente = $1
      ORDER BY a.data_agendamento, a.hora_agendamento
    `, [email]),
    query(`
      SELECT f.*, a.data_agendamento, s.nome as servico_nome
      FROM feedback f
      JOIN agendamento a ON a.id = f.agendamento_id
      JOIN servico s ON s.id = a.servico_id
      WHERE a.email_cliente = $1
      ORDER BY f.criado_em
    `, [email]),
  ]);

  return {
    agendamentos: agendamentosResult.rows,
    feedbacks: feedbacksResult.rows,
  };
}

export async function apagarDadosCliente(email) {
  const agendamentosResult = await query('DELETE FROM agendamento WHERE email_cliente = $1 RETURNING id', [email]);
  const feedbacksResult = await query(`
    DELETE FROM feedback 
    WHERE agendamento_id IN (SELECT id FROM agendamento WHERE email_cliente = $1)
    RETURNING id
  `, [email]);

  return {
    agendamentos_removidos: agendamentosResult.rowCount,
    feedbacks_removidos: feedbacksResult.rowCount,
  };
}