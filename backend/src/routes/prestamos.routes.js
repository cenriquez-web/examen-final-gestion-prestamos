const { Router } = require('express');
const buildPrestamosController = require('../controllers/prestamos.controller');

function buildPrestamosRouter(pool) {
  const router = Router();
  const controller = buildPrestamosController(pool);

  router.get('/', controller.getAll);
  router.post('/', controller.create);
  router.delete('/:id', controller.remove);

  return router;
}

module.exports = buildPrestamosRouter;
