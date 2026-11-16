import cron from 'node-cron';
import { query } from '../config/db.js';

console.log('[cleanup] Iniciando worker de limpeza...');

cron.schedule('0 3 * * 0', async () => {
  console.log('[cleanup] Limpeza semanal iniciada...');
  try {
    // Limpa sessões expiradas (express-session com connect-pg-simple faz isso automaticamente, mas garante)
    const sessoesResult = await query('DELETE FROM "session" WHERE expire < NOW()');
    console.log(`[cleanup] ${sessoesResult.rowCount} sessões expiradas removidas`);

    // Logs antigos poderiam ser limpos aqui se houvesse tabela de logs
    console.log('[cleanup] Limpeza semanal concluída');
  } catch (e) {
    console.error('[cleanup] Erro:', e.message);
  }
}, { timezone: 'America/Sao_Paulo' });

console.log('[cleanup] Agendado para rodar semanalmente (domingo 03:00)');