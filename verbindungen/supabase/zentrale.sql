-- Speicher für die gemeinsame Spotify-Anmeldung. Einmal im SQL Editor von Supabase ausführen.
-- Ohne Regeln (Policies) kommt nur die Server-Funktion heran, kein angemeldetes Konto und kein Besucher.
create table if not exists public.zentrale_zugang (
  name text primary key,
  wert jsonb not null,
  stand timestamptz not null default now()
);
alter table public.zentrale_zugang enable row level security;
revoke all on public.zentrale_zugang from anon, authenticated;
grant select, insert, update, delete on public.zentrale_zugang to service_role;
notify pgrst, 'reload schema';
