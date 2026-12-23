-- Administración: un nivel por encima de la entrenadora. Hereda todo lo suyo y además lleva
-- cuentas, web, catálogo de ejercicios y registro de cambios.

-- ---------- nivel nuevo y cuentas bloqueadas ----------
alter table public.perfiles drop constraint perfiles_rol_check;
alter table public.perfiles add constraint perfiles_rol_check check (rol in ('cliente', 'entrenadora', 'admin'));
alter table public.perfiles add column bloqueado boolean not null default false;

create or replace function privado.es_entrenadora() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.perfiles where id = (select auth.uid()) and rol in ('entrenadora', 'admin') and not bloqueado) $$;

create function privado.es_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.perfiles where id = (select auth.uid()) and rol = 'admin' and not bloqueado) $$;
revoke all on function privado.es_admin() from public, anon;
grant execute on function privado.es_admin() to authenticated, service_role;

create or replace function privado.mi_cliente() returns uuid language sql stable security definer set search_path = '' as
$$ select c.id from public.clientes c join public.perfiles p on p.id = c.usuario_id where c.usuario_id = (select auth.uid()) and not p.bloqueado $$;
alter policy "ver cliente" on public.clientes using (id = (select privado.mi_cliente()) or (select privado.es_entrenadora()));

-- ---------- tablas nuevas ----------
create table public.web (
  clave text primary key check (clave ~ '^[a-z0-9.]{1,40}$'),
  valor text not null check (char_length(valor) <= 1500)
);
comment on table public.web is 'Textos de la web pública cambiados desde el panel. Si una clave no está, vale el texto original.';

create table public.ejercicios (
  clave text primary key check (clave ~ '^[a-z0-9-]{2,40}$'),
  nombre text not null check (char_length(nombre) between 1 and 60),
  zona text not null check (char_length(zona) between 1 and 40),
  dibujo text not null check (dibujo ~ '^[a-z0-9-]{2,40}$'),
  bases text[] not null check (cardinality(bases) between 1 and 10 and bases <@ array['pie', 'silla', 'apoyo', 'pelota', 'suelo', 'ruedas', 'pareja', 'pesa', 'cajon', 'plancha']),
  pasos text[] not null check (cardinality(pasos) between 1 and 8),
  visible boolean not null default true
);
comment on table public.ejercicios is 'Cambios sobre el catálogo original y ejercicios nuevos. No se borran: se ocultan, porque hay planes que los usan.';

create table public.registro (
  id bigint generated always as identity primary key,
  cuando timestamptz not null default now(),
  quien uuid,
  nombre text not null,
  rol text not null,
  accion text not null,
  tabla text not null,
  numero text,
  detalle text not null default ''
);
create index registro_cuando on public.registro (cuando desc);
comment on table public.registro is 'Quién cambió qué. Sin contenido de salud: solo qué campos. Nadie puede editarlo desde la web.';

alter table public.web enable row level security;
alter table public.ejercicios enable row level security;
alter table public.registro enable row level security;
revoke all on public.web, public.ejercicios, public.registro from anon, authenticated;
grant all on public.web, public.ejercicios, public.registro to service_role;
grant select on public.web to anon, authenticated;
grant insert (clave, valor), update (clave, valor), delete on public.web to authenticated;
grant select, insert, update on public.ejercicios to authenticated;
grant select on public.registro to authenticated;

create policy "la web es pública" on public.web for select to anon, authenticated using (true);
create policy "administración escribe web" on public.web for insert to authenticated with check ((select privado.es_admin()));
create policy "administración cambia web" on public.web for update to authenticated using ((select privado.es_admin())) with check ((select privado.es_admin()));
create policy "administración restaura web" on public.web for delete to authenticated using ((select privado.es_admin()));
create policy "ver ejercicios" on public.ejercicios for select to authenticated using (true);
create policy "administración crea ejercicios" on public.ejercicios for insert to authenticated with check ((select privado.es_admin()));
create policy "administración cambia ejercicios" on public.ejercicios for update to authenticated using ((select privado.es_admin())) with check ((select privado.es_admin()));
create policy "administración ve registro" on public.registro for select to authenticated using ((select privado.es_admin()));

-- ---------- lo que gana sobre las tablas que ya había ----------
-- Los permisos firmados por el cliente (permiso_*) no los puede tocar nadie.
grant update (servicio, lleva) on public.clientes to authenticated;
grant update (nacimiento, telefono, municipio, emergencia, material, otros, informe_ruta) on public.fichas to authenticated;
grant delete on public.informes, public.mensajes, public.planes, public.llamadas to authenticated;
grant insert (tipo) on public.codigos to authenticated;

create policy "administración corrige ficha" on public.fichas for update to authenticated using ((select privado.es_admin())) with check ((select privado.es_admin()));
create policy "administración borra informes" on public.informes for delete to authenticated using ((select privado.es_admin()));
create policy "administración borra mensajes" on public.mensajes for delete to authenticated using ((select privado.es_admin()));
create policy "administración borra planes" on public.planes for delete to authenticated using ((select privado.es_admin()));
create policy "administración borra llamadas" on public.llamadas for delete to authenticated using ((select privado.es_admin()));
alter policy "entrenadora borra ejemplos" on public.clientes using ((ejemplo and (select privado.es_entrenadora())) or (usuario_id is null and (select privado.es_admin())));
alter policy "entrenadora ve códigos" on public.codigos using ((tipo = 'cliente' and (select privado.es_entrenadora())) or (select privado.es_admin()));
alter policy "entrenadora crea códigos" on public.codigos with check ((tipo = 'cliente' and (select privado.es_entrenadora())) or (select privado.es_admin()));
alter policy "entrenadora anula códigos" on public.codigos using (usado is null and ((tipo = 'cliente' and (select privado.es_entrenadora())) or (select privado.es_admin())));

-- ---------- cuentas ----------
create function public.cuentas() returns table (id uuid, correo text, rol text, nombre text, bloqueado boolean, creada timestamptz, entro timestamptz, numero text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not privado.es_admin() then raise exception 'permiso'; end if;
  return query select u.id, u.email::text, p.rol, p.nombre, coalesce(p.bloqueado, false), u.created_at, u.last_sign_in_at, c.numero
    from auth.users u left join public.perfiles p on p.id = u.id left join public.clientes c on c.usuario_id = u.id order by u.created_at desc;
end $$;

-- Solo entre entrenadora y administración, y nunca a uno mismo: así siempre queda alguien al mando.
create function public.cambiar_rol(p_id uuid, p_rol text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not privado.es_admin() or p_id = auth.uid() or p_rol not in ('entrenadora', 'admin') then raise exception 'permiso'; end if;
  update public.perfiles set rol = p_rol where id = p_id and rol in ('entrenadora', 'admin');
  if not found then raise exception 'permiso'; end if;
end $$;
revoke all on function public.cuentas(), public.cambiar_rol(uuid, text) from public, anon;
grant execute on function public.cuentas(), public.cambiar_rol(uuid, text) to authenticated;

create function public.cerrar_sesiones(p_id uuid) returns void language sql security definer set search_path = '' as
$$ delete from auth.sessions where user_id = p_id $$;
revoke all on function public.cerrar_sesiones(uuid) from public, anon, authenticated;
grant execute on function public.cerrar_sesiones(uuid) to service_role;

-- ---------- registro de cambios ----------
create function privado.anota() returns trigger language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); nuevo jsonb; viejo jsonb; f jsonb; p public.perfiles; num text; det text := '';
begin
  -- lo que arrastra otro cambio (borrados en cadena, avisos) no se apunta aparte
  if pg_trigger_depth() > 1 or (u is null and tg_table_name <> 'clientes') then return null; end if;
  if tg_op <> 'DELETE' then nuevo := to_jsonb(new); end if;
  if tg_op <> 'INSERT' then viejo := to_jsonb(old); end if;
  f := coalesce(nuevo, viejo);
  if tg_op = 'UPDATE' then
    select coalesce(string_agg(k, ',' order by k), '') into det from jsonb_object_keys(nuevo) k where nuevo -> k is distinct from viejo -> k;
    if det = '' then return null; end if;
  end if;
  if tg_table_name in ('web', 'ejercicios', 'servicios', 'perfiles') then det := coalesce(f ->> 'nombre', f ->> 'clave', f ->> 'servicio', '') || case when tg_table_name = 'perfiles' then ', ' || (f ->> 'rol') else '' end; end if;
  if tg_table_name = 'clientes' then num := f ->> 'numero';
  elsif f ? 'cliente_id' then select numero into num from public.clientes where id = (f ->> 'cliente_id')::uuid; end if;
  select * into p from public.perfiles where id = u;
  insert into public.registro (quien, nombre, rol, accion, tabla, numero, detalle)
  values (u, case when u is null then 'Sistema' when p.rol = 'cliente' then 'Cliente' else coalesce(p.nombre, 'Sin nombre') end, coalesce(p.rol, 'sistema'), tg_op, tg_table_name, num, left(det, 200));
  if random() < 0.02 then delete from public.registro where cuando < now() - interval '1 year'; end if;
  return null;
end $$;
revoke all on function privado.anota() from public, anon, authenticated;

create trigger anota after insert or update or delete on public.clientes for each row execute function privado.anota();
create trigger anota after update on public.fichas for each row execute function privado.anota();
create trigger anota after insert or update or delete on public.planes for each row execute function privado.anota();
create trigger anota after insert or delete on public.informes for each row execute function privado.anota();
create trigger anota after insert or delete on public.mensajes for each row execute function privado.anota();
create trigger anota after insert or delete on public.codigos for each row execute function privado.anota();
create trigger anota after insert or delete on public.citas for each row execute function privado.anota();
create trigger anota after update or delete on public.llamadas for each row execute function privado.anota();
create trigger anota after update on public.servicios for each row execute function privado.anota();
create trigger anota after insert or update or delete on public.web for each row execute function privado.anota();
create trigger anota after insert or update on public.ejercicios for each row execute function privado.anota();
create trigger anota after update on public.perfiles for each row execute function privado.anota();

-- ---------- las horas de llamada se cambian desde el panel ----------
create or replace function public.reservar_llamada(p_nombre text, p_telefono text, p_cuando timestamptz) returns void language plpgsql security definer set search_path = '' as $$
declare l timestamp := p_cuando at time zone 'Europe/Madrid';
  horas text[] := coalesce((select regexp_split_to_array(trim(valor), '\s*,\s*') from public.web where clave = 'horas'), array['09:30', '11:00', '13:15', '17:00', '18:30']);
begin
  if p_cuando < now() + interval '2 hours' or p_cuando > now() + interval '40 days' then raise exception 'fecha'; end if;
  if extract(isodow from l) > 5 or not (to_char(l, 'HH24:MI') = any (horas)) or extract(second from l) <> 0 then raise exception 'hora'; end if;
  if (select count(*) from public.llamadas where creado > now() - interval '1 hour') >= 15 then raise exception 'espera'; end if;
  if (select count(*) from public.llamadas where telefono = trim(p_telefono) and estado = 'pendiente' and cuando > now()) >= 2 then raise exception 'repetida'; end if;
  insert into public.llamadas (nombre, telefono, cuando) values (trim(p_nombre), trim(p_telefono), p_cuando);
exception when unique_violation then raise exception 'ocupada';
end $$;

-- ---------- archivos ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('web', 'web', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);
create policy "administración sube fotos" on storage.objects for insert to authenticated with check (bucket_id = 'web' and (select privado.es_admin()));
create policy "administración ve fotos" on storage.objects for select to authenticated using (bucket_id = 'web' and (select privado.es_admin()));
create policy "administración borra archivos" on storage.objects for delete to authenticated using (bucket_id in ('web', 'informes') and (select privado.es_admin()));
