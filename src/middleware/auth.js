import { config } from '../config/env.js';
import { requireAdmin as requireAdminSession, optionalAuth } from '../config/session.js';

export { requireAdminSession as requireAdmin, optionalAuth };

export function requireNoAdmin(req, res, next) {
  if (req.session && req.session.adminId) {
    return res.redirect('/admin');
  }
  next();
}

export function addLocals(req, res, next) {
  res.locals.session = req.session;
  res.locals.path = req.path;
  res.locals.config = config;
  next();
}