import { config } from '../config/env.js';

export function errorHandler(err, req, res, next) {
  console.error('[ERROR]', {
    message: err.message,
    stack: config.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
    ip: req.ip,
  });

  // Erro de validação Zod
  if (err.name === 'ZodError') {
    return res.status(400).json({
      erro: 'VALIDACAO',
      mensagem: 'Dados inválidos',
      detalhes: err.flatten().fieldErrors,
    });
  }

  // Erro de constraint única (PostgreSQL)
  if (err.code === '23505') {
    return res.status(409).json({
      erro: 'CONFLITO',
      mensagem: 'Registro duplicado ou conflito de horário',
    });
  }

  // Erro de foreign key
  if (err.code === '23503') {
    return res.status(400).json({
      erro: 'REFERENCIA_INVALIDA',
      mensagem: 'Referência a registro inexistente',
    });
  }

  // Erro de sintaxe JSON
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    console.error('[JSON PARSE ERROR]', {
      path: req.path,
      method: req.method,
      contentType: req.headers['content-type'],
      rawBody: req.rawBody ? req.rawBody.substring(0, 1000) : 'N/A',
    });
    return res.status(400).json({
      erro: 'JSON_INVALIDO',
      mensagem: 'Corpo da requisição inválido',
    });
  }

  // Erro personalizado com status
  if (err.status && err.code) {
    return res.status(err.status).json({
      erro: err.code,
      mensagem: err.message,
    });
  }

  // Erro genérico
  const status = err.status || 500;
  const message = config.NODE_ENV === 'production' && status === 500
    ? 'Erro interno do servidor'
    : err.message;

  res.status(status).json({
    erro: 'ERRO_INTERNO',
    mensagem: message,
  });
}

export function notFoundHandler(req, res) {
  if (req.accepts('json') && !req.accepts('html')) {
    return res.status(404).json({ erro: 'NAO_ENCONTRADO', mensagem: 'Rota não encontrada' });
  }
  res.status(404).render('404', { title: 'Página não encontrada' });
}