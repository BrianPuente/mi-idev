-- =====================================================================
-- Mi idev — schema completo e idempotente
-- Pegar en Supabase → SQL Editor → Run (se puede correr varias veces)
-- =====================================================================

-- ---------- Extensiones ----------
create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_trgm  with schema extensions;

-- ---------- Tablas ----------
create table if not exists public.perfiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nombre     text not null check (char_length(nombre) between 1 and 60),
  created_at timestamptz not null default now()
);
create unique index if not exists perfiles_nombre_unico on public.perfiles (lower(nombre));

create table if not exists public.ideas (
  id          uuid primary key default gen_random_uuid(),
  autor_id    uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  titulo      text not null check (char_length(titulo) between 3 and 120 and titulo !~ '[\r\n]'),
  descripcion text not null check (char_length(descripcion) between 10 and 5000),
  github_url  text check (github_url is null or github_url ~ '^https?://(www\.)?github\.com/.+'),
  es_publica  boolean not null default false,
  created_at  timestamptz not null default now(),
  hash        text not null
);
create index if not exists ideas_autor_idx        on public.ideas (autor_id);
create index if not exists ideas_publica_fecha_idx on public.ideas (es_publica, created_at desc);
create index if not exists ideas_titulo_trgm      on public.ideas using gin (titulo extensions.gin_trgm_ops);
create index if not exists ideas_descripcion_trgm on public.ideas using gin (descripcion extensions.gin_trgm_ops);

create table if not exists public.colaboradores (
  idea_id    uuid not null references public.ideas (id) on delete cascade,
  user_id    uuid not null references public.perfiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (idea_id, user_id)
);
create index if not exists colaboradores_user_idx on public.colaboradores (user_id);

create table if not exists public.aportes (
  id         uuid primary key default gen_random_uuid(),
  idea_id    uuid not null references public.ideas (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  contenido  text not null check (char_length(btrim(contenido)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists aportes_idea_fecha_idx on public.aportes (idea_id, created_at);

create table if not exists public.votos (
  idea_id    uuid not null references public.ideas (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.perfiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint votos_idea_user_unique primary key (idea_id, user_id)
);

-- Tabla aparte: quien ve una idea pública NO puede leer su código de invitación
create table if not exists public.invitaciones (
  idea_id    uuid primary key references public.ideas (id) on delete cascade,
  codigo     text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.categorias (
  slug   text primary key check (slug ~ '^[a-z0-9-]+$'),
  nombre text not null unique,
  orden  int  not null default 0
);

create table if not exists public.idea_categorias (
  idea_id   uuid not null references public.ideas (id) on delete cascade,
  categoria text not null references public.categorias (slug) on update cascade on delete cascade,
  primary key (idea_id, categoria)
);

-- ---------- Seed de categorías ----------
insert into public.categorias (slug, nombre, orden) values
  ('web', 'Web', 1),
  ('movil', 'Móvil', 2),
  ('ia', 'IA', 3),
  ('juegos', 'Juegos', 4),
  ('fintech', 'Fintech', 5),
  ('salud', 'Salud', 6),
  ('educacion', 'Educación', 7),
  ('herramientas-dev', 'Herramientas dev', 8),
  ('otro', 'Otro', 9)
on conflict (slug) do update set nombre = excluded.nombre, orden = excluded.orden;

-- ---------- Funciones de permisos (SECURITY DEFINER → evitan recursión RLS 42P17) ----------
create or replace function public.es_autor(p_idea_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.ideas where id = p_idea_id and autor_id = auth.uid());
$$;

create or replace function public.es_colaborador(p_idea_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.colaboradores where idea_id = p_idea_id and user_id = auth.uid());
$$;

create or replace function public.puede_ver_idea(p_idea_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.ideas i
    where i.id = p_idea_id
      and (i.es_publica
           or i.autor_id = auth.uid()
           or exists (select 1 from public.colaboradores c where c.idea_id = i.id and c.user_id = auth.uid()))
  );
$$;

-- ---------- Nombres de perfil ----------
create or replace function public.normalizar_nombre(p_nombre text)
returns text language sql immutable as $$
  select regexp_replace(btrim(coalesce(p_nombre, '')), '\s+', ' ', 'g');
$$;

create or replace function public.nombre_disponible(p_nombre text)
returns boolean language sql stable set search_path = public as $$
  select char_length(public.normalizar_nombre(p_nombre)) > 0
     and not exists (
       select 1 from public.perfiles
       where lower(nombre) = lower(public.normalizar_nombre(p_nombre))
         and id is distinct from auth.uid()
     );
$$;

create or replace function public.crear_perfil_de(p_id uuid, p_meta jsonb, p_email text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_base text;
  v_candidato text;
  n int := 1;
begin
  v_base := coalesce(
    nullif(public.normalizar_nombre(p_meta ->> 'nombre'), ''),
    nullif(public.normalizar_nombre(p_meta ->> 'full_name'), ''),
    nullif(public.normalizar_nombre(split_part(coalesce(p_email, ''), '@', 1)), ''),
    'Usuario'
  );
  v_base := left(v_base, 55);
  v_candidato := v_base;
  loop
    begin
      insert into public.perfiles (id, nombre) values (p_id, v_candidato)
      on conflict (id) do nothing;
      return;
    exception when unique_violation then
      n := n + 1;
      if n <= 50 then
        v_candidato := v_base || n;
      else
        v_candidato := v_base || substr(md5(random()::text), 1, 4);
      end if;
    end;
  end loop;
end;
$$;

create or replace function public.crear_perfil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.crear_perfil_de(new.id, new.raw_user_meta_data, new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.crear_perfil();

create or replace function public.perfiles_normalizar()
returns trigger language plpgsql set search_path = public as $$
begin
  new.nombre := public.normalizar_nombre(new.nombre);
  return new;
end;
$$;

drop trigger if exists perfiles_normalizar on public.perfiles;
create trigger perfiles_normalizar
  before insert or update of nombre on public.perfiles
  for each row execute function public.perfiles_normalizar();

-- Perfiles para usuarios que existieran antes de correr este script
do $$
declare u record;
begin
  for u in
    select au.id, au.raw_user_meta_data, au.email
    from auth.users au
    where not exists (select 1 from public.perfiles p where p.id = au.id)
  loop
    perform public.crear_perfil_de(u.id, u.raw_user_meta_data, u.email);
  end loop;
end $$;

-- ---------- Sello del certificado (hash calculado en el servidor) ----------
create or replace function public.ideas_sellar()
returns trigger language plpgsql set search_path = public, extensions as $$
begin
  new.titulo      := regexp_replace(new.titulo, '^\s+|\s+$', '', 'g');
  new.descripcion := regexp_replace(new.descripcion, '^\s+|\s+$', '', 'g');
  new.created_at  := date_trunc('milliseconds', now());
  new.hash := encode(
    extensions.digest(
      convert_to(
        new.titulo || E'\n' || new.descripcion || E'\n' ||
        to_char(new.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
        'UTF8'
      ),
      'sha256'
    ),
    'hex'
  );
  return new;
end;
$$;

drop trigger if exists ideas_sellar on public.ideas;
create trigger ideas_sellar
  before insert on public.ideas
  for each row execute function public.ideas_sellar();

create or replace function public.ideas_proteger_certificado()
returns trigger language plpgsql as $$
begin
  if current_user in ('anon', 'authenticated') and (
       new.id          is distinct from old.id
    or new.autor_id    is distinct from old.autor_id
    or new.titulo      is distinct from old.titulo
    or new.descripcion is distinct from old.descripcion
    or new.created_at  is distinct from old.created_at
    or new.hash        is distinct from old.hash
  ) then
    raise exception 'El certificado de la idea no se puede modificar' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists ideas_proteger_certificado on public.ideas;
create trigger ideas_proteger_certificado
  before update on public.ideas
  for each row execute function public.ideas_proteger_certificado();

-- ---------- Límite de 3 categorías por idea ----------
create or replace function public.idea_categorias_limite()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform 1 from public.ideas where id = new.idea_id for update;
  if (select count(*) from public.idea_categorias where idea_id = new.idea_id) >= 3 then
    raise exception 'Una idea puede tener como máximo 3 categorías' using errcode = '23514';
  end if;
  return new;
end;
$$;

drop trigger if exists idea_categorias_limite on public.idea_categorias;
create trigger idea_categorias_limite
  before insert on public.idea_categorias
  for each row execute function public.idea_categorias_limite();

-- ---------- RPC ----------
create or replace function public.generar_invitacion(p_idea_id uuid)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  v_codigo text;
begin
  if auth.uid() is null or not public.es_autor(p_idea_id) then
    raise exception 'Solo el autor puede generar invitaciones' using errcode = '42501';
  end if;
  v_codigo := translate(encode(extensions.gen_random_bytes(9), 'base64'), '+/', '-_');
  insert into public.invitaciones (idea_id, codigo) values (p_idea_id, v_codigo)
  on conflict (idea_id) do update set codigo = excluded.codigo, created_at = now();
  return v_codigo;
end;
$$;

create or replace function public.unirse_con_codigo(codigo text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_idea  uuid;
  v_autor uuid;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión' using errcode = '42501';
  end if;
  select inv.idea_id, i.autor_id into v_idea, v_autor
  from public.invitaciones inv
  join public.ideas i on i.id = inv.idea_id
  where inv.codigo = unirse_con_codigo.codigo;

  if v_idea is null then
    raise exception 'Código de invitación inválido o revocado' using errcode = 'P0002';
  end if;

  if v_autor <> auth.uid() then
    insert into public.colaboradores (idea_id, user_id) values (v_idea, auth.uid())
    on conflict do nothing;
  end if;
  return v_idea;
end;
$$;

create or replace function public.crear_idea(
  p_titulo      text,
  p_descripcion text,
  p_github_url  text    default null,
  p_es_publica  boolean default false,
  p_categorias  text[]  default '{}'
)
returns public.ideas language plpgsql security invoker set search_path = public as $$
declare
  v_idea public.ideas;
  v_cats text[];
begin
  select coalesce(array_agg(distinct c), '{}') into v_cats
  from unnest(coalesce(p_categorias, '{}')) as c;

  if coalesce(array_length(v_cats, 1), 0) > 3 then
    raise exception 'Una idea puede tener como máximo 3 categorías' using errcode = '23514';
  end if;

  insert into public.ideas (titulo, descripcion, github_url, es_publica)
  values (p_titulo, p_descripcion, nullif(btrim(coalesce(p_github_url, '')), ''), coalesce(p_es_publica, false))
  returning * into v_idea;

  insert into public.idea_categorias (idea_id, categoria)
  select v_idea.id, c from unnest(v_cats) as c;

  return v_idea;
end;
$$;

-- ---------- Vista resumen (respeta la RLS de quien consulta) ----------
drop view if exists public.ideas_resumen;
create view public.ideas_resumen with (security_invoker = on) as
select
  i.id, i.autor_id, i.titulo, i.descripcion, i.github_url, i.es_publica, i.created_at, i.hash,
  p.nombre as autor_nombre,
  (select count(*) from public.votos v   where v.idea_id = i.id)::int as votos_count,
  (select count(*) from public.aportes a where a.idea_id = i.id)::int as aportes_count,
  coalesce(
    (select array_agg(ic.categoria order by c.orden)
     from public.idea_categorias ic
     join public.categorias c on c.slug = ic.categoria
     where ic.idea_id = i.id),
    '{}'::text[]
  ) as categorias
from public.ideas i
left join public.perfiles p on p.id = i.autor_id;

-- ---------- RLS ----------
alter table public.perfiles        enable row level security;
alter table public.ideas           enable row level security;
alter table public.colaboradores   enable row level security;
alter table public.aportes         enable row level security;
alter table public.votos           enable row level security;
alter table public.invitaciones    enable row level security;
alter table public.categorias      enable row level security;
alter table public.idea_categorias enable row level security;

-- perfiles
drop policy if exists perfiles_select on public.perfiles;
create policy perfiles_select on public.perfiles for select to anon, authenticated using (true);
drop policy if exists perfiles_update on public.perfiles;
create policy perfiles_update on public.perfiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ideas
drop policy if exists ideas_select on public.ideas;
create policy ideas_select on public.ideas for select to anon, authenticated
  using (es_publica or autor_id = (select auth.uid()) or public.es_colaborador(id));
drop policy if exists ideas_insert on public.ideas;
create policy ideas_insert on public.ideas for insert to authenticated
  with check (autor_id = (select auth.uid()));
drop policy if exists ideas_update on public.ideas;
create policy ideas_update on public.ideas for update to authenticated
  using (autor_id = (select auth.uid())) with check (autor_id = (select auth.uid()));
drop policy if exists ideas_delete on public.ideas;
create policy ideas_delete on public.ideas for delete to authenticated
  using (autor_id = (select auth.uid()));

-- colaboradores
drop policy if exists colaboradores_select on public.colaboradores;
create policy colaboradores_select on public.colaboradores for select to authenticated
  using (user_id = (select auth.uid()) or public.es_autor(idea_id) or public.es_colaborador(idea_id));
drop policy if exists colaboradores_delete on public.colaboradores;
create policy colaboradores_delete on public.colaboradores for delete to authenticated
  using (user_id = (select auth.uid()) or public.es_autor(idea_id));

-- aportes
drop policy if exists aportes_select on public.aportes;
create policy aportes_select on public.aportes for select to anon, authenticated
  using (public.puede_ver_idea(idea_id));
drop policy if exists aportes_insert on public.aportes;
create policy aportes_insert on public.aportes for insert to authenticated
  with check (user_id = (select auth.uid()) and public.puede_ver_idea(idea_id));
drop policy if exists aportes_update on public.aportes;
create policy aportes_update on public.aportes for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists aportes_delete on public.aportes;
create policy aportes_delete on public.aportes for delete to authenticated
  using (user_id = (select auth.uid()) or public.es_autor(idea_id));

-- votos
drop policy if exists votos_select on public.votos;
create policy votos_select on public.votos for select to anon, authenticated
  using (public.puede_ver_idea(idea_id));
drop policy if exists votos_insert on public.votos;
create policy votos_insert on public.votos for insert to authenticated
  with check (user_id = (select auth.uid()) and public.puede_ver_idea(idea_id));
drop policy if exists votos_delete on public.votos;
create policy votos_delete on public.votos for delete to authenticated
  using (user_id = (select auth.uid()));

-- invitaciones
drop policy if exists invitaciones_select on public.invitaciones;
create policy invitaciones_select on public.invitaciones for select to authenticated
  using (public.es_autor(idea_id));
drop policy if exists invitaciones_delete on public.invitaciones;
create policy invitaciones_delete on public.invitaciones for delete to authenticated
  using (public.es_autor(idea_id));

-- categorias
drop policy if exists categorias_select on public.categorias;
create policy categorias_select on public.categorias for select to anon, authenticated using (true);

-- idea_categorias
drop policy if exists idea_categorias_select on public.idea_categorias;
create policy idea_categorias_select on public.idea_categorias for select to anon, authenticated
  using (public.puede_ver_idea(idea_id));
drop policy if exists idea_categorias_insert on public.idea_categorias;
create policy idea_categorias_insert on public.idea_categorias for insert to authenticated
  with check (public.es_autor(idea_id));
drop policy if exists idea_categorias_delete on public.idea_categorias;
create policy idea_categorias_delete on public.idea_categorias for delete to authenticated
  using (public.es_autor(idea_id));

-- ---------- Grants (defensa en profundidad) ----------
revoke insert, update, delete, truncate, references, trigger
  on public.perfiles, public.ideas, public.colaboradores, public.aportes, public.votos,
     public.invitaciones, public.categorias, public.idea_categorias
  from anon;
revoke truncate, references, trigger
  on public.perfiles, public.ideas, public.colaboradores, public.aportes, public.votos,
     public.invitaciones, public.categorias, public.idea_categorias
  from authenticated;

grant select on public.perfiles, public.ideas, public.aportes, public.votos,
                public.categorias, public.idea_categorias to anon, authenticated;
grant select on public.colaboradores, public.invitaciones to authenticated;

-- perfiles: solo el trigger inserta; el usuario puede actualizar su nombre
revoke insert, delete on public.perfiles from authenticated;
grant update (nombre) on public.perfiles to authenticated;

-- ideas: el certificado es inmutable; solo se editan github_url y es_publica
revoke update on public.ideas from authenticated;
grant insert, delete on public.ideas to authenticated;
grant update (github_url, es_publica) on public.ideas to authenticated;

-- colaboradores / invitaciones: solo vía RPC (se puede borrar para salir / revocar)
revoke insert, update on public.colaboradores from authenticated;
revoke insert, update on public.invitaciones  from authenticated;
grant delete on public.colaboradores, public.invitaciones to authenticated;

-- votos / idea_categorias: sin update
revoke update on public.votos, public.idea_categorias from authenticated;
grant insert, delete on public.votos, public.idea_categorias to authenticated;

-- aportes
grant insert, update, delete on public.aportes to authenticated;

-- categorias: solo editable desde el SQL Editor
revoke insert, update, delete on public.categorias from authenticated;

-- vista
grant select on public.ideas_resumen to anon, authenticated;
revoke insert, update, delete on public.ideas_resumen from anon, authenticated;

-- funciones
grant execute on function public.es_autor(uuid)        to anon, authenticated;
grant execute on function public.es_colaborador(uuid)  to anon, authenticated;
grant execute on function public.puede_ver_idea(uuid)  to anon, authenticated;
grant execute on function public.normalizar_nombre(text) to anon, authenticated;
grant execute on function public.nombre_disponible(text) to anon, authenticated;

revoke all on function public.crear_perfil_de(uuid, jsonb, text) from public, anon, authenticated;
revoke all on function public.crear_perfil() from public, anon, authenticated;

revoke all on function public.generar_invitacion(uuid) from public, anon;
grant execute on function public.generar_invitacion(uuid) to authenticated;
revoke all on function public.unirse_con_codigo(text) from public, anon;
grant execute on function public.unirse_con_codigo(text) to authenticated;
revoke all on function public.crear_idea(text, text, text, boolean, text[]) from public, anon;
grant execute on function public.crear_idea(text, text, text, boolean, text[]) to authenticated;

-- Recargar el caché de esquema de PostgREST
notify pgrst, 'reload schema';
