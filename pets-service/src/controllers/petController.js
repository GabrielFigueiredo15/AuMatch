const petService = require('../services/petService');

// Lê o número do pet na URL (ex.: /pets/3 → 3)
function lerId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw { status: 400, mensagem: 'id inválido' };
  return id;
}

// GET /pets?especie=gato&porte=pequeno&disponivel=true
async function listar(req, res) {
  const { especie, porte, disponivel } = req.query;
  const filtros = {
    especie,
    porte,
    disponivel: disponivel === undefined ? undefined : disponivel === 'true',
  };
  res.json(await petService.listar(filtros));
}

// GET /pets/:id
async function buscar(req, res) {
  res.json(await petService.buscar(lerId(req)));
}

// POST /pets
async function cadastrar(req, res) {
  res.status(201).json(await petService.cadastrar(req.body));
}

// PUT /pets/:id
async function editar(req, res) {
  res.json(await petService.editar(lerId(req), req.body));
}

// DELETE /pets/:id
async function remover(req, res) {
  await petService.remover(lerId(req));
  res.status(204).end();
}

// POST /pets/:id/adotar
async function adotar(req, res) {
  res.status(201).json(await petService.adotar(lerId(req), req.body));
}

// POST /pets/match  (body = perfil do adotante)
async function encontrarMatch(req, res) {
  res.json(await petService.encontrarMatch(req.body));
}

module.exports = { listar, buscar, cadastrar, editar, remover, adotar, encontrarMatch };