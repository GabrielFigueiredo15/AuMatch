// Camada de acesso à API: é o ÚNICO arquivo do front que sabe fazer fetch.
// A tela (app.js) só chama estas funções, sem saber URLs nem detalhes de HTTP.

const API_URL = window.AUMATCH_CONFIG.apiUrl;

async function requisitar(caminho, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(API_URL + caminho, {
      ...opcoes,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    throw new Error('Não foi possível falar com o servidor. Confira se o pets-service está ligado.');
  }

  if (resposta.status === 204) return null;

  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new Error((corpo && corpo.erro) || `Erro ${resposta.status}`);
  }
  return corpo;
}

// Monta "?especie=gato&porte=pequeno" ignorando filtros vazios
function montarFiltros(filtros = {}) {
  const preenchidos = Object.entries(filtros).filter(([, valor]) => valor !== '' && valor !== undefined);
  return preenchidos.length ? '?' + new URLSearchParams(preenchidos) : '';
}

const api = {
  listarPets: (filtros) => requisitar('/pets' + montarFiltros(filtros)),
  cadastrarPet: (dados) => requisitar('/pets', { method: 'POST', body: JSON.stringify(dados) }),
  editarPet: (id, dados) => requisitar(`/pets/${id}`, { method: 'PUT', body: JSON.stringify(dados) }),
  removerPet: (id) => requisitar(`/pets/${id}`, { method: 'DELETE' }),
  adotarPet: (id, dados) => requisitar(`/pets/${id}/adotar`, { method: 'POST', body: JSON.stringify(dados) }),
  listarAdocoes: () => requisitar('/adocoes'),
  encontrarMatch: (perfil) => requisitar('/pets/match', { method: 'POST', body: JSON.stringify(perfil) }),
};
