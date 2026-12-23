-- Frase que la entrenadora escribe para que el cliente la vea al terminar la sesión.
alter table public.planes add column frase text not null default '' check (char_length(frase) <= 240);
grant insert (frase) on public.planes to authenticated;
