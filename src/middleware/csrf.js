import csrf from 'csurf';
import { config } from '../config/env.js';

const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: config.NODE_ENV === 'production',
    sameSite: 'lax',
  },
});

export function csrfMiddleware(req, res, next) {
  // Não aplicar CSRF em rotas de API JSON
  if (req.path.startsWith('/api/') || req.path.startsWith('/admin/api/') || req.path === '/admin/login') {
    return next();
  }
  // Também pular CSRF para rotas admin que são API (POST, PATCH, DELETE)
  if (req.path.startsWith('/admin/') && ['POST', 'PATCH', 'DELETE'].includes(req.method)) {
    return next();
  }
  // Pular CSRF para agendamento público (API)
  if (req.path === '/agendamentos' && req.method === 'POST') {
    return next();
  }
  csrfProtection(req, res, next);
}

export function csrfToken(req, res, next) {
  res.locals.csrfToken = req.csrfToken ? req.csrfToken() : '';
  next();
}