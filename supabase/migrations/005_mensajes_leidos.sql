-- Hasta cuándo ha leído cada cliente sus mensajes, para avisarle de los nuevos.
-- Lo de la entrenadora no hace falta: ya lo llevan los avisos de tipo «mensaje».
create table public.lecturas (
  cliente_id uuid primary key references public.clientes (id) on delete cascade,
  visto timestamptz not null default now()
);
alter table public.lecturas enable row level security;
revoke all on public.lecturas from anon, authenticated;
grant all on public.lecturas to service_role;
grant select on public.lecturas to authenticated;
create policy "ver mi lectura" on public.lecturas for select to authenticated using (cliente_id = (select privado.mi_cliente()));

create function public.mensajes_leidos() returns void language plpgsql security definer set search_path = '' as $$
declare c uuid := privado.mi_cliente();
begin
  if c is null then return; end if;
  insert into public.lecturas (cliente_id, visto) values (c, now()) on conflict (cliente_id) do update set visto = excluded.visto;
end $$;
revoke all on function public.mensajes_leidos() from public, anon;
grant execute on function public.mensajes_leidos() to authenticated;
