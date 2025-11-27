// Configuración y conexión a SQLite mediante better-sqlite3
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
require('dotenv').config();

let dbInstance = null;

const DEFAULT_DB_NAME = 'asistente_academico.db';

function resolveDatabasePath() {
  if (process.env.SQLITE_PATH) {
    return process.env.SQLITE_PATH;
  }

  const dataDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  return path.join(dataDir, DEFAULT_DB_NAME);
}

function getDb() {
  if (!dbInstance) {
    throw new Error('La base de datos aún no ha sido inicializada');
  }
  return dbInstance;
}

async function query(sql, params = []) {
  const db = getDb();
  const trimmed = sql.trim().toLowerCase();
  const stmt = db.prepare(sql);

  if (trimmed.startsWith('select')) {
    const rows = stmt.all(params);
    return [rows];
  }

  const info = stmt.run(params);
  return [{ insertId: info.lastInsertRowid, affectedRows: info.changes }];
}

async function initializeDatabase() {
  try {
    const dbPath = resolveDatabasePath();
    dbInstance = new Database(dbPath);
    dbInstance.pragma('journal_mode = WAL');
    dbInstance.pragma('foreign_keys = ON');

    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        is_guest INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);

    // Asegurar columna is_guest en migraciones previas
    try {
      dbInstance.prepare("ALTER TABLE users ADD COLUMN is_guest INTEGER DEFAULT 0").run();
    } catch (error) {
      if (!/duplicate column name/i.test(error.message)) {
        throw error;
      }
    }

    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        due_date TEXT NOT NULL,
        completed INTEGER DEFAULT 0,
        attachments TEXT DEFAULT '[]',
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS classes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        subject TEXT NOT NULL,
        date TEXT NOT NULL,
        notes TEXT DEFAULT '',
        materials TEXT DEFAULT '[]',
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS summaries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('general', 'task', 'class', 'custom')),
        content TEXT NOT NULL,
        query TEXT DEFAULT '',
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    console.log(`✅ Base de datos SQLite inicializada en ${dbPath}`);
  } catch (error) {
    console.error('❌ Error al inicializar la base de datos SQLite:', error.message);
    throw error;
  }
}

async function testConnection() {
  try {
    await query('SELECT 1');
    return true;
  } catch (error) {
    return false;
  }
}

module.exports = {
  query,
  initializeDatabase,
  testConnection,
  getDb,
};
