const express = require('express');
const adocaoController = require('../controllers/adocaoController');

const router = express.Router();

router.get('/', adocaoController.listar);   // GET /adocoes

module.exports = router;