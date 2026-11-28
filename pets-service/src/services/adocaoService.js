const adocaoRepo = require('../repositories/adocaoRepository');

// Histórico de adoções (RF08)
async function listar() {
  return adocaoRepo.findAll();
}

module.exports = { listar };