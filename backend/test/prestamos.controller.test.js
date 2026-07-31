const test = require('node:test');
const assert = require('node:assert/strict');
const buildPrestamosController = require('../src/controllers/prestamos.controller');

function mockRes() {
  const res = { statusCode: 200, body: undefined };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (payload) => { res.body = payload; return res; };
  return res;
}

// Simula un pool que devuelve una respuesta distinta en cada llamada consecutiva a query(),
// en el mismo orden en que el controlador las hace (SELECT, INSERT/DELETE, UPDATE).
function mockPoolSequence(respuestas) {
  const cola = [...respuestas];
  return { query: async () => cola.shift() };
}

test('getAll responde con la lista de prestamos', async () => {
  const pool = mockPoolSequence([[[{ id: 1, equipo_codigo: 'EQ-002', solicitante: 'Luis Tenorio' }]]]);
  const res = mockRes();
  await buildPrestamosController(pool).getAll({}, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.length, 1);
});

test('create rechaza campos faltantes', async () => {
  const pool = { query: async () => { throw new Error('no deberia consultar la BD'); } };
  const res = mockRes();
  await buildPrestamosController(pool).create({ body: { solicitante: 'Luis' } }, res);
  assert.equal(res.statusCode, 400);
});

test('create responde 404 si el equipo no existe', async () => {
  const pool = mockPoolSequence([[[]]]);
  const res = mockRes();
  await buildPrestamosController(pool).create(
    { body: { equipoCodigo: 'EQ-999', solicitante: 'Luis Tenorio', fechaDevolucionEstimada: '2026-08-10' } },
    res
  );
  assert.equal(res.statusCode, 404);
});

test('create responde 409 si el equipo no esta disponible', async () => {
  const pool = mockPoolSequence([[[{ codigo: 'EQ-002', estado: 'Prestado' }]]]);
  const res = mockRes();
  await buildPrestamosController(pool).create(
    { body: { equipoCodigo: 'EQ-002', solicitante: 'Luis Tenorio', fechaDevolucionEstimada: '2026-08-10' } },
    res
  );
  assert.equal(res.statusCode, 409);
});

test('create registra un prestamo valido y libera el estado del equipo a Prestado', async () => {
  const pool = mockPoolSequence([
    [[{ codigo: 'EQ-001', estado: 'Disponible' }]],
    [{ insertId: 5 }],
    [{ affectedRows: 1 }],
    [[{ id: 5, equipo_codigo: 'EQ-001', equipo_nombre: 'PC', estado: 'Activo' }]],
  ]);
  const res = mockRes();
  await buildPrestamosController(pool).create(
    { body: { equipoCodigo: 'EQ-001', solicitante: 'Luis Tenorio', fechaDevolucionEstimada: '2026-08-10' } },
    res
  );
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.id, 5);
  assert.equal(res.body.equipo_nombre, 'PC');
  assert.equal(res.body.estado, 'Activo');
});

test('remove responde 404 si el prestamo no existe', async () => {
  const pool = mockPoolSequence([[[]]]);
  const res = mockRes();
  await buildPrestamosController(pool).remove({ params: { id: '99' } }, res);
  assert.equal(res.statusCode, 404);
});

test('remove elimina el prestamo y responde ok', async () => {
  const pool = mockPoolSequence([
    [[{ id: 1, equipo_codigo: 'EQ-002', estado: 'Activo' }]],
    [{ affectedRows: 1 }],
    [{ affectedRows: 1 }],
  ]);
  const res = mockRes();
  await buildPrestamosController(pool).remove({ params: { id: '1' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.eliminado, true);
});
