-- Entrenamientos que la entrenadora prepara sin que sean de nadie, para ponérselos después a quien quiera.
create table public.guardados (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo ~ '^[a-z0-9-]{2,40}$'),
  etiqueta text not null default '' check (char_length(etiqueta) <= 60),
  nombre text not null check (char_length(nombre) between 1 and 80),
  ejercicios jsonb not null check (jsonb_typeof(ejercicios) = 'array' and jsonb_array_length(ejercicios) between 1 and 30),
  frase text not null default '' check (char_length(frase) <= 240),
  minutos int not null default 20 check (minutos between 1 and 240),
  creado timestamptz not null default now()
);
comment on column public.guardados.tipo is 'Un servicio (personal, embarazo, posparto…) u «otros», con su etiqueta.';
alter table public.guardados enable row level security;
revoke all on public.guardados from anon, authenticated;
grant all on public.guardados to service_role;
grant select, delete, insert (tipo, etiqueta, nombre, ejercicios, frase, minutos), update (tipo, etiqueta, nombre, ejercicios, frase, minutos) on public.guardados to authenticated;
create policy "entrenadora lleva sus guardados" on public.guardados for all to authenticated using ((select privado.es_entrenadora())) with check ((select privado.es_entrenadora()));
create trigger anota after insert or update or delete on public.guardados for each row execute function privado.anota();
