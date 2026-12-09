-- Todas as fichas existentes continuam válidas com a fotografia a NULL.
create schema if not exists petcare_private;
revoke all on schema petcare_private from public;
grant usage on schema petcare_private to authenticated;

create table petcare_private.photo_uploads (
  path text primary key,
  created_by uuid not null,
  created_at timestamptz not null default now(),
  state text not null default 'pending' check (state in ('pending', 'attached', 'retired'))
);
revoke all on petcare_private.photo_uploads from public, anon, authenticated;

alter table public.animals
  add column photo_path text unique references petcare_private.photo_uploads(path),
  add column client_request_id uuid unique;

-- O mesmo limite de 5 MiB é verificado no telemóvel antes do envio.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('animal-photos', 'animal-photos', false, 5242880, array['image/jpeg'])
on conflict (id) do update set public = false,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
