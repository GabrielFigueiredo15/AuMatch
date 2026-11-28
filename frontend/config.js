// Endereço da API (pets-service).
// No seu computador usa o servidor local; publicado, usa o pets-service da Vercel.
const rodandoLocal = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);

window.AUMATCH_CONFIG = {
  apiUrl: rodandoLocal ? 'http://localhost:3001' : 'https://aumatch-pets.vercel.app',
};
