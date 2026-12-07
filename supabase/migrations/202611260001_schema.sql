-- PetCare: 3 entidades principais; consultas é a entidade associativa da relação N:M.
-- Executar no SQL Editor do Supabase uma única vez.

create table public.veterinarians (
  id uuid primary key references auth.users(id) on delete restrict,
  name text not null check (length(btrim(name)) between 2 and 120),
  email text not null unique,
  specialty text not null default 'Clínica geral',
  role text not null default 'vet' check (role in ('admin', 'vet')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.animals (
  id bigint generated always as identity primary key,
  name text not null check (length(btrim(name)) between 1 and 120),
  species text not null check (species in ('dog', 'cat', 'other')),
  breed text not null default '',
  birth_date date,
  owner_name text not null check (length(btrim(owner_name)) between 2 and 120),
  owner_phone text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table public.consultations (
  id bigint generated always as identity primary key,
  veterinarian_id uuid not null references public.veterinarians(id) on delete restrict,
  animal_id bigint not null references public.animals(id) on delete restrict,
  scheduled_at timestamptz not null,
  reason text not null check (length(btrim(reason)) between 2 and 300),
  diagnosis text not null default '',
  status text not null default 'scheduled'
    check (status in ('scheduled', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index consultations_veterinarian_idx on public.consultations(veterinarian_id);
create index consultations_animal_idx on public.consultations(animal_id);
create index consultations_scheduled_idx on public.consultations(scheduled_at);
create index animals_name_idx on public.animals(name);

comment on table public.consultations is 'Associação N:M entre Veterinarian e Animal; cada linha é uma consulta.';
