import rateLimit from 'express-rate-limit';
import { config } from '../config/env.js';

const isTest = config.NODE_ENV === 'test';

export const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isTest ? 1000 : 100,
  message: { erro: 'RATE_LIMIT', mensagem: 'Muitas requisições. Tente novamente em um minuto.' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 100 : 5,
  message: { erro: 'RATE_LIMIT_LOGIN', mensagem: 'Muitas tentativas de login. Tente novamente em 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const agendamentoLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isTest ? 100 : 10,
  message: { erro: 'RATE_LIMIT_AGENDAMENTO', mensagem: 'Muitos agendamentos. Aguarde um momento.' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isTest ? 1000 : 60,
  message: { erro: 'RATE_LIMIT_API', mensagem: 'Limite de API excedido.' },
  standardHeaders: true,
  legacyHeaders: false,
});