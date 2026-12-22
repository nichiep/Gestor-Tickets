const { crearDb } = require('./db');
const { crearApp } = require('./app');

const PUERTO = process.env.PORT || 3000;
const db = crearDb(process.env.DB_FILE || 'tickets.db');
const app = crearApp(db);

const servidor = app.listen(PUERTO, () => {
  console.log(`Gestor de tickets escuchando en http://localhost:${PUERTO}`);
});

function apagar() {
  servidor.close(() => {
    if (typeof db.close === 'function') db.close();
    process.exit(0);
  });
}

process.on('SIGINT', apagar);
process.on('SIGTERM', apagar);
