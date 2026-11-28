const supabase = require('../db/supabase');

// Tradutor: linha do banco → objeto que o sistema usa
function paraAdocao(linha) {
  return {
    id: linha.id,
    petId: linha.pet_id,
    petNome: linha.pets ? linha.pets.nome : null,
    nomeAdotante: linha.nome_adotante,
    contato: linha.contato,
    data: linha.data,
  };
}

// 1. Registra uma adoção
async function create({ petId, nomeAdotante, contato }) {
  const { data, error } = await supabase
    .from('adocoes')
    .insert({ pet_id: petId, nome_adotante: nomeAdotante, contato })
    .select('*, pets(nome)')
    .single();
  if (error) throw error;
  return paraAdocao(data);
}

// 2. Lista todas as adoções (as mais recentes primeiro), já com o nome do pet
async function findAll() {
  const { data, error } = await supabase
    .from('adocoes')
    .select('*, pets(nome)')
    .order('data', { ascending: false });
  if (error) throw error;
  return data.map(paraAdocao);
}

module.exports = { create, findAll };