create table public.characters (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  origin text,
  level integer not null default 1 check (level >= 1),
  xp integer not null default 0 check (xp >= 0),
  creation_step integer not null default 0,
  creation_complete boolean not null default false,
  sheet jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index characters_owner_id_idx on public.characters (owner_id);

-- Keep updated_at current. Written generically so other tables can reuse it.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger characters_set_updated_at
  before update on public.characters
  for each row execute function public.set_updated_at();

-- Row Level Security: for now, owners can do everything with their own characters.
alter table public.characters enable row level security;

create policy "Owners can view their characters"
  on public.characters
  for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Owners can create their characters"
  on public.characters
  for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Owners can update their characters"
  on public.characters
  for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Owners can delete their characters"
  on public.characters
  for delete
  to authenticated
  using ((select auth.uid()) = owner_id);