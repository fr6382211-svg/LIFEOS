-- Tabel tunggal terstruktur untuk sinkronisasi Fathur Life OS
create table if not exists public.fathur_life_os (
  id text primary key default 'fathur_main',
  subjects jsonb not null default '[]'::jsonb,
  grades jsonb not null default '{}'::jsonb,
  goals jsonb not null default '[]'::jsonb,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.fathur_life_os enable row level security;

drop policy if exists "Allow anon read/write fathur_life_os" on public.fathur_life_os;

create policy "Allow anon read/write fathur_life_os"
  on public.fathur_life_os
  for all
  to anon, authenticated
  using (true)
  with check (true);
