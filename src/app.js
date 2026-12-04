import express from 'express';
import './middleware/asyncErrors.js';
import path from 'path';
import { fileURLToPath } from 'url';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import csurf from 'csurf';
import expressLayouts from 'express-ejs-layouts';

import { config } from './config/env.js';
import { sessionMiddleware } from './config/session.js';
import { securityHeaders } from './middleware/securityHeaders.js';
import { globalLimiter, loginLimiter, agendamentoLimiter, apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { csrfMiddleware, csrfToken } from './middleware/csrf.js';
import { addLocals, requireNoAdmin } from './middleware/auth.js';

import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.resolve(__dirname, 'views'));
app.set('layout', 'layout');
app.set('trust proxy', 1);
app.use(expressLayouts);

app.use(securityHeaders);
app.use(compression());

app.use(cookieParser());
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(sessionMiddleware);
app.use(globalLimiter);
app.use(csrfMiddleware);
app.use(csrfToken);

// Garantir charset UTF-8 em todas as respostas HTML
app.use((req, res, next) => {
  const originalSetHeader = res.setHeader;
  res.setHeader = function(name, value) {
    if (name.toLowerCase() === 'content-type' && value.startsWith('text/html') && !value.includes('charset')) {
      value = 'text/html; charset=utf-8';
    }
    return originalSetHeader.call(this, name, value);
  };
  next();
});

app.use('/public', express.static(path.resolve(__dirname, '../public'), { maxAge: '1d', etag: true }));
app.use('/uploads', express.static(path.resolve(__dirname, '../public/uploads'), { maxAge: '1d', etag: true }));

app.use(addLocals);

app.use('/', publicRoutes);

app.use('/admin/login', loginLimiter, requireNoAdmin);
app.use('/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;