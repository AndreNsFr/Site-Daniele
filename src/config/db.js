import pg from 'pg';
import initSqlJs from 'sql.js';
import { config } from './env.js';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

pg.types.setTypeParser(pg.types.builtins.DATE, valor => valor);

let db = null;
let isPostgres = false;
let sqlJs = null;

async function testPostgresConnection(connectionString) {
  const { Pool } = pg;
  const testPool = new Pool({
    connectionString,
    max: 1,
    connectionTimeoutMillis: 3000,
  });
  
  try {
    await testPool.query('SELECT 1');
    await testPool.end();
    return true;
  } catch (e) {
    await testPool.end().catch(() => {});
    return false;
  }
}

async function initSqlJsDatabase() {
  // Carrega sql.js (WASM) - usa arquivo local do node_modules
  const wasmPath = path.resolve(__dirname, '../../node_modules/sql.js/dist/sql-wasm.wasm');
  sqlJs = await initSqlJs({
    locateFile: () => wasmPath
  });
  
  // Caminho do arquivo de banco
  const sqlitePath = path.resolve(__dirname, '../../data/studio.sqlite');
  
  // Cria diretório se não existir
  const dataDir = path.dirname(sqlitePath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  // Carrega banco existente ou cria novo
  let dbInstance;
  if (fs.existsSync(sqlitePath)) {
    const fileBuffer = fs.readFileSync(sqlitePath);
    dbInstance = new sqlJs.Database(fileBuffer);
  } else {
    dbInstance = new sqlJs.Database();
  }
  
  // Função para salvar banco no disco
  function saveDatabase() {
    try {
      const data = dbInstance.export();
      fs.writeFileSync(sqlitePath, Buffer.from(data));
    } catch (e) {
      console.error('[DB] Erro ao salvar banco:', e.message);
    }
  }
  
  // Habilita foreign keys
  dbInstance.run('PRAGMA foreign_keys = ON;');
  dbInstance.run('PRAGMA journal_mode = WAL;');
  
  return {
    query: async (text, params) => {
      const start = Date.now();
      let stmt;
      try {
        // Converte placeholders $1, $2 para ?, ?
        const sqliteText = text.replace(/\$(\d+)/g, '?');
        stmt = dbInstance.prepare(sqliteText);
        let result;
        
        if (sqliteText.trim().toUpperCase().startsWith('SELECT')) {
          const rows = stmt.all(params || []);
          result = { rows, rowCount: rows.length };
        } else {
          stmt.run(params || []);
          result = { rows: [], rowCount: dbInstance.getRowsModified() };
        }
        
        const duration = Date.now() - start;
        if (config.NODE_ENV === 'development') {
          console.log('[DB] Query:', { text: text.substring(0, 100), duration, rows: result.rowCount });
        }
        
        // Salva após escrita
        if (!sqliteText.trim().toUpperCase().startsWith('SELECT')) {
          saveDatabase();
        }
        
        return result;
      } finally {
        if (stmt) stmt.free();
      }
    },
    getClient: () => {
      throw new Error('SQL.js não suporta transações via getClient - use transaction()');
    },
    transaction: async (callback) => {
      // sql.js não suporta transações nativas, simula com savepoints
      try {
        dbInstance.run('SAVEPOINT tx_start');
        const result = await callback({
          query: async (text, params) => {
            const sqliteText = text.replace(/\$(\d+)/g, '?');
            const stmt = dbInstance.prepare(sqliteText);
            try {
              if (sqliteText.trim().toUpperCase().startsWith('SELECT')) {
                return { rows: stmt.all(params || []), rowCount: stmt.all(params || []).length };
              } else {
                stmt.run(params || []);
                return { rows: [], rowCount: dbInstance.getRowsModified() };
              }
            } finally {
              stmt.free();
            }
          }
        });
        dbInstance.run('RELEASE SAVEPOINT tx_start');
        saveDatabase();
        return result;
      } catch (e) {
        try {
          dbInstance.run('ROLLBACK TO SAVEPOINT tx_start');
        } catch (_) {}
        throw e;
      }
    },
    close: () => {
      saveDatabase();
      dbInstance.close();
    },
    dialect: 'sqlite'
  };
}

async function initDatabase() {
  if (db) return db;
  
  // Tenta PostgreSQL primeiro se DATABASE_URL estiver configurado para postgres
  if (config.DATABASE_URL.startsWith('postgresql://')) {
    console.log('[DB] Testando conexão PostgreSQL...');
    const pgOk = await testPostgresConnection(config.DATABASE_URL);
    
    if (pgOk) {
      const { Pool } = pg;
      const pool = new Pool({
        connectionString: config.DATABASE_URL,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      });
      
      pool.on('error', (err) => {
        console.error('[DB] Erro inesperado no pool PostgreSQL:', err);
      });
      
      db = {
        query: async (text, params) => {
          const start = Date.now();
          const res = await pool.query(text, params);
          const duration = Date.now() - start;
          if (config.NODE_ENV === 'development') {
            console.log('[DB] Query:', { text: text.substring(0, 100), duration, rows: res.rowCount });
          }
          return res;
        },
        getClient: () => pool.connect(),
        transaction: async (callback) => {
          const client = await pool.connect();
          try {
            await client.query('BEGIN');
            const result = await callback(client);
            await client.query('COMMIT');
            return result;
          } catch (e) {
            await client.query('ROLLBACK');
            throw e;
          } finally {
            client.release();
          }
        },
        close: () => pool.end(),
        dialect: 'postgres'
      };
      
      isPostgres = true;
      console.log('[DB] Usando PostgreSQL');
      return db;
    }
    
    console.warn('[DB] PostgreSQL não disponível, usando SQLite (sql.js)');
  }
  
  // Fallback para SQLite (sql.js - pure JS)
  db = await initSqlJsDatabase();
  isPostgres = false;
  console.log('[DB] Usando SQLite (sql.js - pure JS)');
  return db;
}

let dbPromise = null;
export const database = (async () => {
  if (dbPromise) return dbPromise;
  dbPromise = initDatabase();
  return dbPromise;
})();

export async function query(text, params) {
  const dbInstance = await database;
  return dbInstance.query(text, params);
}

export async function getClient() {
  const dbInstance = await database;
  return dbInstance.getClient();
}

export async function transaction(callback) {
  const dbInstance = await database;
  return dbInstance.transaction(callback);
}

export async function closePool() {
  const dbInstance = await database;
  return dbInstance.close();
}

export function getDialect() {
  return isPostgres ? 'postgres' : 'sqlite';
}