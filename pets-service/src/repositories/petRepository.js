const supabase = require('../db/supabase');
const Pet = require('../models/Pet');

// Tradutor: linha do banco → objeto Pet
function paraPet(linha) {
  return new Pet({
    id: linha.id,
    nome: linha.nome,
    especie: linha.especie,
    idade: linha.idade,
    porte: linha.porte,
    energia: linha.energia,
    bomComCriancas: linha.bom_com_criancas,
    fotoUrl: linha.foto_url,
    adotado: linha.adotado,
  });
}

// Tradutor: objeto Pet → linha do banco (só com os campos informados)
function paraBanco(dados) {
  const linha = {
    nome: dados.nome,
    especie: dados.especie,
    idade: dados.idade === undefined ? undefined : Number(dados.idade),
    porte: dados.porte,
    energia: dados.energia,
    bom_com_criancas: dados.bomComCriancas === undefined ? undefined : Boolean(dados.bomComCriancas),
    foto_url: dados.fotoUrl === undefined ? undefined : dados.fotoUrl || null,
    adotado: dados.adotado,
  };
  Object.keys(linha).forEach((campo) => {
    if (linha[campo] === undefined) delete linha[campo];
  });
  return linha;
}

// 1. Me traz todos os pets (com filtros opcionais)
async function findAll({ especie, porte, disponivel } = {}) {
  let consulta = supabase.from('pets').select('*').order('id');
  if (especie) consulta = consulta.eq('especie', especie);
  if (porte) consulta = consulta.eq('porte', porte);
  if (disponivel !== undefined) consulta = consulta.eq('adotado', !disponivel);

  const { data, error } = await consulta;
  if (error) throw error;
  return data.map(paraPet);
}

// 2. Me traz o pet número X
async function findById(id) {
  const { data, error } = await supabase.from('pets').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? paraPet(data) : null;
}

// 3. Guarda este pet novo
async function create(dados) {
  const { data, error } = await supabase.from('pets').insert(paraBanco(dados)).select().single();
  if (error) throw error;
  return paraPet(data);
}

// 4. Muda os dados do pet X
async function update(id, dados) {
  const { data, error } = await supabase.from('pets').update(paraBanco(dados)).eq('id', id).select().single();
  if (error) throw error;
  return paraPet(data);
}

// 5. Apaga o pet X
async function remove(id) {
  const { error } = await supabase.from('pets').delete().eq('id', id);
  if (error) throw error;
}

module.exports = { findAll, findById, create, update, remove };