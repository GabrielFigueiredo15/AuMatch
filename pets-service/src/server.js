const app = require('./app');

// Localmente: liga o servidor na porta 3001.
// Na Vercel: quem recebe as requisições é a própria Vercel, usando o app exportado abaixo.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log(`pets-service rodando em http://localhost:${PORT}`);
  });
}

module.exports = app;
