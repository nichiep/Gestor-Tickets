// Capa de base de datos usando SQLite nativo de Node (compatible con Termux/Android).
const { DatabaseSync } = require('node:sqlite');

function crearDb(archivo = 'tickets.db') {
  const db = new DatabaseSync(archivo);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS tickets (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo      TEXT NOT NULL,
      descripcion TEXT NOT NULL DEFAULT '',
      solicitante TEXT NOT NULL,
      prioridad   TEXT NOT NULL DEFAULT 'media',
      estado      TEXT NOT NULL DEFAULT 'abierto',
      creado      TEXT NOT NULL DEFAULT (datetime('now')),
      actualizado TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
  return db;
}

module.exports = { crearDb };
