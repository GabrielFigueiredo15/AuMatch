const PORTES = ['pequeno', 'medio', 'grande'];
const ENERGIAS = ['baixa', 'media', 'alta'];

class Pet {
  constructor({ id, nome, especie, idade, porte, energia, bomComCriancas, fotoUrl, adotado = false }) {
    this.id = id;
    this.nome = nome;
    this.especie = especie;
    this.idade = Number(idade);
    this.porte = porte;
    this.energia = energia;
    this.bomComCriancas = Boolean(bomComCriancas);
    this.fotoUrl = fotoUrl || null;
    this.adotado = Boolean(adotado);
  }

  static validar(dados) {
    const erros = [];
    if (!dados.nome || !String(dados.nome).trim()) erros.push('nome é obrigatório');
    if (!dados.especie || !String(dados.especie).trim()) erros.push('especie é obrigatória');
    if (dados.idade === undefined || isNaN(Number(dados.idade)) || Number(dados.idade) < 0) {
      erros.push('idade deve ser um número maior ou igual a 0');
    }
    if (!PORTES.includes(dados.porte)) erros.push(`porte deve ser: ${PORTES.join(', ')}`);
    if (!ENERGIAS.includes(dados.energia)) erros.push(`energia deve ser: ${ENERGIAS.join(', ')}`);
    return erros;
  }
}

module.exports = Pet;
