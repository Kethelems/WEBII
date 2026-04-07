import Database from 'better-sqlite3';

const db = new Database('banco.db', { verbose: console.log, timeout: 10000 });

db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL,
    perfil TEXT NOT NULL CHECK(perfil IN ('admin', 'comprador', 'vendedor')),
    ativo INTEGER NOT NULL DEFAULT 0,
    codigo_verificacao TEXT,
    codigo_expira_em INTEGER,
    criado_em INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER,
    usuario_email TEXT,
    metodo TEXT NOT NULL,
    rota TEXT NOT NULL,
    resumo TEXT NOT NULL,
    criado_em INTEGER NOT NULL DEFAULT (unixepoch())
  );
`);

export default db;
