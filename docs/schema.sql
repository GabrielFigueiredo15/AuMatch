-- AuMatch: estrutura do banco (Supabase / PostgreSQL)
-- Rodar no Supabase: SQL Editor > New query > colar tudo > Run

create table if not exists pets (
  id bigint generated always as identity primary key,
  nome text not null,
  especie text not null,
  idade int not null default 0 check (idade >= 0),
  porte text not null check (porte in ('pequeno','medio','grande')),
  energia text not null check (energia in ('baixa','media','alta')),
  bom_com_criancas boolean not null default false,
  foto_url text,
  adotado boolean not null default false,
  criado_em timestamptz not null default now()
);

create table if not exists adocoes (
  id bigint generated always as identity primary key,
  pet_id bigint not null unique references pets(id) on delete restrict,
  nome_adotante text not null,
  contato text not null,
  data timestamptz not null default now()
);

alter table pets enable row level security;
alter table adocoes enable row level security;

insert into pets (nome, especie, idade, porte, energia, bom_com_criancas, foto_url) values
  ('Paçoca', 'cachorro', 2, 'medio',   'alta',  true,  'https://placedog.net/400/300?id=1'),
  ('Mingau', 'gato',     4, 'pequeno', 'baixa', true,  'https://placecats.com/400/300'),
  ('Trovão', 'cachorro', 5, 'grande',  'media', false, 'https://placedog.net/400/300?id=2');
