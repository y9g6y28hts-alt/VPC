-- Consultas comerciales de MESSUTI (sitio corporativo y MESSUTI ONE).
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 200),
  phone text check (phone is null or char_length(phone) <= 40),
  interest text not null check (interest in ('messuti-one', 'inversion', 'general')),
  message text not null check (char_length(message) between 10 and 4000),
  locale text not null check (locale in ('es', 'en', 'pt')),
  context text check (context is null or char_length(context) <= 120),
  path text check (path is null or char_length(path) <= 300),
  ip_hash text not null,
  status text not null default 'nueva' check (status in ('nueva', 'en-curso', 'respondida', 'descartada'))
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_ip_hash_idx on public.leads (ip_hash, created_at desc);

-- RLS activo y sin políticas públicas: solo la clave de servicio (servidor) puede insertar y leer.
alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;

-- Límite global por huella de IP: máximo 10 consultas por hora (complementa el límite en memoria).
create or replace function public.leads_rate_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.leads where ip_hash = new.ip_hash and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists leads_rate_guard on public.leads;
create trigger leads_rate_guard before insert on public.leads
  for each row execute function public.leads_rate_guard();
