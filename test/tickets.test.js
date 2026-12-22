const test = require('node:test');
const assert = require('node:assert');
const { crearDb } = require('../src/db');
const { crearApp } = require('../src/app');

async function iniciar() {
  const app = crearApp(crearDb(':memory:'));
  const servidor = app.listen(0);
  const base = `http://localhost:${servidor.address().port}`;
  return { base, cerrar: () => servidor.close() };
}

const json = (cuerpo) => ({
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(cuerpo),
});

test('crea un ticket y lo devuelve con estado abierto', async () => {
  const { base, cerrar } = await iniciar();
  const r = await fetch(`${base}/tickets`, { method: 'POST', ...json({ titulo: 'PC no enciende', solicitante: 'Ana' }) });
  assert.strictEqual(r.status, 201);
  const t = await r.json();
  assert.strictEqual(t.estado, 'abierto');
  assert.strictEqual(t.prioridad, 'media');
  cerrar();
});

test('rechaza un ticket sin título', async () => {
  const { base, cerrar } = await iniciar();
  const r = await fetch(`${base}/tickets`, { method: 'POST', ...json({ solicitante: 'Ana' }) });
  assert.strictEqual(r.status, 400);
  cerrar();
});

test('filtra por estado, actualiza un ticket y calcula estadísticas', async () => {
  const { base, cerrar } = await iniciar();
  await fetch(`${base}/tickets`, { method: 'POST', ...json({ titulo: 'Sin internet', solicitante: 'Luis', prioridad: 'alta' }) });
  await fetch(`${base}/tickets`, { method: 'POST', ...json({ titulo: 'Impresora', solicitante: 'Eva' }) });

  const p = await fetch(`${base}/tickets/1`, { method: 'PATCH', ...json({ estado: 'resuelto' }) });
  assert.strictEqual((await p.json()).estado, 'resuelto');

  const abiertos = await (await fetch(`${base}/tickets?estado=abierto`)).json();
  assert.strictEqual(abiertos.length, 1);
  assert.strictEqual(abiertos[0].titulo, 'Impresora');

  const stats = await (await fetch(`${base}/tickets/estadisticas`)).json();
  assert.deepStrictEqual(stats, { abierto: 1, en_curso: 0, resuelto: 1, cerrado: 0 });
  cerrar();
});

test('devuelve 404 si el ticket no existe y 400 con estado inválido', async () => {
  const { base, cerrar } = await iniciar();
  assert.strictEqual((await fetch(`${base}/tickets/99`)).status, 404);
  assert.strictEqual((await fetch(`${base}/tickets?estado=raro`)).status, 400);
  cerrar();
});
