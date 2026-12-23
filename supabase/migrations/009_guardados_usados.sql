-- De qué entrenamiento guardado sale cada plan, para saber cuáles están todavía sin asignar.
alter table public.planes add column guardado_id uuid references public.guardados (id) on delete set null;
create index planes_guardado on public.planes (guardado_id) where guardado_id is not null;

drop function public.programar(uuid, date[], text, jsonb, text, text, int);
create function public.programar(p_cliente uuid, p_fechas date[], p_nombre text, p_ejercicios jsonb, p_nota text, p_frase text, p_minutos int, p_guardado uuid default null) returns uuid language plpgsql security definer set search_path = '' as $$
declare h date := privado.hoy(); f date[]; pl uuid; c public.clientes;
begin
  if not privado.es_entrenadora() then raise exception 'permiso'; end if;
  select * into c from public.clientes where id = p_cliente;
  if c.id is null or c.estado <> 'activa' then raise exception 'ficha'; end if;
  select array_agg(distinct x order by x) into f from unnest(p_fechas) x where x is not null;
  if f is null or f[1] < h or f[cardinality(f)] > h + 370 then raise exception 'fechas'; end if;
  if date_trunc('week', f[1]::timestamp) <> date_trunc('week', f[cardinality(f)]::timestamp) then raise exception 'semana'; end if;
  if exists (select 1 from public.informes where cliente_id = p_cliente and fecha = any (f)) then raise exception 'hecho'; end if;
  insert into public.planes (cliente_id, nombre, ejercicios, nota, frase, minutos, guardado_id, dias)
  values (p_cliente, trim(p_nombre), p_ejercicios, left(trim(coalesce(p_nota, '')), 1500), left(trim(coalesce(p_frase, '')), 240), p_minutos,
    (select g.id from public.guardados g where g.id = p_guardado), (select array_agg(extract(isodow from x)::int order by x) from unnest(f) x))
  returning id into pl;
  insert into public.programa (cliente_id, plan_id, fecha) select p_cliente, pl, x from unnest(f) x
  on conflict (cliente_id, fecha) do update set plan_id = excluded.plan_id, creado = now();
  if trim(coalesce(p_nota, '')) <> '' and not c.ejemplo then insert into public.mensajes (cliente_id, de, texto) values (p_cliente, 'entrenadora', left(trim(p_nota), 1500)); end if;
  update public.avisos set atendido = now() where cliente_id = p_cliente and atendido is null and tipo <> 'mensaje';
  return pl;
end $$;
revoke all on function public.programar(uuid, date[], text, jsonb, text, text, int, uuid) from public, anon;
grant execute on function public.programar(uuid, date[], text, jsonb, text, text, int, uuid) to authenticated;
