import helmet from 'helmet';
import { config } from '../config/env.js';

export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'", // Necessário para scripts inline nos templates EJS
        config.GA4_MEASUREMENT_ID ? "https://www.googletagmanager.com" : null,
        config.GA4_MEASUREMENT_ID ? "https://www.google-analytics.com" : null,
      ].filter(Boolean),
      scriptSrcAttr: [
        "'sha256-xfbXm1VURvOiuvKR/t2keSOwi6WyaLK2FpX0mPKY2uI='"
      ],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: [
        "'self'",
        config.GA4_MEASUREMENT_ID ? "https://www.google-analytics.com" : null,
        config.GA4_MEASUREMENT_ID ? "https://region1.google-analytics.com" : null,
      ].filter(Boolean),
      frameAncestors: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  noSniff: true,
  xssFilter: true,
  frameguard: { action: 'deny' },
});