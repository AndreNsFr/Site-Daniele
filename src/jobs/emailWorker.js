import cron from 'node-cron';
import { getAgendamentosConcluidosSemFeedback } from '../services/appointmentService.js';
import { enviarPedidoFeedback } from '../services/emailService.js';

console.log('[emailWorker] Iniciando worker de emails...');

cron.schedule('0 9 * * *', async () => {
  console.log('[emailWorker] Verificando agendamentos concluídos sem feedback...');
  try {
    const agendamentos = await getAgendamentosConcluidosSemFeedback();
    console.log(`[emailWorker] Encontrados ${agendamentos.length} agendamentos para solicitar feedback`);

    for (const ag of agendamentos) {
      try {
        await enviarPedidoFeedback(ag);
        console.log(`[emailWorker] Feedback solicitado para agendamento ${ag.id} (${ag.email_cliente})`);
      } catch (e) {
        console.error(`[emailWorker] Falha ao enviar feedback para agendamento ${ag.id}:`, e.message);
      }
    }
  } catch (e) {
    console.error('[emailWorker] Erro na verificação:', e.message);
  }
}, { timezone: 'America/Sao_Paulo' });

console.log('[emailWorker] Agendado para rodar diariamente às 09:00 (America/Sao_Paulo)');