const path = require('path');
// Rutas de la API. Recibe la base de datos por parámetro para poder testear con una DB en memoria.
const express = require('express');

const ESTADOS = ['abierto', 'en_curso', 'resuelto', 'cerrado'];
const PRIORIDADES = ['baja', 'media', 'alta'];

function crearApp(db) {
  const app = express();
  app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

  // Listar tickets, con filtros opcionales: /tickets?estado=abierto&prioridad=alta
  app.get('/tickets', (req, res) => {
    const { estado, prioridad } = req.query;
    if (estado && !ESTADOS.includes(estado)) {
      return res.status(400).json({ error: `estado inválido. Valores: ${ESTADOS.join(', ')}` });
    }
    if (prioridad && !PRIORIDADES.includes(prioridad)) {
      return res.status(400).json({ error: `prioridad inválida. Valores: ${PRIORIDADES.join(', ')}` });
    }
    let sql = 'SELECT * FROM tickets WHERE 1=1';
    const params = [];
    if (estado) { sql += ' AND estado = ?'; params.push(estado); }
    if (prioridad) { sql += ' AND prioridad = ?'; params.push(prioridad); }
    sql += ' ORDER BY id DESC';
    res.json(db.prepare(sql).all(...params));
  });

  // Estadísticas: cantidad de tickets por estado (va antes de /tickets/:id)
  app.get('/tickets/estadisticas', (req, res) => {
    const filas = db.prepare('SELECT estado, COUNT(*) AS cantidad FROM tickets GROUP BY estado').all();
    const resultado = Object.fromEntries(ESTADOS.map((e) => [e, 0]));
    for (const f of filas) resultado[f.estado] = f.cantidad;
    res.json(resultado);
  });

  // Ver un ticket
  app.get('/tickets/:id', (req, res) => {
    const ticket = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' });
    res.json(ticket);
  });

  // Crear un ticket
  app.post('/tickets', (req, res) => {
    const { titulo, descripcion = '', solicitante, prioridad = 'media' } = req.body;
    if (!titulo || !solicitante) {
      return res.status(400).json({ error: 'titulo y solicitante son obligatorios' });
    }
    if (!PRIORIDADES.includes(prioridad)) {
      return res.status(400).json({ error: `prioridad inválida. Valores: ${PRIORIDADES.join(', ')}` });
    }
    const info = db
      .prepare('INSERT INTO tickets (titulo, descripcion, solicitante, prioridad) VALUES (?, ?, ?, ?)')
      .run(titulo, descripcion, solicitante, prioridad);
    const creado = db.prepare('SELECT * FROM tickets WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(creado);
  });

  // Actualizar estado, prioridad o descripción
  app.patch('/tickets/:id', (req, res) => {
    const existente = db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id);
    if (!existente) return res.status(404).json({ error: 'Ticket no encontrado' });

    const { estado, prioridad, descripcion } = req.body;
    if (estado && !ESTADOS.includes(estado)) {
      return res.status(400).json({ error: `estado inválido. Valores: ${ESTADOS.join(', ')}` });
    }
    if (prioridad && !PRIORIDADES.includes(prioridad)) {
      return res.status(400).json({ error: `prioridad inválida. Valores: ${PRIORIDADES.join(', ')}` });
    }
    db.prepare(
      `UPDATE tickets
         SET estado = ?, prioridad = ?, descripcion = ?, actualizado = datetime('now')
       WHERE id = ?`
    ).run(
      estado ?? existente.estado,
      prioridad ?? existente.prioridad,
      descripcion ?? existente.descripcion,
      req.params.id
    );
    res.json(db.prepare('SELECT * FROM tickets WHERE id = ?').get(req.params.id));
  });

  // Borrar un ticket
  app.delete('/tickets/:id', (req, res) => {
    const info = db.prepare('DELETE FROM tickets WHERE id = ?').run(req.params.id);
    if (info.changes === 0) return res.status(404).json({ error: 'Ticket no encontrado' });
    res.status(204).end();
  });

  return app;
}

module.exports = { crearApp, ESTADOS, PRIORIDADES };
