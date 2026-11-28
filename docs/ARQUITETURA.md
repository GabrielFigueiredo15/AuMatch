# AuMatch: Documento de Arquitetura

Disciplina: Projeto e Arquitetura de Sistemas (Prof. Américo Sampaio). 3º Trabalho.

O AuMatch é um sistema de adoção de pets que calcula, em porcentagem, a compatibilidade entre a rotina de uma pessoa e cada pet disponível. Os requisitos estão em [REQUISITOS.md](REQUISITOS.md).

| Parte | Endereço | Tecnologia |
|---|---|---|
| Frontend | https://aumatch-nine.vercel.app | HTML, CSS e JavaScript |
| pets-service | https://aumatch-pets.vercel.app/pets | Node.js + Express |
| match-service | https://aumatch-match.vercel.app/docs | Python + FastAPI |
| Banco de dados | Supabase (acessado só pelo pets-service) | PostgreSQL |

---

## 1. Como este documento atende ao trabalho

| Item | O que pede | Onde está |
|---|---|---|
| 2.1 Implementação | MVC, Camadas e Microservices refletidos no código | Seções 3, 4 e 5 |
| 2.2 Serviço | Serviço chamado pelo front, com front e back separados, de preferência em outra linguagem | Seções 2, 5 e 6 |
| 2.3 Nuvem | Front e back implantados separadamente | Seção 8 |

---

## 2. Visão geral

```mermaid
flowchart LR
    U([Usuário]) --> F["frontend<br/>HTML, CSS e JS"]
    F -- "REST / JSON" --> P["pets-service<br/>Node.js + Express"]
    P -- "REST / JSON" --> M["match-service<br/>Python + FastAPI"]
    P --> B[("Supabase<br/>PostgreSQL")]
```

- O **frontend** só conversa com o pets-service. Ele não acessa o banco nem o match-service.
- O **pets-service** cuida dos pets e das adoções. É o único que acessa o banco.
- O **match-service** só calcula a compatibilidade. Não tem banco: recebe tudo o que precisa na requisição.

---

## 3. MVC

| Papel | Onde está | Responsabilidade |
|---|---|---|
| **Model** | [Pet.js](../pets-service/src/models/Pet.js#L4), com apoio dos services e repositories | Dados, validação, regras de negócio e persistência |
| **View** | [frontend/](../frontend) | Mostrar os dados e receber as ações do usuário |
| **Controller** | [petController.js](../pets-service/src/controllers/petController.js) e [adocaoController.js](../pets-service/src/controllers/adocaoController.js) | Ler a requisição, chamar o service e montar a resposta |

Como o front é separado do back, a View não é gerada pelo servidor. O Controller devolve JSON, e o [app.js](../frontend/app.js) do frontend transforma esse JSON em tela.

---

## 4. Camadas

### 4.1 pets-service

```mermaid
flowchart TD
    R["routes<br/>liga cada URL a um controller"] --> C["controllers<br/>trata HTTP"]
    C --> S["services<br/>regras de negócio"]
    S --> RP["repositories<br/>acesso aos dados"]
    S --> CL["clients<br/>chamada ao match-service"]
    RP --> DB["db<br/>conexão com o Supabase"]
```

| Camada | Arquivos | O que ela não faz |
|---|---|---|
| Rotas | [petRoutes.js](../pets-service/src/routes/petRoutes.js), [adocaoRoutes.js](../pets-service/src/routes/adocaoRoutes.js) | Não tem lógica |
| Controllers | [petController.js](../pets-service/src/controllers/petController.js), [adocaoController.js](../pets-service/src/controllers/adocaoController.js) | Não decide regra de negócio nem acessa o banco |
| Services | [petService.js](../pets-service/src/services/petService.js), [adocaoService.js](../pets-service/src/services/adocaoService.js) | Não usa `req` nem `res` |
| Repositories | [petRepository.js](../pets-service/src/repositories/petRepository.js), [adocaoRepository.js](../pets-service/src/repositories/adocaoRepository.js) | Não decide regra de negócio |
| Clients | [matchClient.js](../pets-service/src/clients/matchClient.js) | Não calcula compatibilidade |
| Conexão | [supabase.js](../pets-service/src/db/supabase.js) | Não faz consultas |

O `Pet.js` é usado pelo service, para validar, e pelo repository, para montar os objetos vindos do banco.

### 4.2 match-service

| Camada | Arquivo |
|---|---|
| API (rotas) | [main.py](../match-service/main.py#L19) |
| Formato e validação dos dados | [schemas.py](../match-service/schemas.py) |
| Serviço (soma e ordenação) | [match_service.py](../match-service/match_service.py#L16) |
| Critérios de pontuação | [criterios.py](../match-service/criterios.py#L57) |

Ele não tem repository porque não guarda dados.

### 4.3 frontend

| Parte | Arquivo |
|---|---|
| Interface e eventos | [app.js](../frontend/app.js) |
| Comunicação com a API (o único arquivo que usa `fetch`) | [api.js](../frontend/api.js#L6) |
| Endereço da API | [config.js](../frontend/config.js) |

### 4.4 Exemplo: adotar um pet

`POST /pets/3/adotar` passa por estas etapas:

1. **Rota:** [petRoutes.js](../pets-service/src/routes/petRoutes.js#L12) encaminha o pedido para `petController.adotar`.
2. **Controller:** [petController.js](../pets-service/src/controllers/petController.js#L43) lê o id e o corpo da requisição.
3. **Service:** [petService.js](../pets-service/src/services/petService.js#L42) confere se o pet existe, se está disponível e se o nome e o contato foram informados.
4. **Repositories:** [adocaoRepository.js](../pets-service/src/repositories/adocaoRepository.js#L16) registra a adoção, e [petRepository.js](../pets-service/src/repositories/petRepository.js#L64) marca o pet como adotado.
5. **Resposta:** o controller devolve **201**. Se alguma regra falhar, o [tratador central de erros](../pets-service/src/app.js#L23) devolve 400, 404 ou 409.

---

## 5. Microservices

| Característica | No AuMatch |
|---|---|
| Foco em uma capacidade de negócio | pets-service: pets e adoções. match-service: compatibilidade |
| Processo próprio | Localmente, portas 3001 e 3002. Na nuvem, projetos diferentes |
| Comunicação leve | HTTP/REST com JSON |
| Deploy independente | Um projeto da Vercel para cada serviço |
| Independência de linguagem | Node.js e Python |
| Dados isolados | Só o pets-service acessa o banco. O match-service não guarda dados |
| Contexto delimitado (*bounded context*) | O match-service conhece apenas os campos definidos em [schemas.py](../match-service/schemas.py) e ignora os demais |
| Verificação de saúde | `GET /health` nos dois serviços |

Os dois serviços ficam em pastas separadas do mesmo repositório (monorepo). Cada um tem suas próprias dependências e seu próprio projeto de deploy. O uso de um único repositório simplifica a entrega.

### 5.1 Comunicação entre os serviços

```mermaid
sequenceDiagram
    participant F as frontend
    participant P as pets-service
    participant B as Supabase
    participant M as match-service
    F->>P: POST /pets/match (perfil)
    P->>B: busca os pets disponíveis
    B-->>P: lista de pets
    P->>M: POST /match (perfil e pets)
    M-->>P: ranking com notas e motivos
    P-->>F: ranking com os dados completos dos pets
```

O fluxo está em [petService.js](../pets-service/src/services/petService.js#L54), e a chamada HTTP, em [matchClient.js](../pets-service/src/clients/matchClient.js#L10).

### 5.2 Falhas na comunicação

| Situação | Resposta do pets-service |
|---|---|
| match-service fora do ar ou sem resposta em 5 segundos | 503 |
| Perfil recusado pelo match-service (422) | 400, com os campos inválidos |
| Outro erro do match-service | 502 |

Se o match-service parar, só a compatibilidade fica indisponível. Em um teste local com ele desligado, `POST /pets/match` respondeu 503, enquanto `GET /pets` e `GET /adocoes` continuaram respondendo 200.

---

## 6. Endpoints

### pets-service

| Método | Rota | Função | Sucesso |
|---|---|---|---|
| GET | `/health` | Verifica o serviço | 200 |
| GET | `/pets?especie=&porte=&disponivel=` | Lista os pets, com filtros opcionais | 200 |
| GET | `/pets/:id` | Busca um pet | 200 |
| POST | `/pets` | Cadastra um pet | 201 |
| PUT | `/pets/:id` | Edita um pet | 200 |
| DELETE | `/pets/:id` | Remove um pet disponível | 204 |
| POST | `/pets/:id/adotar` | Registra uma adoção | 201 |
| GET | `/adocoes` | Lista as adoções | 200 |
| POST | `/pets/match` | Calcula a compatibilidade | 200 |

Exemplos de requisição: [api.http](../pets-service/api.http).

### match-service

| Método | Rota | Função | Sucesso |
|---|---|---|---|
| GET | `/health` | Verifica o serviço | 200 |
| POST | `/match` | Calcula e ordena a compatibilidade | 200 |
| GET | `/docs` | Documentação interativa | 200 |

Exemplos de requisição: [api.http](../match-service/api.http).

---

## 7. Outros padrões usados

| Padrão | Onde | Para que serve |
|---|---|---|
| **Repository** | [petRepository.js](../pets-service/src/repositories/petRepository.js) | Isolar o acesso ao banco e traduzir os nomes das colunas, como `bom_com_criancas` para `bomComCriancas` |
| **Service Layer** | [petService.js](../pets-service/src/services/petService.js) | Concentrar as regras de negócio |
| **Strategy** | [criterios.py](../match-service/criterios.py#L57) | Cada critério é uma função com a mesma entrada e a mesma saída. Para criar outro, basta adicioná-lo à lista `CRITERIOS` e rever os pesos, para o total continuar em 100 |
| **Gateway** | [matchClient.js](../pets-service/src/clients/matchClient.js) | Esconder do service os detalhes da chamada HTTP |
| **Chain of Responsibility** | [app.js](../pets-service/src/app.js#L9) | A requisição passa em sequência pelos middlewares do Express |
| **Instância compartilhada (Singleton)** | [supabase.js](../pets-service/src/db/supabase.js) | O cache de módulos do Node permite que os repositories usem o mesmo cliente do banco |

---

## 8. Implantação

```mermaid
flowchart LR
    G["GitHub<br/>branch main"] --> A["Projeto aumatch<br/>pasta frontend"]
    G --> B["Projeto aumatch-pets<br/>pasta pets-service"]
    G --> C["Projeto aumatch-match<br/>pasta match-service"]
```

| Projeto na Vercel | Pasta | Como roda |
|---|---|---|
| `aumatch` | `frontend` | Arquivos estáticos entregues por CDN |
| `aumatch-pets` | `pets-service` | Função com Node.js |
| `aumatch-match` | `match-service` | Função com Python |

- O front e os backends têm projetos, endereços e ambientes de execução separados.
- A Vercel gerencia a infraestrutura, então não há máquinas nem imagens Docker administradas pelo projeto.
- Um envio para a branch `main` inicia a publicação automática.
- Os endereços dos serviços e a chave do banco ficam em variáveis de ambiente. O [.env.example](../pets-service/.env.example) mostra quais são, sem os valores secretos.

---

## 9. Segurança e limitações

**Medidas adotadas**
- A chave secreta do banco fica só no pets-service e não vai para o GitHub.
- O RLS (*Row Level Security*) está ativado nas duas tabelas, sem regras de acesso público. Por isso, as chaves públicas do Supabase não leem nem alteram os dados.
- O pets-service valida os dados, e o banco reforça as regras com `check`, `unique` e chave estrangeira ([schema.sql](schema.sql)).
- O frontend trata os textos antes de exibi-los ([função `esc`](../frontend/app.js#L15)), para evitar a execução de código enviado pelo usuário (XSS).
- Erros internos não mostram detalhes ao usuário.

**Limitações conhecidas**
- **Não há login.** Qualquer visitante pode alterar os dados e ver o contato dos adotantes. Por isso, a demonstração deve usar apenas dados fictícios. Uma versão real precisaria de autenticação e deveria esconder o contato.
- **A adoção faz duas gravações sem uma transação.** Se a segunda falhar, a adoção fica registrada, mas o pet continua como disponível. A restrição `unique` ainda impede uma segunda adoção, mas a nova tentativa recebe o erro 500 em vez do 409. Uma função transacional no PostgreSQL manteria as duas gravações juntas.
- **O match-service é público e não tem autenticação.** Ele não guarda dados, mas uma versão real deveria aceitar apenas chamadas do pets-service.
- **O primeiro acesso pode ser mais lento**, porque as funções podem precisar ser iniciadas depois de um período sem uso.
