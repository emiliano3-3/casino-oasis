-- ============================================================
-- Casino OASIS — Schema SQL para Supabase
-- Ejecutar en el SQL Editor de Supabase
-- ============================================================

-- 1. Jugadores del casino
create table if not exists casino_players (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  phone      text not null unique,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. Sesiones persistentes (estado completo del casino)
create table if not exists casino_sessions (
  id              uuid primary key default gen_random_uuid(),
  player_id       uuid references casino_players(id) on delete cascade,
  cash            numeric(14,2) default 10,
  debit           numeric(14,2) default 0,
  tickets         integer default 0,
  chips           integer default 0,
  total_patrimony numeric(14,2) default 10,
  casino_state    jsonb default '{}'::jsonb,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- Trigger para updated_at automático en casino_sessions
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger casino_sessions_updated_at
  before update on casino_sessions
  for each row execute function update_updated_at();

create trigger casino_players_updated_at
  before update on casino_players
  for each row execute function update_updated_at();

-- 3. Resultados por juego (para analytics y anti-trampa)
create table if not exists game_results (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid references casino_sessions(id) on delete cascade,
  game_type   text check (game_type in ('slots', 'roulette', 'poker', 'blackjack')),
  bet         numeric(14,2) not null,
  outcome     text check (outcome in ('win', 'lose', 'push')),
  payout      numeric(14,2) not null,
  created_at  timestamptz default now()
);

-- 4. Leaderboard (top 100 por patrimonio total)
create table if not exists leaderboard (
  id              uuid primary key default gen_random_uuid(),
  player_id       uuid references casino_players(id) on delete cascade,
  player_name     text not null,
  player_phone    text not null,
  total_patrimony numeric(14,2) not null,
  created_at      timestamptz default now()
);

-- Índice para ordenar el leaderboard rápido
create index if not exists leaderboard_patrimony_idx
  on leaderboard (total_patrimony desc);

-- Vista: top 100 con ranking
create or replace view leaderboard_top100 as
select
  row_number() over (order by total_patrimony desc) as rank,
  player_name,
  player_phone,
  total_patrimony,
  created_at
from leaderboard
order by total_patrimony desc
limit 100;

-- ── RLS (Row Level Security) ──────────────────────────────────────────────────
-- Habilitar para todas las tablas (ajustar policies según necesidad)

alter table casino_players  enable row level security;
alter table casino_sessions  enable row level security;
alter table game_results     enable row level security;
alter table leaderboard      enable row level security;

-- Policy pública para leer leaderboard (todos pueden ver el top 100)
create policy "leaderboard_public_read"
  on leaderboard for select using (true);

-- Policy: usuarios pueden insertar/actualizar su propio registro
-- (usar anon key en cliente — ajustar si tenés auth de Supabase)
create policy "casino_players_insert"
  on casino_players for insert with check (true);

create policy "casino_players_select"
  on casino_players for select using (true);

create policy "casino_sessions_all"
  on casino_sessions for all using (true);

create policy "game_results_insert"
  on game_results for insert with check (true);

create policy "leaderboard_insert"
  on leaderboard for insert with check (true);

create policy "leaderboard_update"
  on leaderboard for update using (true);
