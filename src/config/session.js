import session from 'express-session';
import pgSession from 'connect-pg-simple';
import pg from 'pg';
import { config } from './env.js';

const { Pool } = pg;

const sessionPool = new Pool({
  connectionString: config.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

const PgSession = pgSession(session);

const store = new PgSession({
  pool: sessionPool,
  tableName: 'session',
  createTableIfMissing: true,
});

const sessionMiddleware = session({
  store,
  secret: config.SESSION_SECRET,
  name: 'connect.sid',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: config.APP_URL.startsWith('https://'),
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 dias
  },
});

export { sessionMiddleware, store };

export function requireAdmin(req, res, next) {
  if (req.session && req.session.adminId) {
    return next();
  }
  if (req.path.startsWith('/api/') || req.accepts('json') && !req.accepts('html')) {
    return res.status(401).json({ erro: 'NAO_AUTENTICADO', mensagem: 'Sessão expirada ou inválida' });
  }
  return res.redirect('/admin/login');
}

export function optionalAuth(req, res, next) {
  next();
}