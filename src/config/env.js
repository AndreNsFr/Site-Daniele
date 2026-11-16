import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  APP_URL: z.string().url().default('http://localhost:3000'),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET deve ter pelo menos 32 caracteres'),
  DATABASE_URL: z.string().startsWith('postgresql://', 'DATABASE_URL deve ser postgresql://'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_REMETENTE: z.string().email().optional(),
  ADMIN_USER: z.string().min(1).default('daniele'),
  ADMIN_PASS: z.string().min(8, 'ADMIN_PASS deve ter pelo menos 8 caracteres').default('mudar123'),
  GA4_MEASUREMENT_ID: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('[CONFIG] Variáveis de ambiente inválidas:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const config = parsed.data;

export function isProduction() {
  return config.NODE_ENV === 'production';
}

export function isDevelopment() {
  return config.NODE_ENV === 'development';
}