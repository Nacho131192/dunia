-- Cada cliente puede tener varios servicios, y administración puede crear servicios nuevos.
-- La lista completa está en «servicios». «servicio» se conserva como el principal y lo calcula la base de datos.

-- ---------- catálogo de servicios ----------
alter table public.servicios drop constraint servicios_servicio_check;
alter table public.servicios add constraint servicios_servicio_check check (servicio ~ '^[a-z0-9-]{2,40}$');
alter table public.servicios add column nombre text, add column informe boolean not null default false, add column activo boolean not null default true;
update public.servicios set nombre = case servicio when 'personal' then 'Funcional y personal' when 'embarazo' then 'Embarazo' else 'Posparto' end, informe = servicio in ('embarazo', 'posparto');
alter table public.servicios alter column nombre set not null;
alter table public.servicios add constraint servicios_nombre_check check (char_length(nombre) between 2 and 60);
create unique index servicios_nombre on public.servicios (lower(nombre));
comment on column public.servicios.informe is 'Si es verdadero, no se puede empezar sin informe médico. En embarazo y posparto siempre lo es.';

-- ---------- varios por persona ----------
alter table public.clientes drop constraint clientes_servicio_check;
alter table public.codigos drop constraint codigos_servicio_check;
alter table public.clientes add column servicios text[];
alter table public.codigos add column servicios text[];

create function privado.ordena_servicios() returns trigger language plpgsql security definer set search_path = '' as $$
declare limpios text[];
begin
  if new.servicios is null then new.servicios := array[new.servicio]; end if;
  select array_agg(servicio order by orden) into limpios from public.servicios where servicio = any (new.servicios);
  if limpios is null or not (new.servicios <@ limpios) then raise exception 'servicio'; end if;
  new.servicios := limpios;
  new.servicio := case when 'embarazo' = any (limpios) then 'embarazo' when 'posparto' = any (limpios) then 'posparto' else limpios[1] end;
  return new;
end $$;
revoke all on function privado.ordena_servicios() from public, anon, authenticated;

update public.clientes set servicios = array[servicio];
update public.codigos set servicios = array[servicio];
alter table public.clientes alter column servicios set not null;
alter table public.codigos alter column servicios set not null;
create trigger ordena_servicios before insert or update of servicios on public.clientes for each row execute function privado.ordena_servicios();
create trigger ordena_servicios before insert or update of servicios on public.codigos for each row execute function privado.ordena_servicios();
grant update (servicios) on public.clientes to authenticated;
grant insert (servicios) on public.codigos to authenticated;

-- ---------- crear, cambiar y borrar servicios: solo administración ----------
create function public.guardar_servicio(p_clave text, p_nombre text, p_informe boolean, p_activo boolean default true) returns text language plpgsql security definer set search_path = '' as $$
declare k text := p_clave; n text := trim(regexp_replace(coalesce(p_nombre, ''), '\s+', ' ', 'g'));
begin
  if not privado.es_admin() then raise exception 'permiso'; end if;
  if char_length(n) not between 2 and 60 then raise exception 'nombre'; end if;
  if k is null then
    if (select count(*) from public.servicios) >= 40 then raise exception 'muchos'; end if;
    k := 's-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
    insert into public.servicios (servicio, orden, nombre, informe) values (k, (select coalesce(max(orden), 0) + 1 from public.servicios), n, coalesce(p_informe, false));
  else
    update public.servicios set nombre = n, informe = coalesce(p_informe, false) or k in ('embarazo', 'posparto'), activo = coalesce(p_activo, true) where servicio = k;
    if not found then raise exception 'permiso'; end if;
  end if;
  return k;
exception when unique_violation then raise exception 'repetido';
end $$;

create function public.borrar_servicio(p_clave text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not privado.es_admin() or p_clave in ('personal', 'embarazo', 'posparto') then raise exception 'permiso'; end if;
  if exists (select 1 from public.clientes where p_clave = any (servicios)) or exists (select 1 from public.codigos where p_clave = any (servicios)) then raise exception 'en_uso'; end if;
  delete from public.servicios where servicio = p_clave;
end $$;
revoke all on function public.guardar_servicio(text, text, boolean, boolean), public.borrar_servicio(text) from public, anon;
grant execute on function public.guardar_servicio(text, text, boolean, boolean), public.borrar_servicio(text) to authenticated;

drop trigger anota on public.servicios;
create trigger anota after insert or update or delete on public.servicios for each row execute function privado.anota();

-- ---------- alta: los servicios los decide quien crea el código, no quien se registra ----------
create or replace function public.alta_comprobar(p_codigo text, p_origen text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k public.codigos;
begin
  delete from privado.intentos where creado < now() - interval '1 day';
  if (select count(*) from privado.intentos where origen = p_origen and creado > now() - interval '1 hour') >= 25 then return jsonb_build_object('error', 'espera'); end if;
  select * into k from public.codigos where codigo = p_codigo;
  if k.codigo is null or k.usado is not null or k.caduca < now() then
    insert into privado.intentos (origen) values (p_origen);
    return jsonb_build_object('error', case when k.codigo is null then 'no_existe' when k.usado is not null then 'usado' else 'caducado' end);
  end if;
  return jsonb_build_object('para', k.para, 'tipo', k.tipo, 'servicio', k.servicio,
    'servicios', (select jsonb_agg(jsonb_build_object('clave', s.servicio, 'nombre', s.nombre, 'informe', s.informe) order by s.orden) from public.servicios s where s.servicio = any (k.servicios)));
end $$;

create or replace function public.alta_completar(p_usuario uuid, p_codigo text, p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k public.codigos; c public.clientes; otra boolean := coalesce(p->>'quien', 'yo') = 'otra'; ref text[];
  si jsonb := coalesce(p->'si', '[]'); alarma boolean := coalesce((p->>'alarma')::boolean, false); hace_falta boolean;
begin
  update public.codigos set usado = now() where codigo = p_codigo and usado is null and caduca > now() returning * into k;
  if k.codigo is null then raise exception 'codigo'; end if;
  if k.tipo = 'entrenadora' then
    insert into public.perfiles (id, rol, nombre) values (p_usuario, 'entrenadora', left(coalesce(nullif(trim(p->>'nombre'), ''), k.para), 80));
    return jsonb_build_object('rol', 'entrenadora');
  end if;
  if not coalesce((p->>'p1')::boolean, false) or not coalesce((p->>'p2')::boolean, false) then raise exception 'permisos'; end if;
  hace_falta := exists (select 1 from public.servicios s where s.servicio = any (k.servicios) and s.informe) or alarma or coalesce((p->>'informe')::boolean, true);
  select coalesce(array_agg(left(x, 80)), '{}') into ref from jsonb_array_elements_text(coalesce(p->'circunstancias', '[]')) x;
  insert into public.perfiles (id, rol, nombre) values (p_usuario, 'cliente', left(trim(p->>'nombre'), 80));
  insert into public.clientes (usuario_id, nombre, apellidos, lleva, servicios, detalle, modo, en_silla, estado, salud_texto, alarma, notas)
  values (p_usuario,
    left(trim(case when otra then coalesce(nullif(trim(p->>'persona'), ''), p->>'nombre') else p->>'nombre' end), 80),
    case when otra then '' else left(coalesce(trim(p->>'apellidos'), ''), 120) end,
    case when otra then left(trim(p->>'nombre'), 80) end, k.servicios,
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
