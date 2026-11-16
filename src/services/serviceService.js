import { query } from '../config/db.js';

export async function listServicosAtivos() {
  const result = await query(`
    SELECT id, nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, criado_em, atualizado_em
    FROM servico
    WHERE ativo = true
    ORDER BY nome
  `);
  return result.rows;
}

export async function getServicoById(id) {
  const result = await query(`
    SELECT id, nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, criado_em, atualizado_em
    FROM servico
    WHERE id = $1
  `, [id]);
  return result.rows[0];
}

export async function listAllServicos() {
  const result = await query(`
    SELECT id, nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, criado_em, atualizado_em
    FROM servico
    ORDER BY nome
  `);
  return result.rows;
}

export async function createServico({ nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo }) {
  const result = await query(`
    INSERT INTO servico (nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `, [nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo]);
  return result.rows[0];
}

export async function updateServico(id, { nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo }) {
  const result = await query(`
    UPDATE servico
    SET nome = $2, descricao = $3, preco = $4, duracao_minutos = $5, intervalo_minutos = $6, ativo = $7
    WHERE id = $1
    RETURNING *
  `, [id, nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo]);
  return result.rows[0];
}

export async function deleteServico(id) {
  const result = await query('UPDATE servico SET ativo = false WHERE id = $1 RETURNING *', [id]);
  return result.rows[0];
}