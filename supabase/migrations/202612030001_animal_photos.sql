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

-- O servidor escolhe um nome novo para cada envio.
create function public.reserve_animal_photo()
returns text language plpgsql security definer set search_path = '' as $$
declare
  new_path text := gen_random_uuid()::text || '.jpg';
begin
  if not public.is_active_vet() then
    raise exception 'É necessária uma conta ativa na clínica.';
  end if;
  insert into petcare_private.photo_uploads (path, created_by)
  values (new_path, auth.uid());
  return new_path;
end;
$$;
revoke all on function public.reserve_animal_photo() from public;
grant execute on function public.reserve_animal_photo() to authenticated;

-- Só o autor pode enviar o ficheiro correspondente a uma reserva recente.
create function petcare_private.can_upload_photo(object_name text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from petcare_private.photo_uploads
    where path = object_name and created_by = auth.uid() and state = 'pending'
      and created_at > now() - interval '1 hour');
$$;
revoke all on function petcare_private.can_upload_photo(text) from public;
grant execute on function petcare_private.can_upload_photo(text) to authenticated;

create policy "clinic reads private animal photos" on storage.objects
  for select to authenticated using (bucket_id = 'animal-photos' and (select public.is_active_vet()));
create policy "vet uploads a reserved photo" on storage.objects
  for insert to authenticated with check (bucket_id = 'animal-photos'
    and (select public.is_active_vet()) and petcare_private.can_upload_photo(name));

-- A troca de fotografia e a alteração da ficha fazem parte da mesma transação.
create function petcare_private.sync_animal_photo()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if new.photo_path is not distinct from old.photo_path then return null; end if;
  end if;
  if tg_op <> 'DELETE' then
    if new.photo_path is not null then
      update petcare_private.photo_uploads set state = 'attached'
      where path = new.photo_path and state = 'pending' and created_by = auth.uid()
        and created_at > now() - interval '1 hour'
        and exists (select 1 from storage.objects
                    where bucket_id = 'animal-photos' and name = new.photo_path);
      if not found then raise exception 'A fotografia já não está disponível. Volta a escolhê-la.'; end if;
    end if;
  end if;
  if tg_op <> 'INSERT' then
    update petcare_private.photo_uploads set state = 'retired' where path = old.photo_path;
  end if;
  return null;
end;
$$;
revoke all on function petcare_private.sync_animal_photo() from public;
create trigger sync_animal_photo after insert or update of photo_path or delete
on public.animals for each row execute function petcare_private.sync_animal_photo();

-- A app pede ao Storage para apagar apenas os ficheiros desta lista.
create function public.unused_animal_photos()
returns setof text language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_active_vet() then raise exception 'É necessária uma conta ativa.'; end if;
  update petcare_private.photo_uploads set state = 'retired'
    where state = 'pending' and created_at <= now() - interval '1 hour';
  delete from petcare_private.photo_uploads p where p.state = 'retired'
    and not exists (select 1 from storage.objects o where o.bucket_id = 'animal-photos' and o.name = p.path);
  return query select path from petcare_private.photo_uploads where state = 'retired'
    order by created_at, path limit 50;
end;
$$;
revoke all on function public.unused_animal_photos() from public;
grant execute on function public.unused_animal_photos() to authenticated;

create function petcare_private.is_retired_photo(object_name text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from petcare_private.photo_uploads where path = object_name and state = 'retired');
$$;
revoke all on function petcare_private.is_retired_photo(text) from public;
grant execute on function petcare_private.is_retired_photo(text) to authenticated;

create policy "clinic removes retired photos" on storage.objects
  for delete to authenticated using (bucket_id = 'animal-photos'
    and (select public.is_active_vet()) and petcare_private.is_retired_photo(name));
