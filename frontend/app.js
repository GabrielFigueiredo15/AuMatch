// Lógica da tela: lê formulários, chama a camada api.js e desenha os resultados.

const estado = {
  todosPets: [],     // todos os pets, sem filtro (para números, foto de abertura e histórico)
  ultimoPerfil: null // último perfil enviado ao match, para refazer o ranking após mudanças
};

const $ = (seletor) => document.querySelector(seletor);

/* ---------- Textos ---------- */

const PORTE = { pequeno: 'porte pequeno', medio: 'porte médio', grande: 'porte grande' };
const ENERGIA = { baixa: 'energia baixa', media: 'energia média', alta: 'energia alta' };

function esc(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function maiuscula(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function descrever(pet) {
  const anos = pet.idade === 1 ? '1 ano' : `${pet.idade} anos`;
  const partes = [maiuscula(pet.especie), anos, PORTE[pet.porte], ENERGIA[pet.energia]];
  if (pet.bomComCriancas) partes.push('bom com crianças');
  return partes.join(', ');
}

function fotoHtml(pet) {
  const inicial = esc(pet.nome.charAt(0).toUpperCase());
  if (!pet.fotoUrl) return `<span class="sem-foto" aria-hidden="true">${inicial}</span>`;
  return `<img src="${esc(pet.fotoUrl)}" alt="Foto de ${esc(pet.nome)}" loading="lazy" data-inicial="${inicial}">`;
}

// Se a foto não carregar, mostra a inicial do nome no lugar
document.addEventListener('error', (evento) => {
  const img = evento.target;
  if (img.tagName === 'IMG' && img.dataset.inicial) {
    img.outerHTML = `<span class="sem-foto" aria-hidden="true">${img.dataset.inicial}</span>`;
  }
}, true);

function formatarData(iso) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/* ---------- Aviso (toast) ---------- */

let avisoTimer;
function avisar(mensagem, erro = false) {
  const aviso = $('#aviso');
  aviso.textContent = mensagem;
  aviso.classList.toggle('aviso-erro', erro);
  aviso.classList.add('aviso-visivel');
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => aviso.classList.remove('aviso-visivel'), 4000);
}

/* ---------- Carregar dados ---------- */

function filtrosAtuais() {
  return Object.fromEntries(new FormData($('#form-filtros')));
}

async function carregarTudo() {
  try {
    const [todos, adocoes] = await Promise.all([api.listarPets(), api.listarAdocoes()]);
    estado.todosPets = todos;
    desenharAbertura(todos, adocoes);
    desenharAdocoes(adocoes);
    await carregarPets();
  } catch (erro) {
    $('#resumo-pets').textContent = erro.message;
    $('#lista-adocoes').innerHTML = '';
    avisar(erro.message, true);
  }
}

async function carregarPets() {
  const lista = await api.listarPets(filtrosAtuais());
  desenharPets(lista);
}

/* ---------- Abertura ---------- */

function desenharAbertura(todos, adocoes) {
  const disponiveis = todos.filter((pet) => !pet.adotado);
  $('#num-disponiveis').textContent = disponiveis.length;
  $('#num-adocoes').textContent = adocoes.length;

  const destaque = disponiveis.find((pet) => pet.fotoUrl);
  const img = $('#abertura-img');
  const selo = $('#abertura-selo');
  if (!destaque) {
    img.hidden = true;
    selo.hidden = true;
    return;
  }
  img.src = destaque.fotoUrl;
  img.alt = `Foto de ${destaque.nome}`;
  img.hidden = false;
  selo.innerHTML = `<strong>${esc(destaque.nome)}</strong>${esc(descrever(destaque))}. Esperando por um lar.`;
  selo.hidden = false;
}

/* ---------- Pets do abrigo ---------- */

function desenharPets(lista) {
  const disponiveis = estado.todosPets.filter((pet) => !pet.adotado).length;
  const adotados = estado.todosPets.length - disponiveis;
  $('#resumo-pets').textContent =
    `${disponiveis} ${disponiveis === 1 ? 'pet disponível' : 'pets disponíveis'} e ` +
    `${adotados} ${adotados === 1 ? 'adotado' : 'adotados'}.`;

  const ul = $('#lista-pets');
  if (lista.length === 0) {
    ul.innerHTML = '<li class="vazio">Nenhum pet com esses filtros. Tente mudar a espécie, o porte ou a situação.</li>';
    return;
  }

  ul.innerHTML = lista.map((pet) => `
    <li class="pet ${pet.adotado ? 'pet-adotado' : ''}">
      <div class="pet-foto">
        ${fotoHtml(pet)}
        <span class="situacao ${pet.adotado ? 'situacao-adotado' : 'situacao-disponivel'}">
          ${pet.adotado ? 'Adotado' : 'Disponível'}
        </span>
      </div>
      <h3>${esc(pet.nome)}</h3>
      <p class="pet-descricao">${esc(descrever(pet))}</p>
      <div class="pet-acoes">
        ${pet.adotado ? '' : `<button class="botao botao-principal" type="button" data-acao="adotar" data-id="${pet.id}">Adotar</button>`}
        <button class="botao-texto" type="button" data-acao="editar" data-id="${pet.id}">Editar</button>
        ${pet.adotado ? '' : `<button class="botao-texto botao-texto-perigo" type="button" data-acao="remover" data-id="${pet.id}">Remover</button>`}
      </div>
    </li>
  `).join('');
}

/* ---------- Histórico de adoções ---------- */

function desenharAdocoes(adocoes) {
  const ol = $('#lista-adocoes');
  if (adocoes.length === 0) {
    ol.innerHTML = '<li class="vazio">Nenhuma adoção ainda. Quando alguém adotar um pet, ela aparece aqui.</li>';
    return;
  }
  const porId = new Map(estado.todosPets.map((pet) => [pet.id, pet]));
  ol.innerHTML = adocoes.map((adocao) => {
    const pet = porId.get(adocao.petId) || { nome: adocao.petNome || '?' };
    return `
      <li class="adocao">
        <div class="adocao-foto">${fotoHtml(pet)}</div>
        <div class="adocao-texto">
          <p><strong>${esc(adocao.petNome)}</strong> foi adotado por ${esc(adocao.nomeAdotante)}</p>
          <p class="adocao-contato">Contato: ${esc(adocao.contato)}</p>
        </div>
        <time datetime="${esc(adocao.data)}">${formatarData(adocao.data)}</time>
      </li>
    `;
  }).join('');
}

/* ---------- Encontrar o par (match) ---------- */

function lerPerfil() {
  const dados = new FormData($('#form-perfil'));
  return {
    moradia: dados.get('moradia'),
    horasLivres: Number(dados.get('horasLivres')),
    temCriancas: dados.get('temCriancas') === 'sim',
    especiePreferida: dados.get('especiePreferida'),
  };
}

async function buscarMatch(perfil) {
  const botao = $('#botao-match');
  botao.disabled = true;
  botao.textContent = 'Calculando…';
  try {
    const ranking = await api.encontrarMatch(perfil);
    estado.ultimoPerfil = perfil;
    desenharRanking(ranking);
  } catch (erro) {
    $('#resultado').innerHTML = `<p class="resultado-vazio">${esc(erro.message)}</p>`;
    avisar(erro.message, true);
  } finally {
    botao.disabled = false;
    botao.textContent = 'Ver compatibilidade';
  }
}

function desenharRanking(ranking) {
  const resultado = $('#resultado');
  if (ranking.length === 0) {
    resultado.innerHTML = '<p class="resultado-vazio">Nenhum pet disponível no momento. Cadastre um pet para começar.</p>';
    return;
  }

  const total = ranking.length === 1 ? '1 pet disponível' : `${ranking.length} pets disponíveis`;
  resultado.innerHTML = `
    <p class="resultado-titulo">Do mais compatível para o menos, entre ${total}.</p>
    <ol class="ranking">
      ${ranking.map((item, i) => `
        <li class="par ${i === 0 ? 'par-destaque' : ''}" style="--ordem: ${i}">
          <div class="par-foto">${fotoHtml(item.pet)}</div>
          <div class="par-info">
            <h3>${esc(item.pet.nome)}</h3>
            <p class="par-descricao">${esc(descrever(item.pet))}</p>
          </div>
          <p class="par-pct" aria-label="${item.score}% de compatibilidade">${item.score}<small>%</small></p>
          <ul class="motivos" aria-label="Motivos">${item.motivos.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
          <button class="botao ${i === 0 ? 'botao-principal' : 'botao-contorno'}" type="button"
            data-acao="adotar" data-id="${item.pet.id}">Adotar ${esc(item.pet.nome)}</button>
        </li>
      `).join('')}
    </ol>
  `;
}

/* ---------- Janela: cadastrar / editar pet ---------- */

let petEmEdicao = null;

function abrirJanelaPet(pet = null) {
  petEmEdicao = pet;
  const form = $('#form-pet');
  form.reset();
  $('#erro-pet').textContent = '';
  $('#titulo-dialog-pet').textContent = pet ? `Editar ${pet.nome}` : 'Cadastrar pet';

  if (pet) {
    form.nome.value = pet.nome;
    form.especie.value = pet.especie;
    form.idade.value = pet.idade;
    form.porte.value = pet.porte;
    form.energia.value = pet.energia;
    form.bomComCriancas.checked = pet.bomComCriancas;
    form.fotoUrl.value = pet.fotoUrl || '';
  }
  $('#dialog-pet').showModal();
  form.nome.focus();
}

async function salvarPet(evento) {
  evento.preventDefault();
  const form = evento.target;
  const dados = {
    nome: form.nome.value.trim(),
    especie: form.especie.value,
    idade: Number(form.idade.value),
    porte: form.porte.value,
    energia: form.energia.value,
    bomComCriancas: form.bomComCriancas.checked,
    fotoUrl: form.fotoUrl.value.trim() || null,
  };

  if (!dados.nome) {
    $('#erro-pet').textContent = 'Informe o nome do pet.';
    form.nome.focus();
    return;
  }

  const botao = $('#botao-salvar-pet');
  botao.disabled = true;
  try {
    if (petEmEdicao) {
      await api.editarPet(petEmEdicao.id, dados);
      avisar(`Alterações de ${dados.nome} salvas.`);
    } else {
      await api.cadastrarPet(dados);
      avisar(`${dados.nome} cadastrado.`);
    }
    $('#dialog-pet').close();
    await atualizarTudo();
  } catch (erro) {
    $('#erro-pet').textContent = erro.message;
  } finally {
    botao.disabled = false;
  }
}

/* ---------- Janela: adotar ---------- */

let petEmAdocao = null;

function abrirJanelaAdocao(pet) {
  petEmAdocao = pet;
  const form = $('#form-adotar');
  form.reset();
  $('#erro-adotar').textContent = '';
  $('#titulo-dialog-adotar').textContent = `Adotar ${pet.nome}`;
  $('#dialog-adotar').showModal();
  form.nomeAdotante.focus();
}

async function confirmarAdocao(evento) {
  evento.preventDefault();
  const form = evento.target;
  const dados = { nomeAdotante: form.nomeAdotante.value.trim(), contato: form.contato.value.trim() };

  if (!dados.nomeAdotante || !dados.contato) {
    $('#erro-adotar').textContent = 'Informe o nome e o contato de quem vai adotar.';
    return;
  }

  const botao = $('#botao-confirmar-adocao');
  botao.disabled = true;
  try {
    await api.adotarPet(petEmAdocao.id, dados);
    $('#dialog-adotar').close();
    avisar(`Adoção confirmada: ${petEmAdocao.nome} agora é de ${dados.nomeAdotante}.`);
    await atualizarTudo();
  } catch (erro) {
    $('#erro-adotar').textContent = erro.message;
  } finally {
    botao.disabled = false;
  }
}

/* ---------- Remover ---------- */

async function removerPet(pet) {
  if (!confirm(`Remover ${pet.nome} do abrigo? Essa ação não pode ser desfeita.`)) return;
  try {
    await api.removerPet(pet.id);
    avisar(`${pet.nome} removido.`);
    await atualizarTudo();
  } catch (erro) {
    avisar(erro.message, true);
  }
}

/* ---------- Atualizar a tela depois de uma mudança ---------- */

async function atualizarTudo() {
  await carregarTudo();
  if (estado.ultimoPerfil) await buscarMatch(estado.ultimoPerfil);
}

/* ---------- Eventos ---------- */

function petPorId(id) {
  return estado.todosPets.find((pet) => pet.id === Number(id));
}

document.addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-acao]');
  if (botao) {
    const pet = petPorId(botao.dataset.id);
    if (!pet) return;
    if (botao.dataset.acao === 'adotar') abrirJanelaAdocao(pet);
    if (botao.dataset.acao === 'editar') abrirJanelaPet(pet);
    if (botao.dataset.acao === 'remover') removerPet(pet);
  }
  if (evento.target.closest('[data-fechar]')) {
    evento.target.closest('dialog').close();
  }
});

$('#horas').addEventListener('input', (evento) => {
  $('#horas-valor').textContent = `${String(evento.target.value).replace('.', ',')} h`;
});

$('#form-perfil').addEventListener('submit', (evento) => {
  evento.preventDefault();
  buscarMatch(lerPerfil());
});

$('#form-filtros').addEventListener('change', () => {
  carregarPets().catch((erro) => avisar(erro.message, true));
});

$('#botao-novo-pet').addEventListener('click', () => abrirJanelaPet());
$('#form-pet').addEventListener('submit', salvarPet);
$('#form-adotar').addEventListener('submit', confirmarAdocao);

carregarTudo();
