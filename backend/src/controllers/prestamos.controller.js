// Recibe el pool de conexiones por inyeccion para poder probar el controlador
// con un pool simulado, sin necesitar una base de datos real en los tests.
function buildPrestamosController(pool) {
  async function getAll(req, res) {
    try {
      const [rows] = await pool.query(
        `SELECT p.*, e.nombre AS equipo_nombre, e.laboratorio AS equipo_laboratorio
         FROM prestamos p
         JOIN equipos e ON e.codigo = p.equipo_codigo
         ORDER BY p.fecha_prestamo DESC`
      );
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: 'Error al consultar los prestamos' });
    }
  }

  async function create(req, res) {
    const { equipoCodigo, solicitante, fechaDevolucionEstimada, observaciones } = req.body;
    if (!equipoCodigo || !solicitante || !fechaDevolucionEstimada) {
      return res.status(400).json({ error: 'Faltan campos obligatorios: equipoCodigo, solicitante, fechaDevolucionEstimada' });
    }
    try {
      const [equipos] = await pool.query('SELECT * FROM equipos WHERE codigo = ?', [equipoCodigo]);
      if (equipos.length === 0) {
        return res.status(404).json({ error: `No existe un equipo con codigo ${equipoCodigo}` });
      }
      if (equipos[0].estado !== 'Disponible') {
        return res.status(409).json({ error: `El equipo ${equipoCodigo} no esta disponible (estado actual: ${equipos[0].estado})` });
      }

      const [result] = await pool.query(
        'INSERT INTO prestamos (equipo_codigo, solicitante, fecha_devolucion_estimada, observaciones) VALUES (?, ?, ?, ?)',
        [equipoCodigo, solicitante, fechaDevolucionEstimada, observaciones || null]
      );
      await pool.query('UPDATE equipos SET estado = ? WHERE codigo = ?', ['Prestado', equipoCodigo]);

      // Se devuelve el mismo formato (con el equipo unido) que expone getAll, para que
      // el frontend pueda usar la respuesta del POST directamente como resumen inmediato.
      const [creado] = await pool.query(
        `SELECT p.*, e.nombre AS equipo_nombre, e.laboratorio AS equipo_laboratorio
         FROM prestamos p
         JOIN equipos e ON e.codigo = p.equipo_codigo
         WHERE p.id = ?`,
        [result.insertId]
      );
      res.status(201).json(creado[0]);
    } catch (err) {
      res.status(500).json({ error: 'Error al registrar el prestamo' });
    }
  }

  async function remove(req, res) {
    try {
      const [prestamos] = await pool.query('SELECT * FROM prestamos WHERE id = ?', [req.params.id]);
      if (prestamos.length === 0) {
        return res.status(404).json({ error: `No existe un prestamo con id ${req.params.id}` });
      }
      const prestamo = prestamos[0];

      await pool.query('DELETE FROM prestamos WHERE id = ?', [req.params.id]);
      if (prestamo.estado === 'Activo') {
        await pool.query('UPDATE equipos SET estado = ? WHERE codigo = ?', ['Disponible', prestamo.equipo_codigo]);
      }

      res.json({ id: Number(req.params.id), eliminado: true });
    } catch (err) {
      res.status(500).json({ error: 'Error al eliminar el prestamo' });
    }
  }

  return { getAll, create, remove };
}

module.exports = buildPrestamosController;
