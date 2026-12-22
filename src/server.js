const { crearDb } = require('./db');
const { crearApp } = require('./app');

const PUERTO = process.env.PORT || 3000;
const app = crearApp(crearDb(process.env.DB_FILE || 'tickets.db'));

app.listen(PUERTO, () => {
  console.log(`Gestor de tickets escuchando en http://localhost:${PUERTO}`);
});
