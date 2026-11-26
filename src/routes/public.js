import { Router, json as jsonParser } from 'express';
import { listServicosAtivos, getServicoById } from '../services/serviceService.js';
import { criarAgendamento, getAgendamentoById } from '../services/appointmentService.js';
import { listFeedbacksPublicados } from '../services/feedbackService.js';
import { getSlotsLivres } from '../services/availabilityService.js';
import { disponibilidadeSchema } from '../middleware/validation.js';
import { validate } from '../middleware/validation.js';
import { agendamentoCriarSchema } from '../middleware/validation.js';

const router = Router();

router.get('/', async (req, res) => {
  const servicos = await listServicosAtivos();
  res.render('index', { title: 'Studio Daniele Ferreira', servicos });
});

router.get('/servicos', async (req, res) => {
  const servicos = await listServicosAtivos();
  res.render('servicos/lista', { title: 'Serviços — Studio Daniele Ferreira', servicos });
});

router.get('/servicos/:id', async (req, res) => {
  const servico = await getServicoById(parseInt(req.params.id));
  if (!servico || !servico.ativo) {
    return res.status(404).render('404', { title: 'Serviço não encontrado' });
  }
  res.render('servicos/detalhe', { title: `${servico.nome} — Studio Daniele Ferreira`, servico });
});

router.post('/agendamentos', jsonParser({ limit: '100kb' }), validate(agendamentoCriarSchema), async (req, res) => {
  try {
    const agendamento = await criarAgendamento(req.validated);
    // Envia email de confirmação (não bloqueia resposta)
    import('../services/emailService.js').then(({ enviarConfirmacaoAgendamento }) => {
      enviarConfirmacaoAgendamento(agendamento).catch(e => console.error('[email] Falha ao enviar confirmação:', e.message));
    });
    res.status(201).json({ id: agendamento.id, status: agendamento.status, mensagem: 'Agendamento confirmado com sucesso!' });
  } catch (e) {
    if (e.status) return res.status(e.status).json({ erro: e.code, mensagem: e.message });
    throw e;
  }
});

router.get('/agendamentos/:id/confirmacao', async (req, res) => {
  const agendamento = await getAgendamentoById(parseInt(req.params.id));
  if (!agendamento) {
    return res.status(404).render('404', { title: 'Agendamento não encontrado' });
  }
  res.render('agendamento/confirmacao', { title: 'Confirmação de Agendamento', agendamento });
});

router.post('/api/disponibilidade', jsonParser({ limit: '100kb' }), validate(disponibilidadeSchema), async (req, res) => {
  try {
    const slots = await getSlotsLivres({ data: req.validated.data, servicoId: req.validated.servico_id });
    res.json({ data: req.validated.data, servico_id: req.validated.servico_id, slots });
  } catch (e) {
    if (e.message === 'SERVICO_INEXISTENTE') return res.status(404).json({ erro: 'SERVICO_NAO_ENCONTRADO', mensagem: 'Serviço não encontrado' });
    throw e;
  }
});

router.get('/avaliacoes', async (req, res) => {
  const { pagina = 1, por_pagina = 10 } = req.query;
  const result = await listFeedbacksPublicados({ pagina: parseInt(pagina), porPagina: parseInt(por_pagina) });
  res.render('avaliacoes', { title: 'Avaliações — Studio Daniele Ferreira', ...result });
});

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;