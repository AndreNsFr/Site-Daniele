import { Router, json as jsonParser } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { getDashboardStats, listAgendamentos, atualizarAgendamento, getAgendamentoById } from '../services/appointmentService.js';
import { listAllServicos, createServico, updateServico, deleteServico } from '../services/serviceService.js';
import { listDatasBloqueadas, createDataBloqueada, deleteDataBloqueada } from '../services/dataBloqueadaService.js';
import { listAllFeedbacks, createFeedback, updateFeedbackPublicado, getFeedbackById, listAgendamentosSemFeedback } from '../services/feedbackService.js';
import { updateConfiguracao } from '../services/settingsService.js';
import { exportarDadosCliente, apagarDadosCliente } from '../services/lgpdService.js';
import { servicoSchema, agendamentoAtualizarSchema, dataBloqueadaSchema, feedbackSchema, configuracaoSchema, loginSchema } from '../middleware/validation.js';
import { validate } from '../middleware/validation.js';
import { query } from '../config/db.js';
import { verifyPassword } from '../utils/security.js';
import { uploadServiceImage, handleUploadError } from '../config/upload.js';
import { getPaginationParams } from '../utils/pagination.js';

const router = Router();

// JSON parser apenas para rotas que precisam (login, agendamentos, servicos, horarios, feedbacks, configuracoes)
const json = jsonParser({ limit: '100kb' });
router.use('/login', json);
router.use('/agendamentos', json);
router.use('/servicos', json);
router.use('/horarios', json);
router.use('/feedbacks', json);
router.use('/configuracoes', json);

// Login
router.get('/login', (req, res) => {
  if (req.session.adminId) return res.redirect('/admin');
  res.render('admin/login', { title: 'Login Admin' });
});

router.post('/login', async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    if (req.accepts('html')) {
      return res.status(400).render('admin/login', {
        title: 'Login Admin',
        messages: { error: 'Preencha usuário e senha' }
      });
    }
    return res.status(400).json({ erro: 'VALIDACAO', mensagem: 'Dados de entrada inválidos', detalhes: result.error.flatten().fieldErrors });
  }

  const { usuario, senha } = result.data;
  const adminResult = await query('SELECT * FROM usuario_admin WHERE usuario = $1', [usuario]);
  const admin = adminResult.rows[0];

  if (!admin || !(await verifyPassword(senha, admin.senha_hash))) {
    if (req.accepts('html')) {
      return res.status(401).render('admin/login', {
        title: 'Login Admin',
        messages: { error: 'Usuário ou senha incorretos' }
      });
    }
    return res.status(401).json({ erro: 'CREDENCIAIS_INVALIDAS', mensagem: 'Usuário ou senha incorretos' });
  }

  await new Promise((resolve, reject) => req.session.regenerate(err => (err ? reject(err) : resolve())));
  req.session.adminId = admin.id;
  req.session.usuario = admin.usuario;
  await query('UPDATE usuario_admin SET ultimo_login = NOW() WHERE id = $1', [admin.id]);

  if (req.accepts('html')) {
    return res.redirect('/admin');
  }
  res.json({ ok: true, usuario: admin.usuario });
});

router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ erro: 'LOGOUT_FAILED', mensagem: 'Erro ao fazer logout' });
    res.clearCookie('connect.sid');
    if (req.accepts('html')) return res.redirect('/admin/login');
    res.json({ ok: true });
  });
});

// Dashboard
router.get('/', requireAdmin, async (req, res) => {
  const stats = await getDashboardStats();
  res.render('admin/dashboard', { title: 'Dashboard — Admin', stats });
});

// Agendamentos
router.get('/agendamentos', requireAdmin, async (req, res) => {
  const { status, data_inicio, data_fim, servico_id } = req.query;
  const { pagina, porPagina } = getPaginationParams(req.query);
  const result = await listAgendamentos({
    status: status || null,
    dataInicio: data_inicio || null,
    dataFim: data_fim || null,
    servicoId: parseInt(servico_id) || null,
    pagina,
    porPagina,
  });
  const servicosResult = await query('SELECT id, nome FROM servico WHERE ativo = true ORDER BY nome');

  if (req.accepts('json') && !req.accepts('html')) {
    return res.json(result);
  }
  res.render('admin/agendamentos', { title: 'Agendamentos — Admin', ...result, servicos: servicosResult.rows, filtros: req.query });
});

router.get('/agendamentos/:id', requireAdmin, async (req, res) => {
  const agendamento = await getAgendamentoById(parseInt(req.params.id));
  if (!agendamento) return res.status(404).json({ erro: 'NAO_ENCONTRADO', mensagem: 'Agendamento não encontrado' });
  res.json(agendamento);
});

router.patch('/agendamentos/:id', requireAdmin, validate(agendamentoAtualizarSchema), async (req, res) => {
  try {
    const agendamento = await atualizarAgendamento(parseInt(req.params.id), req.validated);
    if (!agendamento) return res.status(404).json({ erro: 'NAO_ENCONTRADO', mensagem: 'Agendamento não encontrado' });
    res.json(agendamento);
  } catch (e) {
    if (e.status) return res.status(e.status).json({ erro: e.code, mensagem: e.message });
    throw e;
  }
});

// Serviços
router.get('/servicos', requireAdmin, async (req, res) => {
  const servicos = await listAllServicos();
  if (req.accepts('json') && !req.accepts('html')) return res.json({ dados: servicos });
  res.render('admin/servicos', { title: 'Serviços — Admin', servicos });
});

router.get('/servicos/:id', requireAdmin, async (req, res) => {
  const servicoResult = await query('SELECT * FROM servico WHERE id = $1', [parseInt(req.params.id)]);
  if (servicoResult.rows.length === 0) return res.status(404).json({ erro: 'NAO_ENCONTRADO', mensagem: 'Serviço não encontrado' });
  res.json(servicoResult.rows[0]);
});

router.post('/servicos', requireAdmin, uploadServiceImage.single('imagem'), handleUploadError, validate(servicoSchema), async (req, res) => {
  const data = { ...req.validated };
  if (req.file) {
    data.imagem_url = req.file.filename;
  }
  const servico = await createServico(data);
  res.status(201).json(servico);
});

router.patch('/servicos/:id', requireAdmin, uploadServiceImage.single('imagem'), handleUploadError, validate(servicoSchema.partial()), async (req, res) => {
  const data = { ...req.validated };
  if (req.file) {
    data.imagem_url = req.file.filename;
  }
  const servico = await updateServico(parseInt(req.params.id), data);
  if (!servico) return res.status(404).json({ erro: 'NAO_ENCONTRADO', mensagem: 'Serviço não encontrado' });
  res.json(servico);
});

router.delete('/servicos/:id', requireAdmin, async (req, res) => {
  const servico = await deleteServico(parseInt(req.params.id));
  if (!servico) return res.status(404).json({ erro: 'NAO_ENCONTRADO', mensagem: 'Serviço não encontrado' });
  res.json({ ok: true });
});

// Datas Bloqueadas
router.get('/horarios/bloqueados', requireAdmin, async (req, res) => {
  const dados = await listDatasBloqueadas();
  if (req.accepts('json') && !req.accepts('html')) return res.json({ dados });
  res.render('admin/horarios', { title: 'Horários — Admin', bloqueados: dados });
});

router.post('/horarios/bloqueados', requireAdmin, validate(dataBloqueadaSchema), async (req, res) => {
  const bloqueado = await createDataBloqueada(req.validated);
  res.status(201).json(bloqueado);
});

router.delete('/horarios/bloqueados/:id', requireAdmin, async (req, res) => {
  const bloqueado = await deleteDataBloqueada(parseInt(req.params.id));
  if (!bloqueado) return res.status(404).json({ erro: 'NAO_ENCONTRADO', mensagem: 'Data bloqueada não encontrada' });
  res.json({ ok: true });
});

// Feedbacks
router.get('/feedbacks', requireAdmin, async (req, res) => {
  const { pagina, porPagina } = getPaginationParams(req.query);
  const result = await listAllFeedbacks({ pagina, porPagina });
  if (req.accepts('json') && !req.accepts('html')) return res.json(result);
  const agendamentosSemFeedback = await listAgendamentosSemFeedback();
  res.render('admin/feedbacks', { title: 'Feedbacks — Admin', ...result, agendamentosSemFeedback });
});

router.get('/feedbacks/:id', requireAdmin, async (req, res) => {
  const feedback = await getFeedbackById(parseInt(req.params.id));
  if (!feedback) return res.status(404).json({ erro: 'NAO_ENCONTRADO', mensagem: 'Feedback não encontrado' });
  res.json(feedback);
});

router.post('/feedbacks', requireAdmin, validate(feedbackSchema), async (req, res) => {
  const feedback = await createFeedback(req.validated);
  res.status(201).json(feedback);
});

router.patch('/feedbacks/:id/publicar', requireAdmin, async (req, res) => {
  const { publicado } = req.body || {};
  if (typeof publicado !== 'boolean') return res.status(400).json({ erro: 'VALIDACAO', mensagem: 'Campo "publicado" deve ser booleano' });
  const feedback = await updateFeedbackPublicado(parseInt(req.params.id), publicado);
  if (!feedback) return res.status(404).json({ erro: 'NAO_ENCONTRADO', mensagem: 'Feedback não encontrado' });
  res.json(feedback);
});

// Configurações
router.get('/configuracoes', requireAdmin, async (req, res) => {
  const { email_smtp_senha, ...configuracoes } = res.locals.config;
  if (req.accepts('json') && !req.accepts('html')) return res.json({ dados: configuracoes });
  res.render('admin/configuracoes', { title: 'Configurações — Admin' });
});

router.patch('/configuracoes/:chave', requireAdmin, validate(configuracaoSchema), async (req, res) => {
  const configuracao = await updateConfiguracao(req.params.chave, req.validated.valor);
  if (!configuracao) return res.status(404).json({ erro: 'NAO_ENCONTRADO', mensagem: 'Configuração não encontrada' });
  res.json(configuracao);
});

// LGPD
router.get('/lgpd/exportar/:email', requireAdmin, async (req, res) => {
  const dados = await exportarDadosCliente(req.params.email);
  res.json(dados);
});

router.delete('/lgpd/apagar/:email', requireAdmin, async (req, res) => {
  const result = await apagarDadosCliente(req.params.email);
  res.json(result);
});

export default router;
