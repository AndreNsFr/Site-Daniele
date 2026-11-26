import { config } from '../config/env.js';
import { requireAdmin as requireAdminSession, optionalAuth } from '../config/session.js';
import { getAllConfiguracoes } from '../services/settingsService.js';

export { requireAdminSession as requireAdmin, optionalAuth };

export function requireNoAdmin(req, res, next) {
  if (req.session && req.session.adminId) {
    return res.redirect('/admin');
  }
  next();
}

export async function addLocals(req, res, next) {
  res.locals.session = req.session;
  res.locals.path = req.path;

  const configuracoes = await getAllConfiguracoes();
  const doBanco = Object.fromEntries(configuracoes.map(c => [c.chave, c.valor]));
  res.locals.config = {
    ...doBanco,
    GA4_MEASUREMENT_ID: doBanco.ga4_measurement_id || config.GA4_MEASUREMENT_ID,
  };
  next();
}
