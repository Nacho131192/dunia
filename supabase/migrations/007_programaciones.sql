-- Calendario: cada entrenamiento tiene su día. El contenido vive en «planes»; aquí se dice qué plan toca cada fecha.
-- Lo pasado y lo ya hecho no se cambia: es el registro de la entrenadora.
create function privado.hoy() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Europe/Madrid')::date $$;
revoke all on function privado.hoy() from public, anon;
grant execute on function privado.hoy() to authenticated, service_role;

create table public.programa (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  plan_id uuid not null references public.planes (id) on delete cascade,
  fecha date not null,
  creado timestamptz not null default now(),
  unique (cliente_id, fecha)
);
create index programa_fecha on public.programa (fecha);
create index programa_plan on public.programa (plan_id);
alter table public.programa enable row level security;
revoke all on public.programa from anon, authenticated;
grant all on public.programa to service_role;
grant select, delete on public.programa to authenticated;
create policy "ver programa" on public.programa for select to authenticated using (cliente_id = (select privado.mi_cliente()) or (select privado.es_entrenadora()));
create policy "entrenadora quita lo que no ha pasado" on public.programa for delete to authenticated
  using ((select privado.es_entrenadora()) and fecha >= (select privado.hoy()) and not exists (select 1 from public.informes i where i.cliente_id = programa.cliente_id and i.fecha = programa.fecha));

-- Programar: guarda la sesión y la pone en los días elegidos, todos de una misma semana. O todo o nada.
create function public.programar(p_cliente uuid, p_fechas date[], p_nombre text, p_ejercicios jsonb, p_nota text, p_frase text, p_minutos int) returns uuid language plpgsql security definer set search_path = '' as $$
declare h date := privado.hoy(); f date[]; pl uuid; c public.clientes;
begin
  if not privado.es_entrenadora() then raise exception 'permiso'; end if;
  select * into c from public.clientes where id = p_cliente;
  if c.id is null or c.estado <> 'activa' then raise exception 'ficha'; end if;
  select array_agg(distinct x order by x) into f from unnest(p_fechas) x where x is not null;
  if f is null or f[1] < h or f[cardinality(f)] > h + 370 then raise exception 'fechas'; end if;
  if date_trunc('week', f[1]::timestamp) <> date_trunc('week', f[cardinality(f)]::timestamp) then raise exception 'semana'; end if;
  if exists (select 1 from public.informes where cliente_id = p_cliente and fecha = any (f)) then raise exception 'hecho'; end if;
  insert into public.planes (cliente_id, nombre, ejercicios, nota, frase, minutos, dias)
  values (p_cliente, trim(p_nombre), p_ejercicios, left(trim(coalesce(p_nota, '')), 1500), left(trim(coalesce(p_frase, '')), 240), p_minutos, (select array_agg(extract(isodow from x)::int order by x) from unnest(f) x))
  returning id into pl;
  insert into public.programa (cliente_id, plan_id, fecha) select p_cliente, pl, x from unnest(f) x
  on conflict (cliente_id, fecha) do update set plan_id = excluded.plan_id, creado = now();
  if trim(coalesce(p_nota, '')) <> '' and not c.ejemplo then insert into public.mensajes (cliente_id, de, texto) values (p_cliente, 'entrenadora', left(trim(p_nota), 1500)); end if;
  update public.avisos set atendido = now() where cliente_id = p_cliente and atendido is null and tipo <> 'mensaje';
  return pl;
end $$;

-- El cliente puede cambiar de día un entrenamiento suyo, dentro de la semana en curso
create function public.mover_entreno(p_id uuid, p_fecha date) returns void language plpgsql security definer set search_path = '' as $$
declare c uuid := privado.mi_cliente(); h date := privado.hoy(); r public.programa;
begin
  select * into r from public.programa where id = p_id and cliente_id = c;
  if r.id is null then raise exception 'permiso'; end if;
  if p_fecha is null or p_fecha < h or r.fecha < h or date_trunc('week', p_fecha::timestamp) <> date_trunc('week', h::timestamp) or date_trunc('week', r.fecha::timestamp) <> date_trunc('week', h::timestamp) then raise exception 'fechas'; end if;
  if exists (select 1 from public.informes where cliente_id = c and fecha = r.fecha) then raise exception 'hecho'; end if;
  if exists (select 1 from public.programa where cliente_id = c and fecha = p_fecha) then raise exception 'ocupado'; end if;
  update public.programa set fecha = p_fecha where id = p_id;
end $$;
revoke all on function public.programar(uuid, date[], text, jsonb, text, text, int), public.mover_entreno(uuid, date) from public, anon;
grant execute on function public.programar(uuid, date[], text, jsonb, text, text, int), public.mover_entreno(uuid, date) to authenticated;

create trigger anota after update or delete on public.programa for each row execute function privado.anota();

-- Pasa al calendario lo que ya había: esta semana según los días del plan y los días con informe.
-- A las personas de ejemplo se les pone también la semana que viene.
with ult as (select distinct on (cliente_id) id, cliente_id, dias from public.planes order by cliente_id, creado desc),
  sem as (select date_trunc('week', privado.hoy()::timestamp)::date as l)
insert into public.programa (cliente_id, plan_id, fecha)
select u.cliente_id, u.id, sem.l + d - 1 from ult u, sem, unnest(u.dias) d
union
select i.cliente_id, u.id, i.fecha from public.informes i join ult u on u.cliente_id = i.cliente_id
union
select u.cliente_id, u.id, sem.l + 6 + d from ult u join public.clientes c on c.id = u.cliente_id and c.ejemplo, sem, unnest(u.dias) d
on conflict (cliente_id, fecha) do nothing;
