-- =====================================================================
--  Gastos del Hogar · Esquema de base de datos para Supabase
--  Pegá TODO este archivo en Supabase > SQL Editor > New query > Run
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Tablas ----------------------------------------------------

-- Un "hogar" agrupa a las personas que comparten las finanzas.
create table if not exists public.hogares (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null default 'Mi hogar',
  codigo      text not null unique default upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  created_at  timestamptz not null default now()
);

-- Cada usuario pertenece a un solo hogar.
create table if not exists public.miembros (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  hogar_id    uuid not null references public.hogares (id) on delete cascade,
  nombre      text not null,
  created_at  timestamptz not null default now()
);

-- Servicios / gastos fijos que vencen todos los meses.
create table if not exists public.servicios (
  id               uuid primary key default gen_random_uuid(),
  hogar_id         uuid not null references public.hogares (id) on delete cascade,
  nombre           text not null,
  categoria        text not null default 'servicios',
  monto_estimado   numeric(14,2) not null default 0 check (monto_estimado >= 0),
  dia_vencimiento  int not null check (dia_vencimiento between 1 and 31),
  activo           boolean not null default true,
  created_at       timestamptz not null default now()
);

-- Ingresos y gastos.
create table if not exists public.movimientos (
  id                 uuid primary key default gen_random_uuid(),
  hogar_id           uuid not null references public.hogares (id) on delete cascade,
  tipo               text not null check (tipo in ('ingreso', 'gasto')),
  monto              numeric(14,2) not null check (monto > 0),
  categoria          text not null,
  nota               text,
  fecha              date not null default current_date,
  servicio_id        uuid references public.servicios (id) on delete set null,
  creado_por         uuid references auth.users (id) on delete set null,
  creado_por_nombre  text,
  created_at         timestamptz not null default now()
);

create index if not exists movimientos_hogar_fecha on public.movimientos (hogar_id, fecha);
create index if not exists servicios_hogar on public.servicios (hogar_id);

-- ---------- Funciones auxiliares ---------------------------------------

-- Devuelve el hogar del usuario que hace la consulta.
create or replace function public.mi_hogar()
returns uuid
language sql stable security definer set search_path = public
as $$
  select hogar_id from public.miembros where user_id = auth.uid()
$$;

-- Completa automáticamente quién cargó cada movimiento.
create or replace function public.set_autor()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  new.creado_por := auth.uid();
  select nombre into new.creado_por_nombre from public.miembros where user_id = auth.uid();
  return new;
end;
$$;

drop trigger if exists movimientos_autor on public.movimientos;
create trigger movimientos_autor
  before insert on public.movimientos
  for each row execute function public.set_autor();

-- Crear un hogar nuevo (lo usa la primera persona).
create or replace function public.crear_hogar(p_nombre_hogar text, p_nombre text)
returns public.hogares
language plpgsql security definer set search_path = public
as $$
declare h public.hogares;
begin
  if auth.uid() is null then raise exception 'No autenticado'; end if;
  if exists (select 1 from public.miembros where user_id = auth.uid()) then
    raise exception 'Ya pertenecés a un hogar';
  end if;
  insert into public.hogares (nombre)
    values (coalesce(nullif(trim(p_nombre_hogar), ''), 'Mi hogar'))
    returning * into h;
  insert into public.miembros (user_id, hogar_id, nombre)
    values (auth.uid(), h.id, coalesce(nullif(trim(p_nombre), ''), 'Yo'));
  return h;
end;
$$;

-- Unirse a un hogar existente con el código de invitación.
create or replace function public.unirse_hogar(p_codigo text, p_nombre text)
returns public.hogares
language plpgsql security definer set search_path = public
as $$
declare h public.hogares;
begin
  if auth.uid() is null then raise exception 'No autenticado'; end if;
  if exists (select 1 from public.miembros where user_id = auth.uid()) then
    raise exception 'Ya pertenecés a un hogar';
  end if;
  select * into h from public.hogares where codigo = upper(trim(p_codigo));
  if h.id is null then raise exception 'Código inválido'; end if;
  insert into public.miembros (user_id, hogar_id, nombre)
    values (auth.uid(), h.id, coalesce(nullif(trim(p_nombre), ''), 'Yo'));
  return h;
end;
$$;

revoke all on function public.crear_hogar(text, text)  from public, anon;
revoke all on function public.unirse_hogar(text, text) from public, anon;
grant execute on function public.crear_hogar(text, text)  to authenticated;
grant execute on function public.unirse_hogar(text, text) to authenticated;

-- ---------- Seguridad: cada hogar solo ve lo suyo ----------------------

alter table public.hogares     enable row level security;
alter table public.miembros    enable row level security;
alter table public.servicios   enable row level security;
alter table public.movimientos enable row level security;

drop policy if exists "ver mi hogar" on public.hogares;
create policy "ver mi hogar" on public.hogares
  for select to authenticated using (id = public.mi_hogar());

drop policy if exists "renombrar mi hogar" on public.hogares;
create policy "renombrar mi hogar" on public.hogares
  for update to authenticated using (id = public.mi_hogar()) with check (id = public.mi_hogar());

drop policy if exists "ver miembros de mi hogar" on public.miembros;
create policy "ver miembros de mi hogar" on public.miembros
  for select to authenticated using (hogar_id = public.mi_hogar());

drop policy if exists "servicios de mi hogar" on public.servicios;
create policy "servicios de mi hogar" on public.servicios
  for all to authenticated
  using (hogar_id = public.mi_hogar()) with check (hogar_id = public.mi_hogar());

drop policy if exists "movimientos de mi hogar" on public.movimientos;
create policy "movimientos de mi hogar" on public.movimientos
  for all to authenticated
  using (hogar_id = public.mi_hogar()) with check (hogar_id = public.mi_hogar());

-- ---------- Permisos de la API (solo usuarios con sesión iniciada) ------

grant usage on schema public to authenticated;
grant select                    on public.hogares     to authenticated;
grant update (nombre)           on public.hogares     to authenticated;
grant select                    on public.miembros    to authenticated;
grant select, insert, update, delete on public.servicios   to authenticated;
grant select, insert, update, delete on public.movimientos to authenticated;
revoke all on public.hogares, public.miembros, public.servicios, public.movimientos from anon;

-- ---------- Tiempo real (los cambios de uno aparecen en el celular del otro)

do $$
begin
  begin alter publication supabase_realtime add table public.movimientos; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.servicios;   exception when duplicate_object then null; end;
end $$;
