-- =====================================================================
-- Mi idev — ideas públicas de ejemplo para la demo (idempotente)
-- Pegar en Supabase → SQL Editor → Run, DESPUÉS de schema.sql
-- Autor: el perfil cuyo nombre pongas en v_nombre (o el perfil más antiguo si lo dejas en null)
-- El trigger ideas_sellar calcula fecha y hash igual que con las ideas normales.
-- =====================================================================
do $$
declare
  v_nombre text := null;  -- ej: 'Brian'
  v_autor uuid;
  v_id uuid;
  r record;
begin
  select id into v_autor
  from public.perfiles
  where v_nombre is null or lower(nombre) = lower(v_nombre)
  order by created_at
  limit 1;

  if v_autor is null then
    raise exception 'No hay perfiles: regístrate primero en la app';
  end if;

  for r in
    select * from (values
      ('Divide gastos de viaje con IA leyendo fotos de boletas',
       'Sacas una foto a cada boleta y la app detecta montos, ítems y moneda. Al final del viaje calcula quién le debe a quién con el mínimo de transferencias. Pensada para grupos de amigos y equipos de trabajo.',
       array['ia','movil','fintech']),
      ('Mentorías relámpago de 15 minutos entre devs',
       'Un tablero donde devs senior publican bloques de 15 minutos libres y los juniors los reservan para destrabar un bug o pedir feedback de su CV. Reputación por sesiones completadas y sin pagos de por medio.',
       array['educacion','web','herramientas-dev']),
      ('Recordatorio de medicamentos para adultos mayores por WhatsApp',
       'Un bot de WhatsApp que avisa la hora de cada remedio y pide confirmar con un solo botón. Si no hay respuesta en 30 minutos, alerta a un familiar. Sin apps que instalar: funciona en cualquier teléfono.',
       array['salud','ia']),
      ('Juego de programación por turnos para aprender algoritmos',
       'Cada jugador escribe una función corta que controla a su robot en una arena. Gana el algoritmo más eficiente. Ideal para clases de introducción a la programación y torneos en eventos como este.',
       array['juegos','educacion'])
    ) as t(titulo, descripcion, cats)
  loop
    if not exists (select 1 from public.ideas where autor_id = v_autor and titulo = r.titulo) then
      insert into public.ideas (autor_id, titulo, descripcion, es_publica)
      values (v_autor, r.titulo, r.descripcion, true)
      returning id into v_id;

      insert into public.idea_categorias (idea_id, categoria)
      select v_id, unnest(r.cats);
    end if;
  end loop;
end $$;
