require('dotenv').config();
const express = require('express');
const cors = require('cors');
const createPool = require('./src/db/pool');
const buildEquiposRouter = require('./src/routes/equipos.routes');
const buildPrestamosRouter = require('./src/routes/prestamos.routes');

const PORT = process.env.PORT || 3000;
const pool = createPool();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ status: 'ok', service: 'gestion-prestamos-api' }));
app.use('/api/equipos', buildEquiposRouter(pool));
app.use('/api/prestamos', buildPrestamosRouter(pool));

if (require.main === module) {
  app.listen(PORT, () => console.log(`API de Gestion de Prestamos escuchando en puerto ${PORT}`));
}

module.exports = app;
