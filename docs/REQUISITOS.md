# AuMatch: Especificação de Requisitos

Disciplina: Projeto e Arquitetura de Sistemas (Prof. Américo Sampaio). 3º Trabalho.

---

## Parte 1: Requisitos do Professor

| Item | Pontos | O que pede | Como o AuMatch atende |
|---|---|---|---|
| 2.1 Implementação | 6,0 | Organizar o sistema com MVC, Camadas e Microservices e mostrar isso no código | MVC: `models/`, `controllers/`, `frontend/` (View). Camadas: routes → controllers → services → repositories. Microservices: `pets-service` (Node.js) + `match-service` (Python). Detalhes em [ARQUITETURA.md](ARQUITETURA.md) |
| 2.2 Serviço | 3,0 | Serviço chamado pelo front, no padrão Front-Back separados, ou um web service (REST/SOAP/gRPC), de preferência em outra linguagem | API REST em Express consumida pelo front via `fetch`. O pets-service consome o match-service, feito em outra linguagem (Python) |
| 2.3 Deploy (opcional) | 1,0 | Front e back em máquinas/containers separados numa nuvem pública | 3 projetos separados na Vercel: [frontend](https://aumatch-nine.vercel.app), [pets-service](https://aumatch-pets.vercel.app/pets) e [match-service](https://aumatch-match.vercel.app/docs). Banco no Supabase |

Regras gerais:
- Equipe de 1 a 3 pessoas (individual).
- Entregar e apresentar 2 artefatos, correspondentes aos itens 2.1 (implementação) e 2.2 (serviço), e opcionalmente o item 2.3 (nuvem).
- Entrega no AVA (aba Avaliações). Apresentação em 01/12 (voluntária) ou 03/12.
- O professor pode fazer perguntas; a desenvoltura nas respostas conta na nota.
- Não entregar ou plágio confirmado: nota zero.

---

## Parte 2: Requisitos do Projeto

### Ator
**Usuário**: qualquer pessoa, sem login. Pode cadastrar, gerenciar, adotar e buscar pets.

### Requisitos Funcionais (RF)
| # | Requisito |
|---|---|
| RF01 | Cadastrar pet: nome, espécie, idade, porte, energia, se é bom com crianças e foto (URL, opcional) |
| RF02 | Listar pets |
| RF03 | Filtrar a listagem por espécie, porte e disponível/adotado |
| RF04 | Ver os detalhes de um pet |
| RF05 | Editar pet |
| RF06 | Remover pet |
| RF07 | Adotar pet, informando nome e contato do adotante |
| RF08 | Ver o histórico de adoções (pet, adotante, contato, data) |
| RF09 | Encontrar o pet ideal: o usuário informa o perfil (moradia, horas livres, se tem crianças, espécie preferida) e recebe os pets ordenados por % de compatibilidade, com os motivos |

### Regras de Negócio (RN)
| # | Regra |
|---|---|
| RN01 | Nome e espécie são obrigatórios; porte ∈ {pequeno, medio, grande}; energia ∈ {baixa, media, alta}; idade ≥ 0 → erro 400 |
| RN02 | Um pet já adotado não pode ser adotado de novo → erro 409 |
| RN03 | A adoção exige nome e contato do adotante → erro 400 |
| RN04 | Um pet adotado não pode ser removido, para preservar o histórico → erro 409 |
| RN05 | O match considera apenas pets disponíveis |
| RN06 | Pontuação do match: 4 critérios × 25 pontos = 100% (tabela abaixo) |

#### Critérios do match (RN06)
| Critério | 25 pts | Parcial | 0 pts |
|---|---|---|---|
| Moradia × porte | casa (qualquer porte) ou apartamento + pet pequeno | apartamento + médio = 15 | apartamento + grande |
| Horas livres × energia | energia ideal (< 2h → baixa; 2 a 4h → média; > 4h → alta) | nível vizinho = 10 | nível oposto |
| Crianças | não tem crianças, ou o pet é bom com crianças | — | tem crianças e o pet não é |
| Espécie preferida | "tanto faz" ou a mesma espécie | — | espécie diferente |

### Requisitos Não Funcionais (RNF)
| # | Requisito |
|---|---|
| RNF01 | pets-service em Node.js + Express e match-service em Python + FastAPI, ambos com API REST e JSON |
| RNF02 | Banco de dados PostgreSQL no Supabase |
| RNF03 | Frontend em HTML/CSS/JS puro, separado do backend |
| RNF04 | A chave do banco fica só no backend (variável de ambiente) |
| RNF05 | Front, pets-service e match-service com deploys separados na Vercel |

---

## Modelo de Dados (Supabase)

**pets**
| Coluna | Tipo | Observação |
|---|---|---|
| id | bigint | gerado automaticamente |
| nome | text | obrigatório |
| especie | text | obrigatório |
| idade | int | ≥ 0 |
| porte | text | pequeno / medio / grande |
| energia | text | baixa / media / alta |
| bom_com_criancas | boolean | padrão false |
| foto_url | text | opcional |
| adotado | boolean | padrão false |
| criado_em | timestamptz | padrão now() |

**adocoes**
| Coluna | Tipo | Observação |
|---|---|---|
| id | bigint | gerado automaticamente |
| pet_id | bigint | referência a pets.id, única (uma adoção por pet) |
| nome_adotante | text | obrigatório |
| contato | text | obrigatório |
| data | timestamptz | padrão now() |

---

## Endpoints

### pets-service
| Método | Rota | Requisito |
|---|---|---|
| GET | `/pets?especie=&porte=&disponivel=` | RF02, RF03 |
| GET | `/pets/:id` | RF04 |
| POST | `/pets` | RF01 |
| PUT | `/pets/:id` | RF05 |
| DELETE | `/pets/:id` | RF06 |
| POST | `/pets/:id/adotar` (body: `nomeAdotante`, `contato`) | RF07 |
| GET | `/adocoes` | RF08 |
| POST | `/pets/match` | RF09 |

### match-service
| Método | Rota | Descrição |
|---|---|---|
| POST | `/match` | recebe o perfil do adotante e a lista de pets; devolve `[{ petId, nome, score, motivos }]` |
| GET | `/health` | verifica se o serviço está no ar (o pets-service também tem essa rota) |
