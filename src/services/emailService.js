import { renderFile } from 'ejs';
import { fileURLToPath } from 'url';
import path from 'path';
import { sendMail } from '../config/email.js';
import { query } from '../config/db.js';
import { formatDateBR } from '../utils/date.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const viewsDir = path.resolve(__dirname, '../views/emails');

export async function enviarConfirmacaoAgendamento(agendamento) {
  const servicoResult = await query('SELECT nome, preco FROM servico WHERE id = $1', [agendamento.servico_id]);
  const servico = servicoResult.rows[0];
  const nomeEstudioResult = await query("SELECT valor FROM configuracao WHERE chave = 'nome_estudio'");
  const nomeEstudio = nomeEstudioResult.rows[0]?.valor || 'Studio Daniele Ferreira';

  const html = await renderFile(path.join(viewsDir, 'confirmacao-agendamento.ejs'), {
    nome_cliente: agendamento.nome_cliente,
    servico_nome: servico?.nome || 'Serviço',
    servico_preco: servico?.preco ? Number(servico.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '',
    data: formatDateBR(agendamento.data_agendamento),
    hora: String(agendamento.hora_agendamento).slice(0, 5),
    nome_estudio: nomeEstudio,
  });

  await sendMail({
    to: agendamento.email_cliente,
    subject: `Confirmação de agendamento — ${servico?.nome || 'Serviço'}`,
    html,
  });
}

export async function enviarPedidoFeedback(agendamento) {
  const servicoResult = await query('SELECT nome FROM servico WHERE id = $1', [agendamento.servico_id]);
  const servico = servicoResult.rows[0];
  const nomeEstudioResult = await query("SELECT valor FROM configuracao WHERE chave = 'nome_estudio'");
  const nomeEstudio = nomeEstudioResult.rows[0]?.valor || 'Studio Daniele Ferreira';
  const appUrl = process.env.APP_URL || 'http://localhost:3000';

  const html = await renderFile(path.join(viewsDir, 'pedido-feedback.ejs'), {
    nome_cliente: agendamento.nome_cliente,
    servico_nome: servico?.nome || 'Serviço',
    link_feedback: `${appUrl}/feedback/${agendamento.id}`,
    nome_estudio: nomeEstudio,
  });

  await sendMail({
    to: agendamento.email_cliente,
    subject: `Como foi sua experiência? — ${servico?.nome || 'Serviço'}`,
    html,
  });
}