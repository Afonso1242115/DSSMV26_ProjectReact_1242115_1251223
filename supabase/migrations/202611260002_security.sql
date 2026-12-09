-- Segurança: a API REST só permite acesso a contas de veterinários ativos.
-- Executar DEPOIS de 202611260001_schema.sql.
-- As funções SECURITY DEFINER são criadas pelo administrador SQL (postgres)
-- e consultam apenas dados de autorização. Evitam recursão de políticas RLS.

create or replace function public.is_active_vet()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.veterinarians v
    where v.id = (select auth.uid()) and v.active = true
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.veterinarians v
    where v.id = (select auth.uid()) and v.active = true and v.role = 'admin'
  );
$$;

revoke all on function public.is_active_vet() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_active_vet() to authenticated;
grant execute on function public.is_admin() to authenticated;

grant usage on schema public to authenticated;

alter table public.veterinarians enable row level security;
alter table public.animals enable row level security;
alter table public.consultations enable row level security;

-- Impede acessos de visitantes anónimos e limita updates a nome/especialidade.
-- Ninguém pode promover-se a admin através de uma chamada REST.
revoke all on table public.veterinarians from anon, authenticated;
revoke all on table public.animals from anon, authenticated;
revoke all on table public.consultations from anon, authenticated;

grant select on public.veterinarians to authenticated;
grant update (name, specialty) on public.veterinarians to authenticated;
grant select, insert, update, delete on public.animals to authenticated;
grant select, insert, update, delete on public.consultations to authenticated;

grant usage, select on sequence public.animals_id_seq to authenticated;
grant usage, select on sequence public.consultations_id_seq to authenticated;

create policy "active veterinarians read the team"
  on public.veterinarians for select to authenticated
  using ((select public.is_active_vet()));

create policy "veterinarians edit their own profile"
  on public.veterinarians for update to authenticated
  using (id = (select auth.uid()) and (select public.is_active_vet()))
  with check (id = (select auth.uid()) and (select public.is_active_vet()));

create policy "active veterinarians read animals"
  on public.animals for select to authenticated
  using ((select public.is_active_vet()));
create policy "active veterinarians create animals"
  on public.animals for insert to authenticated
  with check ((select public.is_active_vet()));
create policy "active veterinarians update animals"
  on public.animals for update to authenticated
  using ((select public.is_active_vet()))
  with check ((select public.is_active_vet()));
create policy "active veterinarians delete animals"
  on public.animals for delete to authenticated
  using ((select public.is_active_vet()));

create policy "active veterinarians read consultations"
  on public.consultations for select to authenticated
  using ((select public.is_active_vet()));
create policy "vet creates own consultations or admin any"
  on public.consultations for insert to authenticated
  with check (
    (select public.is_active_vet()) and
    (veterinarian_id = (select auth.uid()) or (select public.is_admin())) and
    exists (select 1 from public.veterinarians v where v.id = veterinarian_id and v.active)
  );
create policy "vet updates own consultations or admin any"
  on public.consultations for update to authenticated
  using ((select public.is_active_vet()) and
         (veterinarian_id = (select auth.uid()) or (select public.is_admin())))
  with check ((select public.is_active_vet()) and
              (veterinarian_id = (select auth.uid()) or (select public.is_admin())) and
              exists (select 1 from public.veterinarians v where v.id = veterinarian_id and v.active));
create policy "vet deletes own consultations or admin any"
  on public.consultations for delete to authenticated
  using ((select public.is_active_vet()) and
         (veterinarian_id = (select auth.uid()) or (select public.is_admin())));
