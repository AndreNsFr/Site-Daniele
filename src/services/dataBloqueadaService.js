import { query } from '../config/db.js';

export async function listDatasBloqueadas() {
  const result = await query(`
    SELECT id, data, motivo, recorrente, dia_semana, criado_em
    FROM data_bloqueada
    ORDER BY 
      CASE WHEN recorrente THEN 0 ELSE 1 END,
      CASE WHEN recorrente THEN dia_semana ELSE data END
  `);
  return result.rows;
}

export async function createDataBloqueada({ data, motivo, recorrente, dia_semana }) {
  const result = await query(`
    INSERT INTO data_bloqueada (data, motivo, recorrente, dia_semana)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `, [data || null, motivo, recorrente, dia_semana || null]);
  return result.rows[0];
}

export async function deleteDataBloqueada(id) {
  const result = await query('DELETE FROM data_bloqueada WHERE id = $1 RETURNING *', [id]);
  return result.rows[0];
}