const Pet = require('../models/Pet');
const petRepo = require('../repositories/petRepository');
const adocaoRepo = require('../repositories/adocaoRepository');
const matchClient = require('../clients/matchClient');

// Lista os pets (com filtros opcionais)
async function listar(filtros) {
  return petRepo.findAll(filtros);
}

// Busca um pet. Se não existir → erro 404
async function buscar(id) {
  const pet = await petRepo.findById(id);
  if (!pet) throw { status: 404, mensagem: 'Pet não encontrado' };
  return pet;
}

// Cadastra um pet. Dados inválidos → erro 400 (RN01)
async function cadastrar(dados) {
  const erros = Pet.validar(dados);
  if (erros.length > 0) throw { status: 400, mensagem: erros.join('; ') };
  return petRepo.create({ ...dados, adotado: false });
}

// Edita um pet. Valida o resultado final (RN01)
async function editar(id, dados) {
  const atual = await buscar(id);
  const { adotado, ...campos } = dados;   // "adotado" não se muda por aqui
  const erros = Pet.validar({ ...atual, ...campos });
  if (erros.length > 0) throw { status: 400, mensagem: erros.join('; ') };
  return petRepo.update(id, campos);
}

// Remove um pet. Pet adotado não pode ser removido (RN04)
async function remover(id) {
  const pet = await buscar(id);
  if (pet.adotado) throw { status: 409, mensagem: 'Pet adotado não pode ser removido' };
  await petRepo.remove(id);
}

// Adota um pet (RN02 e RN03)
async function adotar(id, { nomeAdotante, contato } = {}) {
  const pet = await buscar(id);
  if (pet.adotado) throw { status: 409, mensagem: 'Pet já foi adotado' };
  if (!nomeAdotante || !contato) {
    throw { status: 400, mensagem: 'Informe o nome e o contato do adotante' };
  }
  const adocao = await adocaoRepo.create({ petId: id, nomeAdotante, contato });
  const petAtualizado = await petRepo.update(id, { adotado: true });
  return { pet: petAtualizado, adocao };
}

// Encontra o pet ideal: busca os disponíveis e pede o ranking ao match-service (RF09, RN05)
async function encontrarMatch(perfil = {}) {
  const disponiveis = await petRepo.findAll({ disponivel: true });
  if (disponiveis.length === 0) return [];

  const ranking = await matchClient.calcularMatch(perfil, disponiveis);

  // Junta cada nota com os dados completos do pet (foto, idade...) para o front
  const petsPorId = new Map(disponiveis.map((pet) => [pet.id, pet]));
  return ranking.map((item) => ({ ...item, pet: petsPorId.get(item.petId) }));
}

module.exports = { listar, buscar, cadastrar, editar, remover, adotar, encontrarMatch };