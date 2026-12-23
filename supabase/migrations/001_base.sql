-- Wom_Ray: tablas, permisos y funciones.
-- Regla general: cada cliente ve lo suyo, la entrenadora lo ve todo y nadie sin cuenta lee nada.

create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated, service_role;

-- ---------- tablas ----------
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  rol text not null default 'cliente' check (rol in ('cliente', 'entrenadora')),
  nombre text not null check (char_length(nombre) between 1 and 80),
  creado timestamptz not null default now()
);

create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid unique references auth.users (id) on delete cascade,
  numero text not null unique check (numero ~ '^[0-9]{4,6}$'),
  nombre text not null check (char_length(nombre) between 1 and 80),
  apellidos text not null default '' check (char_length(apellidos) <= 120),
  lleva text check (char_length(lleva) <= 80),
  servicio text not null check (servicio in ('personal', 'embarazo', 'posparto')),
  detalle text not null default '' check (char_length(detalle) <= 300),
  modo text not null default '' check (char_length(modo) <= 80),
  en_silla boolean not null default false,
  pelo text not null default '' check (pelo in ('', 'mono', 'coleta')),
  estado text not null default 'por_revisar' check (estado in ('sin_informe', 'por_revisar', 'activa')),
  salud_texto text not null default '' check (char_length(salud_texto) <= 200),
  alarma boolean not null default false,
  notas text[] not null default '{}',
  ejemplo boolean not null default false,
  creado timestamptz not null default now()
);
comment on column public.clientes.numero is 'Número al azar, no correlativo. No sirve para entrar.';
comment on column public.clientes.ejemplo is 'Persona inventada para enseñar el panel. No tiene cuenta.';

create table public.fichas (
  cliente_id uuid primary key references public.clientes (id) on delete cascade,
  nacimiento date,
  telefono text check (char_length(telefono) <= 30),
  municipio text check (char_length(municipio) <= 80),
  emergencia text check (char_length(emergencia) <= 160),
  material text[] not null default '{}',
  circunstancias text[] not null default '{}',
  respuestas jsonb not null default '[]',
  otros text check (char_length(otros) <= 2000),
  permiso_salud timestamptz,
  permiso_condiciones timestamptz,
  permiso_grabar timestamptz,
  permiso_representa timestamptz,
  informe_ruta text
);
comment on table public.fichas is 'Datos de salud y de contacto. Categoría especial del RGPD.';

create table public.planes (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 80),
  ejercicios jsonb not null check (jsonb_typeof(ejercicios) = 'array' and jsonb_array_length(ejercicios) between 1 and 30),
  nota text not null default '' check (char_length(nota) <= 1500),
  minutos int not null default 20 check (minutos between 1 and 240),
  dias int[] not null default '{1,3,5}' check (dias <@ '{1,2,3,4,5,6,7}'::int[]),
  creado timestamptz not null default now()
);
create index planes_cliente on public.planes (cliente_id, creado desc);

create table public.informes (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  fecha date not null default ((now() at time zone 'Europe/Madrid')::date),
  esfuerzo int not null check (esfuerzo between 0 and 10),
  molestia int not null default 0 check (molestia between 0 and 10),
  zona text not null default '' check (char_length(zona) <= 40),
  ejercicio text not null default '' check (char_length(ejercicio) <= 80),
  animo text not null default '' check (char_length(animo) <= 40),
  texto text not null default '' check (char_length(texto) <= 1500),
  creado timestamptz not null default now()
);
create index informes_cliente on public.informes (cliente_id, creado desc);

create table public.mensajes (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  de text not null check (de in ('cliente', 'entrenadora')),
  texto text not null check (char_length(texto) between 1 and 2000),
  creado timestamptz not null default now()
);
create index mensajes_cliente on public.mensajes (cliente_id, creado);

create table public.codigos (
  codigo text primary key check (codigo ~ '^WR-[A-Z0-9]{4,24}$'),
  para text not null check (char_length(para) between 1 and 80),
  tipo text not null default 'cliente' check (tipo in ('cliente', 'entrenadora')),
  servicio text not null default 'personal' check (servicio in ('personal', 'embarazo', 'posparto')),
  creado_por uuid references auth.users (id) on delete set null,
  creado timestamptz not null default now(),
  caduca timestamptz not null default now() + interval '14 days',
  usado timestamptz,
  cliente_id uuid references public.clientes (id) on delete set null
);
create index codigos_cliente on public.codigos (cliente_id);
create index codigos_creado_por on public.codigos (creado_por);

create table public.avisos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  tipo text not null check (tipo in ('molestia', 'medico', 'facil', 'nuevo', 'informe', 'mensaje', 'ausencia', 'baja')),
  titulo text not null check (char_length(titulo) <= 200),
  detalle text not null default '' check (char_length(detalle) <= 400),
  atendido timestamptz,
  creado timestamptz not null default now()
);
create index avisos_pendientes on public.avisos (creado desc) where atendido is null;
create index avisos_cliente on public.avisos (cliente_id);

create table public.citas (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  cuando timestamptz not null,
  titulo text not null default 'Sesión en directo' check (char_length(titulo) between 1 and 80),
  enlace text check (enlace is null or enlace ~ '^https://[^\s]{4,400}$'),
  creado timestamptz not null default now()
);
create index citas_cliente on public.citas (cliente_id, cuando);

create table public.servicios (
  servicio text primary key check (servicio in ('personal', 'embarazo', 'posparto')),
  orden int not null,
  plan boolean not null default true,
  directo boolean not null default true,
  presencial boolean not null default false
);
insert into public.servicios (servicio, orden) values ('personal', 1), ('embarazo', 2), ('posparto', 3);

create table public.llamadas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 1 and 80),
  telefono text not null check (telefono ~ '^[0-9+ ()-]{6,24}$'),
  cuando timestamptz not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'hecha', 'anulada')),
  creado timestamptz not null default now()
);
create unique index llamadas_hueco on public.llamadas (cuando) where estado <> 'anulada';

create table privado.intentos (id bigint generated always as identity primary key, origen text not null, creado timestamptz not null default now());
create index intentos_origen on privado.intentos (origen, creado);
alter table privado.intentos enable row level security;

-- ---------- quién es quién ----------
create function privado.es_entrenadora() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.perfiles where id = (select auth.uid()) and rol = 'entrenadora') $$;

create function privado.mi_cliente() returns uuid language sql stable security definer set search_path = '' as
$$ select id from public.clientes where usuario_id = (select auth.uid()) $$;

revoke all on function privado.es_entrenadora(), privado.mi_cliente() from public, anon;
grant execute on function privado.es_entrenadora(), privado.mi_cliente() to authenticated, service_role;

create function privado.numero_nuevo() returns text language plpgsql volatile security definer set search_path = '' as $$
declare n text;
begin
  loop
    n := (1000 + floor(random() * 9000))::int::text;
    exit when not exists (select 1 from public.clientes where numero = n);
  end loop;
  return n;
end $$;
revoke all on function privado.numero_nuevo() from public, anon, authenticated;
alter table public.clientes alter column numero set default privado.numero_nuevo();
grant execute on function privado.numero_nuevo() to service_role;

-- ---------- permisos ----------
alter table public.perfiles enable row level security;
alter table public.clientes enable row level security;
alter table public.fichas enable row level security;
alter table public.planes enable row level security;
alter table public.informes enable row level security;
alter table public.mensajes enable row level security;
alter table public.codigos enable row level security;
alter table public.avisos enable row level security;
alter table public.citas enable row level security;
alter table public.servicios enable row level security;
alter table public.llamadas enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.perfiles, public.clientes, public.fichas, public.planes, public.informes, public.mensajes, public.codigos, public.avisos, public.citas, public.servicios, public.llamadas to authenticated;
grant update (nombre, apellidos, detalle, modo, estado, salud_texto, notas, en_silla) on public.clientes to authenticated;
grant delete on public.clientes to authenticated;
grant insert (cliente_id, nombre, ejercicios, nota, minutos, dias) on public.planes to authenticated;
grant insert (cliente_id, esfuerzo, molestia, zona, ejercicio, animo, texto) on public.informes to authenticated;
grant insert (cliente_id, de, texto) on public.mensajes to authenticated;
grant insert (codigo, para, servicio) on public.codigos to authenticated;
grant delete on public.codigos to authenticated;
grant update (atendido) on public.avisos to authenticated;
grant insert (cliente_id, cuando, titulo, enlace), delete on public.citas to authenticated;
grant update (plan, directo, presencial) on public.servicios to authenticated;
grant update (estado) on public.llamadas to authenticated;
grant all on all tables in schema public to service_role;
grant select, insert, delete on privado.intentos to service_role;

create policy "ver perfil" on public.perfiles for select to authenticated using (id = (select auth.uid()) or (select privado.es_entrenadora()));

create policy "ver cliente" on public.clientes for select to authenticated using (usuario_id = (select auth.uid()) or (select privado.es_entrenadora()));
create policy "entrenadora cambia cliente" on public.clientes for update to authenticated using ((select privado.es_entrenadora())) with check ((select privado.es_entrenadora()));
create policy "entrenadora borra ejemplos" on public.clientes for delete to authenticated using (ejemplo and (select privado.es_entrenadora()));

create policy "ver ficha" on public.fichas for select to authenticated using (cliente_id = (select privado.mi_cliente()) or (select privado.es_entrenadora()));

create policy "ver plan" on public.planes for select to authenticated using (cliente_id = (select privado.mi_cliente()) or (select privado.es_entrenadora()));
create policy "entrenadora crea plan" on public.planes for insert to authenticated
  with check ((select privado.es_entrenadora()) and exists (select 1 from public.clientes c where c.id = cliente_id and c.estado = 'activa'));

create policy "ver informes" on public.informes for select to authenticated using (cliente_id = (select privado.mi_cliente()) or (select privado.es_entrenadora()));
create policy "cliente envía informe" on public.informes for insert to authenticated with check (cliente_id = (select privado.mi_cliente()));

create policy "ver mensajes" on public.mensajes for select to authenticated using (cliente_id = (select privado.mi_cliente()) or (select privado.es_entrenadora()));
create policy "escribir mensajes" on public.mensajes for insert to authenticated
  with check ((de = 'cliente' and cliente_id = (select privado.mi_cliente())) or (de = 'entrenadora' and (select privado.es_entrenadora())));

create policy "entrenadora ve códigos" on public.codigos for select to authenticated using (tipo = 'cliente' and (select privado.es_entrenadora()));
create policy "entrenadora crea códigos" on public.codigos for insert to authenticated with check (tipo = 'cliente' and (select privado.es_entrenadora()));
create policy "entrenadora anula códigos" on public.codigos for delete to authenticated using (tipo = 'cliente' and usado is null and (select privado.es_entrenadora()));

create policy "entrenadora ve avisos" on public.avisos for select to authenticated using ((select privado.es_entrenadora()));
create policy "entrenadora atiende avisos" on public.avisos for update to authenticated using ((select privado.es_entrenadora())) with check ((select privado.es_entrenadora()));

create policy "ver citas" on public.citas for select to authenticated using (cliente_id = (select privado.mi_cliente()) or (select privado.es_entrenadora()));
create policy "entrenadora crea citas" on public.citas for insert to authenticated with check ((select privado.es_entrenadora()));
create policy "entrenadora borra citas" on public.citas for delete to authenticated using ((select privado.es_entrenadora()));

create policy "ver servicios" on public.servicios for select to authenticated using (true);
create policy "entrenadora cambia servicios" on public.servicios for update to authenticated using ((select privado.es_entrenadora())) with check ((select privado.es_entrenadora()));

create policy "entrenadora ve llamadas" on public.llamadas for select to authenticated using ((select privado.es_entrenadora()));
create policy "entrenadora cambia llamadas" on public.llamadas for update to authenticated using ((select privado.es_entrenadora())) with check ((select privado.es_entrenadora()));

-- ---------- avisos automáticos para la entrenadora ----------
create function privado.avisa_informe() returns trigger language plpgsql security definer set search_path = '' as $$
declare n text; flojos int;
begin
  select nombre into n from public.clientes where id = new.cliente_id;
  if new.molestia >= 2 then
    insert into public.avisos (cliente_id, tipo, titulo, detalle)
    values (new.cliente_id, 'molestia', n || ' marcó molestia ' || new.molestia || case when new.zona <> '' then ' en ' || lower(new.zona) else '' end, left(coalesce(nullif(new.texto, ''), nullif(new.ejercicio, ''), 'Informe de hoy'), 300));
  else
    select count(*) into flojos from (select esfuerzo from public.informes where cliente_id = new.cliente_id order by creado desc limit 3) u where esfuerzo <= 4;
    if flojos = 3 then
      insert into public.avisos (cliente_id, tipo, titulo, detalle) values (new.cliente_id, 'facil', 'A ' || n || ' se le queda corta la sesión', 'Tres informes seguidos con esfuerzo de 4 o menos');
    else
      insert into public.avisos (cliente_id, tipo, titulo, detalle) values (new.cliente_id, 'informe', n || ' ha enviado su informe', 'Esfuerzo ' || new.esfuerzo || case when new.texto <> '' then '. ' || left(new.texto, 200) else ', sin molestias' end);
    end if;
  end if;
  return new;
end $$;

create function privado.avisa_mensaje() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.de = 'cliente' then
    delete from public.avisos where cliente_id = new.cliente_id and tipo = 'mensaje' and atendido is null;
    insert into public.avisos (cliente_id, tipo, titulo, detalle)
    select new.cliente_id, 'mensaje', coalesce(lleva, nombre) || ' te ha escrito', left(new.texto, 200) from public.clientes where id = new.cliente_id;
  end if;
  return new;
end $$;
revoke all on function privado.avisa_informe(), privado.avisa_mensaje() from public, anon, authenticated;

create trigger informe_nuevo after insert on public.informes for each row execute function privado.avisa_informe();
create trigger mensaje_nuevo after insert on public.mensajes for each row execute function privado.avisa_mensaje();

-- ---------- lo que puede hacer un cliente sobre su cuenta ----------
create function public.mover_dias(p_dias int[]) returns void language plpgsql security definer set search_path = '' as $$
declare c uuid := privado.mi_cliente();
begin
  if c is null or p_dias is null or cardinality(p_dias) not between 1 and 7 then raise exception 'No se puede cambiar'; end if;
  update public.planes set dias = p_dias where id = (select id from public.planes where cliente_id = c order by creado desc limit 1);
end $$;

create function public.hoy_no_puedo() returns void language plpgsql security definer set search_path = '' as $$
declare c uuid := privado.mi_cliente();
begin
  if c is null then raise exception 'Sin cuenta'; end if;
  if not exists (select 1 from public.avisos where cliente_id = c and tipo = 'ausencia' and creado > now() - interval '12 hours') then
    insert into public.avisos (cliente_id, tipo, titulo, detalle) select c, 'ausencia', nombre || ' no puede entrenar hoy', 'Ha avisado desde su área' from public.clientes where id = c;
  end if;
end $$;

create function public.informe_subido(p_ruta text) returns void language plpgsql security definer set search_path = '' as $$
declare c uuid := privado.mi_cliente();
begin
  if c is null or p_ruta not like (select auth.uid())::text || '/%' then raise exception 'Archivo no válido'; end if;
  update public.fichas set informe_ruta = p_ruta where cliente_id = c;
  update public.clientes set salud_texto = 'Informe recibido, pendiente de revisar', estado = case when estado = 'activa' then 'activa' else 'por_revisar' end where id = c;
  delete from public.avisos where cliente_id = c and tipo = 'medico' and atendido is null;
  insert into public.avisos (cliente_id, tipo, titulo, detalle) select c, 'medico', nombre || ' ha subido su informe médico', 'Revísalo en su ficha' from public.clientes where id = c;
end $$;

revoke all on function public.mover_dias(int[]), public.hoy_no_puedo(), public.informe_subido(text) from public, anon;
grant execute on function public.mover_dias(int[]), public.hoy_no_puedo(), public.informe_subido(text) to authenticated;

-- ---------- reserva de llamada desde la web, sin cuenta ----------
create function public.horas_ocupadas() returns setof timestamptz language sql stable security definer set search_path = '' as
$$ select cuando from public.llamadas where estado <> 'anulada' and cuando > now() and cuando < now() + interval '40 days' $$;

create function public.reservar_llamada(p_nombre text, p_telefono text, p_cuando timestamptz) returns void language plpgsql security definer set search_path = '' as $$
declare l timestamp := p_cuando at time zone 'Europe/Madrid';
begin
  if p_cuando < now() + interval '2 hours' or p_cuando > now() + interval '40 days' then raise exception 'fecha'; end if;
  if extract(isodow from l) > 5 or to_char(l, 'HH24:MI') not in ('09:30', '11:00', '13:15', '17:00', '18:30') then raise exception 'hora'; end if;
  if (select count(*) from public.llamadas where creado > now() - interval '1 hour') >= 15 then raise exception 'espera'; end if;
  if (select count(*) from public.llamadas where telefono = trim(p_telefono) and estado = 'pendiente' and cuando > now()) >= 2 then raise exception 'repetida'; end if;
  insert into public.llamadas (nombre, telefono, cuando) values (trim(p_nombre), trim(p_telefono), p_cuando);
exception when unique_violation then raise exception 'ocupada';
end $$;
revoke all on function public.horas_ocupadas(), public.reservar_llamada(text, text, timestamptz) from public;
grant execute on function public.horas_ocupadas(), public.reservar_llamada(text, text, timestamptz) to anon, authenticated;

-- ---------- alta con código: solo la llama la función del servidor ----------
create function public.alta_comprobar(p_codigo text, p_origen text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k public.codigos;
begin
  delete from privado.intentos where creado < now() - interval '1 day';
  if (select count(*) from privado.intentos where origen = p_origen and creado > now() - interval '1 hour') >= 25 then return jsonb_build_object('error', 'espera'); end if;
  select * into k from public.codigos where codigo = p_codigo;
  if k.codigo is null or k.usado is not null or k.caduca < now() then
    insert into privado.intentos (origen) values (p_origen);
    return jsonb_build_object('error', case when k.codigo is null then 'no_existe' when k.usado is not null then 'usado' else 'caducado' end);
  end if;
  return jsonb_build_object('para', k.para, 'servicio', k.servicio, 'tipo', k.tipo);
end $$;

create function public.alta_completar(p_usuario uuid, p_codigo text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k public.codigos; c public.clientes; otra boolean := coalesce(p->>'quien', 'yo') = 'otra'; ref text[];
  si jsonb := coalesce(p->'si', '[]'); alarma boolean := coalesce((p->>'alarma')::boolean, false); hace_falta boolean; serv text;
begin
  update public.codigos set usado = now() where codigo = p_codigo and usado is null and caduca > now() returning * into k;
  if k.codigo is null then raise exception 'codigo'; end if;
  if k.tipo = 'entrenadora' then
    insert into public.perfiles (id, rol, nombre) values (p_usuario, 'entrenadora', left(coalesce(nullif(trim(p->>'nombre'), ''), k.para), 80));
    return jsonb_build_object('rol', 'entrenadora');
  end if;
  if not coalesce((p->>'p1')::boolean, false) or not coalesce((p->>'p2')::boolean, false) then raise exception 'permisos'; end if;
  serv := case when p->>'servicio' in ('personal', 'embarazo', 'posparto') then p->>'servicio' else k.servicio end;
  hace_falta := serv <> 'personal' or alarma or coalesce((p->>'informe')::boolean, true);
  select coalesce(array_agg(left(x, 80)), '{}') into ref from jsonb_array_elements_text(coalesce(p->'circunstancias', '[]')) x;
  insert into public.perfiles (id, rol, nombre) values (p_usuario, 'cliente', left(trim(p->>'nombre'), 80));
  insert into public.clientes (usuario_id, nombre, apellidos, lleva, servicio, detalle, modo, en_silla, estado, salud_texto, alarma, notas)
  values (p_usuario,
    left(trim(case when otra then coalesce(nullif(trim(p->>'persona'), ''), p->>'nombre') else p->>'nombre' end), 80),
    case when otra then '' else left(coalesce(trim(p->>'apellidos'), ''), 120) end,
    case when otra then left(trim(p->>'nombre'), 80) end, serv,
    left(case when cardinality(ref) > 0 then array_to_string(ref, ', ') else 'Alta reciente' end, 300), left(coalesce(p->>'modo', ''), 80),
    'Silla de ruedas' = any (ref),
    case when hace_falta then 'sin_informe' else 'por_revisar' end,
    case when hace_falta then 'Falta el informe médico' else 'Cuestionario pendiente de revisar' end, alarma,
    array_remove(array[case when hace_falta then 'No puede empezar hasta que suba el informe médico.' else 'Cuestionario pendiente de revisar.' end,
      case when coalesce((p->>'latex')::boolean, false) then 'Alergia al látex: solo material sin látex.' end, nullif(left(trim(coalesce(p->>'otros', '')), 300), '')], null) || ref)
  returning * into c;
  insert into public.fichas (cliente_id, nacimiento, telefono, municipio, emergencia, material, circunstancias, respuestas, otros, permiso_salud, permiso_condiciones, permiso_grabar, permiso_representa)
  values (c.id, nullif(p->>'nacimiento', '')::date, left(p->>'telefono', 30), left(p->>'municipio', 80), left(p->>'emergencia', 160),
    (select coalesce(array_agg(left(x, 60)), '{}') from jsonb_array_elements_text(coalesce(p->'material', '[]')) x), ref, si, left(p->>'otros', 2000), now(), now(),
    case when coalesce((p->>'p3')::boolean, false) then now() end, case when otra and coalesce((p->>'p4')::boolean, false) then now() end);
  update public.codigos set cliente_id = c.id where codigo = p_codigo;
  insert into public.avisos (cliente_id, tipo, titulo, detalle) values (c.id, 'nuevo', c.nombre || ' ha terminado su alta',
    case when alarma then 'Ha marcado una señal de alarma. Llama antes de nada' when jsonb_array_length(si) > 0 then 'Respuestas de salud que revisar: ' || jsonb_array_length(si) else 'Cuestionario sin alertas' end);
  return jsonb_build_object('rol', 'cliente', 'numero', c.numero);
end $$;
revoke all on function public.alta_comprobar(text, text), public.alta_completar(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.alta_comprobar(text, text), public.alta_completar(uuid, text, jsonb) to service_role;

-- ---------- informes médicos: carpeta privada ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('informes', 'informes', false, 8388608, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic']);
create policy "subir mi informe" on storage.objects for insert to authenticated with check (bucket_id = 'informes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "ver informe" on storage.objects for select to authenticated using (bucket_id = 'informes' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select privado.es_entrenadora())));
