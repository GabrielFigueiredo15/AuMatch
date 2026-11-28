# AuMatch

AuMatch: find the pet that fits your lifestyle. Pet adoption app with a compatibility-matching microservice. Built with Node.js + Express, Python + FastAPI, layered MVC architecture, microservices and PostgreSQL, and deployed on Vercel.

**Não escolha um pet. Encontre o seu par.** Informe como é a sua rotina e veja, em porcentagem, quanto cada pet disponível combina com você.

**[Acessar o AuMatch](https://aumatch-nine.vercel.app)**

> Este é um projeto acadêmico sem login: os dados cadastrados, inclusive os contatos, ficam visíveis para todos. Use apenas dados fictícios.

## Funcionalidades

- Ranking de compatibilidade com a porcentagem e os motivos
- Cadastro, edição, remoção e filtros de pets
- Adoção com registro no histórico

## Arquitetura

```mermaid
flowchart LR
    F["frontend<br/>HTML, CSS e JS"] -- REST --> P["pets-service<br/>Node.js + Express"]
    P -- REST --> M["match-service<br/>Python + FastAPI"]
    P --> B[("Supabase<br/>PostgreSQL")]
```

| Pasta | Função | Publicado em |
|---|---|---|
| [frontend](frontend) | Interface do usuário | [aumatch-nine.vercel.app](https://aumatch-nine.vercel.app) |
| [pets-service](pets-service) | Pets, adoções e acesso ao banco | [aumatch-pets.vercel.app](https://aumatch-pets.vercel.app/pets) |
| [match-service](match-service) | Cálculo da compatibilidade | [aumatch-match.vercel.app](https://aumatch-match.vercel.app/docs) |

Documentação: [arquitetura](docs/ARQUITETURA.md) e [requisitos](docs/REQUISITOS.md).

## Como rodar no Windows

Você precisa do Node.js 22 ou mais recente, do Python 3.13 e de um projeto no Supabase. Use um terminal para cada parte e comece sempre na pasta principal do repositório.

### 1. Banco de dados

No SQL Editor do Supabase, execute uma única vez o arquivo [docs/schema.sql](docs/schema.sql). Ele cria as tabelas e cadastra três pets de exemplo.

### 2. match-service (porta 3002)

```powershell
cd match-service
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 3002
```

### 3. pets-service (porta 3001)

```powershell
cd pets-service
Copy-Item .env.example .env
npm install
```

Abra o arquivo `.env`, preencha `SUPABASE_URL` e `SUPABASE_KEY` (a chave secreta do Supabase) e inicie o serviço:

```powershell
npm run dev
```

O `.env` não deve ser enviado ao GitHub.

### 4. frontend (porta 5500)

```powershell
cd frontend
python -m http.server 5500
```

Abra http://localhost:5500. Localmente, o frontend usa o pets-service da porta 3001.

## Testes manuais

Com a extensão REST Client do VS Code, use os exemplos de [pets-service/api.http](pets-service/api.http) e [match-service/api.http](match-service/api.http). Os exemplos do pets-service gravam dados no banco. Uma adoção registrada não pode ser desfeita pela API.
