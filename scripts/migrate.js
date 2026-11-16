import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query, getDialect, database } from '../src/config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function migrate() {
  // Ensure database is initialized before getting dialect
  await database;
  const dialect = getDialect();
  console.log(`[migrate] Dialeto: ${dialect}`);
  
  const migrationsDir = path.resolve(__dirname, '../src/db/migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    console.error('[migrate] Diretório de migrações não encontrado:', migrationsDir);
    process.exit(1);
  }

  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    console.log('[migrate] Nenhuma migração encontrada');
    return;
  }

  // Cria tabela de controle de migrações se não existir
  const createTableSql = dialect === 'postgres' 
    ? `CREATE TABLE IF NOT EXISTS schema_migrations (filename VARCHAR(255) PRIMARY KEY, applied_at TIMESTAMP NOT NULL DEFAULT NOW())`
    : `CREATE TABLE IF NOT EXISTS schema_migrations (filename TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (datetime('now')))`;
  
  await query(createTableSql);

  const applied = await query('SELECT filename FROM schema_migrations');
  const appliedSet = new Set(applied.rows.map(r => r.filename));

  for (const file of files) {
    if (appliedSet.has(file)) {
      console.log(`[migrate] Pulando ${file} (já aplicada)`);
      continue;
    }

    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, 'utf-8');
    
    try {
      await query(sql);
      await query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
      console.log(`[migrate] Aplicada: ${file}`);
    } catch (e) {
      console.error(`[migrate] Erro ao aplicar ${file}:`, e.message);
      throw e;
    }
  }

  console.log('[migrate] Todas as migrações aplicadas com sucesso');
}

migrate()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));