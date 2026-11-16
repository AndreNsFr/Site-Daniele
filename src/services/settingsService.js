import { query } from '../config/db.js';

export async function getAllConfiguracoes() {
  const result = await query('SELECT chave, valor, descricao FROM configuracao ORDER BY chave');
  return result.rows;
}

export async function getConfiguracao(chave) {
  const result = await query('SELECT chave, valor, descricao FROM configuracao WHERE chave = $1', [chave]);
  return result.rows[0];
}

export async function updateConfiguracao(chave, valor) {
  const result = await query('UPDATE configuracao SET valor = $2 WHERE chave = $1 RETURNING *', [chave, valor]);
  return result.rows[0];
}

export async function getConfiguracoesMultiplas(chaves) {
  const result = await query('SELECT chave, valor FROM configuracao WHERE chave = ANY($1)', [chaves]);
  return Object.fromEntries(result.rows.map(r => [r.chave, r.valor]));
}

export async function getHorariosFuncionamento() {
  return getConfiguracoesMultiplas([
    'horario_abertura_seg_sex',
    'horario_fechamento_seg_sex',
    'horario_abertura_sab',
    'horario_fechamento_sab',
    'horario_abertura_dom',
  ]);
}