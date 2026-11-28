const express = require('express');
const petController = require('../controllers/petController');

const router = express.Router();

router.post('/match', petController.encontrarMatch); // POST   /pets/match  (rota fixa antes das com :id)
router.get('/', petController.listar);             // GET    /pets
router.get('/:id', petController.buscar);           // GET    /pets/3
router.post('/', petController.cadastrar);          // POST   /pets
router.put('/:id', petController.editar);           // PUT    /pets/3
router.delete('/:id', petController.remover);       // DELETE /pets/3
router.post('/:id/adotar', petController.adotar);   // POST   /pets/3/adotar

module.exports = router;