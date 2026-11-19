import { query } from '../config/db.js';
import { getServiceImageUrl, deleteServiceImage } from '../config/upload.js';

function mapServico(row) {
  if (!row) return null;
  return {
    ...row,
    imagem_url: getServiceImageUrl(row.imagem_url)
  };
}

export async function listServicosAtivos() {
  const result = await query(`
    SELECT id, nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, imagem_url, criado_em, atualizado_em
    FROM servico
    WHERE ativo = true
    ORDER BY nome
  `);
  return result.rows.map(mapServico);
}

export async function getServicoById(id) {
  const result = await query(`
    SELECT id, nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, imagem_url, criado_em, atualizado_em
    FROM servico
    WHERE id = $1
  `, [id]);
  return mapServico(result.rows[0]);
}

export async function listAllServicos() {
  const result = await query(`
    SELECT id, nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, imagem_url, criado_em, atualizado_em
    FROM servico
    ORDER BY nome
  `);
  return result.rows.map(mapServico);
}

export async function createServico({ nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, imagem_url }) {
  const result = await query(`
    INSERT INTO servico (nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, imagem_url)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *
  `, [nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, imagem_url || null]);
  return mapServico(result.rows[0]);
}

export async function updateServico(id, { nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, imagem_url }) {
  const result = await query(`
    UPDATE servico
    SET nome = $2, descricao = $3, preco = $4, duracao_minutos = $5, intervalo_minutos = $6, ativo = $7, imagem_url = $8
    WHERE id = $1
    RETURNING *
  `, [id, nome, descricao, preco, duracao_minutos, intervalo_minutos, ativo, imagem_url || null]);
  return mapServico(result.rows[0]);
}

export async function deleteServico(id) {
  // Busca a imagem atual antes de deletar
  const current = await query('SELECT imagem_url FROM servico WHERE id = $1', [id]);
  if (current.rows[0]?.imagem_url) {
    await deleteServiceImage(current.rows[0].imagem_url);
  }
  const result = await query('UPDATE servico SET ativo = false WHERE id = $1 RETURNING *', [id]);
  return mapServico(result.rows[0]);
}