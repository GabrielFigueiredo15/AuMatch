const express = require('express');
const cors = require('cors');
const petRoutes = require('./routes/petRoutes');
const adocaoRoutes = require('./routes/adocaoRoutes');

const app = express();

// 1. Middlewares: rodam ANTES de toda rota
app.use(cors());           // deixa o front (outro endereço) chamar a API
app.use(express.json());   // transforma o JSON recebido em req.body

// 2. Rotas
app.get('/health', (req, res) => res.json({ status: 'ok', servico: 'pets-service' }));
app.use('/pets', petRoutes);
app.use('/adocoes', adocaoRoutes);

// 3. Rota não encontrada → 404
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

// 4. Tratador CENTRAL de erros (recebe todos os "throw" do sistema)
app.use((erro, req, res, next) => {
  const status = erro.status || 500;
  if (status === 500) console.error(erro);
  const mensagem = status === 500 ? 'Erro interno do servidor' : erro.mensagem || erro.message;
  res.status(status).json({ erro: mensagem });
});

module.exports = app;