import app from './app.js';
import { config } from './config/env.js';
import { closePool } from './config/db.js';
import './jobs/emailWorker.js';
import './jobs/cleanup.js';

const PORT = config.PORT;

const server = app.listen(PORT, () => {
  console.log(`[server] Servidor rodando na porta ${PORT} (${config.NODE_ENV})`);
  console.log(`[server] Acesse: http://localhost:${PORT}`);
  console.log(`[server] Admin: http://localhost:${PORT}/admin/login`);
});

async function shutdown() {
  console.log('[server] Encerrando...');
  server.close(() => {
    console.log('[server] HTTP server fechado');
  });
  await closePool();
  console.log('[server] Pool de conexões fechado');
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

export { server };