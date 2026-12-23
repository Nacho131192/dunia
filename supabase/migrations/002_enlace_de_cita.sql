-- Postgres no admite repeticiones de más de 255 en una expresión regular
alter table public.citas drop constraint citas_enlace_check;
alter table public.citas add constraint citas_enlace_check check (enlace is null or (enlace ~ '^https://[^[:space:]]+$' and char_length(enlace) between 12 and 400));
