import { query, transaction } from '../config/db.js';
import { getSlotsLivres } from './availabilityService.js';

export async function criarAgendamento(dados) {
  const { servico_id, nome_cliente, telefone_cliente, email_cliente, data_agendamento, hora_agendamento, observacoes } = dados;

  // 1. Valida serviço ativo
  const servicoResult = await query('SELECT * FROM servico WHERE id = $1 AND ativo = true', [servico_id]);
  if (!servicoResult.rows[0]) throw { status: 404, code: 'SERVICO_INATIVO', message: 'Serviço não encontrado ou inativo' };

  // 2. Valida antecedência máxima
  const cfgResult = await query("SELECT valor FROM configuracao WHERE chave = 'antecedencia_maxima_dias'");
  const maxDias = parseInt(cfgResult.rows[0]?.valor || '90', 10);
  const diffDias = (new Date(data_agendamento) - new Date()) / (1000 * 60 * 60 * 24);
  if (diffDias > maxDias) throw { status: 400, code: 'ANTECEDENCIA_EXCEDIDA', message: `Agendamento só permitido com até ${maxDias} dias de antecedência` };

  // 3. Verifica disponibilidade
  const slots = await getSlotsLivres({ data: data_agendamento, servicoId: servico_id });
  const slot = slots.find(s => s.hora === hora_agendamento);
  if (!slot || !slot.disponivel) throw { status: 409, code: 'HORARIO_INDISPONIVEL', message: 'Horário não disponível para esta data' };

  // 4. Insere com transação
  try {
    const result = await transaction(async (client) => {
      const insertResult = await client.query(`
        INSERT INTO agendamento (servico_id, nome_cliente, telefone_cliente, email_cliente, data_agendamento, hora_agendamento, observacoes, status, confirmado_em)
        VALUES ($1,$2,$3,$4,$5,$6,$7,'confirmado',NOW())
        RETURNING *
      `, [servico_id, nome_cliente, telefone_cliente, email_cliente, data_agendamento, hora_agendamento, observacoes || null]);
      return insertResult.rows[0];
    });
    return result;
  } catch (err) {
    if (err.code === '23505') throw { status: 409, code: 'CONFLITO_HORARIO', message: 'Horário acabou de ser ocupado' };
    throw err;
  }
}

export async function getAgendamentoById(id) {
  const result = await query(`
    SELECT a.*, s.nome as servico_nome, s.duracao_minutos, s.intervalo_minutos, s.preco as servico_preco
    FROM agendamento a
    JOIN servico s ON s.id = a.servico_id
    WHERE a.id = $1
  `, [id]);
  return result.rows[0];
}

export async function listAgendamentos({ status, dataInicio, dataFim, servicoId, pagina = 1, porPagina = 20 }) {
  const offset = (pagina - 1) * porPagina;
  const [dadosResult, totalResult] = await Promise.all([
    query(`
      SELECT a.*, s.nome as servico_nome
      FROM agendamento a
      JOIN servico s ON s.id = a.servico_id
      WHERE ($1::varchar IS NULL OR a.status = $1)
        AND ($2::date IS NULL OR a.data_agendamento >= $2)
        AND ($3::date IS NULL OR a.data_agendamento <= $3)
        AND ($4::int IS NULL OR a.servico_id = $4)
      ORDER BY a.data_agendamento, a.hora_agendamento
      LIMIT $5 OFFSET $6
    `, [status, dataInicio, dataFim, servicoId, porPagina, offset]),
    query(`
      SELECT COUNT(*)
      FROM agendamento
      WHERE ($1::varchar IS NULL OR status = $1)
        AND ($2::date IS NULL OR data_agendamento >= $2)
        AND ($3::date IS NULL OR data_agendamento <= $3)
        AND ($4::int IS NULL OR servico_id = $4)
    `, [status, dataInicio, dataFim, servicoId]),
  ]);

  const total = parseInt(totalResult.rows[0].count, 10);
  return {
    dados: dadosResult.rows,
    paginacao: {
      pagina,
      por_pagina: porPagina,
      total,
      total_paginas: Math.ceil(total / porPagina),
    },
  };
}

export async function atualizarAgendamento(id, { status, observacoes }) {
  const result = await query(`
    UPDATE agendamento
    SET status = $2,
        observacoes = COALESCE($3, observacoes),
        cancelado_em = CASE WHEN $2 = 'cancelado' THEN NOW() ELSE cancelado_em END,
        confirmado_em = CASE WHEN $2 = 'confirmado' AND confirmado_em IS NULL THEN NOW() ELSE confirmado_em END
    WHERE id = $1
    RETURNING *
  `, [id, status, observacoes]);
  return result.rows[0];
}

export async function getDashboardStats() {
  const hoje = new Date().toISOString().split('T')[0];
  const semanaInicio = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [hojeResult, semanaResult] = await Promise.all([
    query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'confirmado') as confirmados,
        COUNT(*) FILTER (WHERE status = 'concluido') as concluidos
      FROM agendamento
      WHERE data_agendamento = $1
    `, [hoje]),
    query(`
      SELECT 
        COUNT(*) as total,
        status,
        COUNT(*) as count
      FROM agendamento
      WHERE data_agendamento >= $1
      GROUP BY status
    `, [semanaInicio]),
  ]);

  const porStatus = {};
  for (const row of semanaResult.rows) {
    porStatus[row.status] = parseInt(row.count, 10);
  }

  return {
    hoje: {
      total: parseInt(hojeResult.rows[0].total, 10),
      confirmados: parseInt(hojeResult.rows[0].confirmados, 10),
      concluidos: parseInt(hojeResult.rows[0].concluidos, 10),
    },
    semana: {
      total: porStatus.confirmado + porStatus.cancelado + porStatus.concluido + (porStatus.nao_compareceu || 0),
      por_status: porStatus,
    },
  };
}

export async function getAgendamentosConcluidosSemFeedback() {
  const result = await query(`
    SELECT a.*, s.nome as servico_nome
    FROM agendamento a
    JOIN servico s ON s.id = a.servico_id
    WHERE a.status = 'concluido'
      AND NOT EXISTS (SELECT 1 FROM feedback f WHERE f.agendamento_id = a.id)
      AND a.data_agendamento = CURRENT_DATE - INTERVAL '1 day'
  `);
  return result.rows;
}