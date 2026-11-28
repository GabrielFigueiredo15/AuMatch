const MATCH_SERVICE_URL = process.env.MATCH_SERVICE_URL || 'http://localhost:3002';

// Transforma os erros de validação do FastAPI (422) num texto legível
function descreverErros(detail) {
  if (!Array.isArray(detail)) return 'Perfil inválido';
  return detail.map((d) => `${d.loc.slice(1).join('.')}: ${d.msg}`).join('; ');
}

// Envia o perfil e os pets ao match-service e devolve o ranking
async function calcularMatch(perfil, pets) {
  let resposta;
  try {
    resposta = await fetch(`${MATCH_SERVICE_URL}/match`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ perfil, pets }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw { status: 503, mensagem: 'Serviço de match indisponível no momento' };
  }

  if (resposta.status === 422) {
    const corpo = await resposta.json();
    throw { status: 400, mensagem: descreverErros(corpo.detail) };
  }
  if (!resposta.ok) {
    throw { status: 502, mensagem: 'Erro no serviço de match' };
  }
  return resposta.json();
}

module.exports = { calcularMatch };