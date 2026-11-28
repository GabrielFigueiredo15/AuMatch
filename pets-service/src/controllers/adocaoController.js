const adocaoService = require('../services/adocaoService');

// GET /adocoes
async function listar(req, res) {
  res.json(await adocaoService.listar());
}

module.exports = { listar };