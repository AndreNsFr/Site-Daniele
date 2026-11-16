import { query } from '../config/db.js';

/**
 * @typedef {Object} Slot
 * @property {string} hora - HH:MM
 * @property {boolean} disponivel
 */

/**
 * Gera slots livres para uma data/serviço
 * @param {Object} params
 * @param {string} params.data - YYYY-MM-DD
 * @param {number} params.servicoId
 * @returns {Promise<Slot[]>}
 */
export async function getSlotsLivres({ data, servicoId }) {
  // 1. Carrega serviço
  const servicoResult = await query(
    'SELECT duracao_minutos, intervalo_minutos FROM servico WHERE id = $1 AND ativo = true',
    [servicoId]
  );
  if (!servicoResult.rows[0]) throw new Error('SERVICO_INEXISTENTE');
  const { duracao_minutos, intervalo_minutos } = servicoResult.rows[0];

  // 2. Carrega configs de horário
  const configsResult = await query(`
    SELECT chave, valor FROM configuracao
    WHERE chave IN (
      'horario_abertura_seg_sex', 'horario_fechamento_seg_sex',
      'horario_abertura_sab', 'horario_fechamento_sab',
      'horario_abertura_dom', 'intervalo_padrao_minutos'
    )
  `);
  const cfg = Object.fromEntries(configsResult.rows.map(r => [r.chave, r.valor]));

  // 3. Determina horário de funcionamento do dia
  const dataObj = new Date(data + 'T00:00:00-03:00');
  const diaSemana = dataObj.getDay();
  let abertura, fechamento;
  if (diaSemana === 0) { abertura = cfg.horario_abertura_dom; fechamento = cfg.horario_fechamento_dom; }
  else if (diaSemana === 6) { abertura = cfg.horario_abertura_sab; fechamento = cfg.horario_fechamento_sab; }
  else { abertura = cfg.horario_abertura_seg_sex; fechamento = cfg.horario_fechamento_seg_sex; }
  if (!abertura || !fechamento) return [];

  // 4. Gera slots base
  const passo = duracao_minutos + (intervalo_minutos || parseInt(cfg.intervalo_padrao_minutos || '15', 10));
  const slots = [];
  let [h, m] = abertura.split(':').map(Number);
  const [hFim, mFim] = fechamento.split(':').map(Number);
  const fimMinutos = hFim * 60 + mFim;

  while (true) {
    const inicioMinutos = h * 60 + m;
    const fimSlot = inicioMinutos + duracao_minutos;
    if (fimSlot > fimMinutos) break;
    const horaStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    slots.push({ hora: horaStr, disponivel: true });
    m += passo;
    h += Math.floor(m / 60);
    m = m % 60;
  }

  // 5. Remove slots passados (se data == hoje)
  const agora = new Date();
  const hojeStr = agora.toISOString().split('T')[0];
  if (data === hojeStr) {
    const agoraMinutos = agora.getHours() * 60 + agora.getMinutes();
    for (const s of slots) {
      const [sh, sm] = s.hora.split(':').map(Number);
      if (sh * 60 + sm <= agoraMinutos) s.disponivel = false;
    }
  }

  // 6. Remove datas bloqueadas
  const bloqueadasResult = await query(`
    SELECT 1 FROM data_bloqueada
    WHERE (recorrente = false AND data = $1)
       OR (recorrente = true AND dia_semana = $2)
    LIMIT 1
  `, [data, diaSemana]);
  if (bloqueadasResult.rows.length > 0) {
    return slots.map(s => ({ ...s, disponivel: false }));
  }

  // 7. Remove agendamentos existentes
  const agendadosResult = await query(`
    SELECT hora_agendamento FROM agendamento
    WHERE servico_id = $1 AND data_agendamento = $2
      AND status IN ('confirmado', 'concluido')
  `, [servicoId, data]);
  const ocupados = new Set(agendadosResult.rows.map(r => r.hora_agendamento));
  for (const s of slots) {
    if (ocupados.has(s.hora)) s.disponivel = false;
  }

  return slots;
}