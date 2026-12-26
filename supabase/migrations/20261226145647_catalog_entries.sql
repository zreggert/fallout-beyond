create table public.catalog_entries (
    id uuid primary key default gen_random_uuid(),
    kind text not null check (kind in ('weapons', 'armor', 'items', 'ammo')),
    name text not null check (char_length(name) between 1 and 200),
    -- lower-case name, so "Laser Pistol" and "laser pistol" count as the same
    name_key text generated always as (lower(name)) stored,
    data jsonb not null,
    created_by uuid not null default auth.uid() references public.profiles (id),
    created_at timestamptz not null default now(),
    unique (kind, name_key)
);

alter table public.catalog_entries enable row level security;

create policy "Logged-in users can see the shared list"
    on public.catalog_entries for select to authenticated using (true);

create policy "Logged-in users can share entries"
    on public.catalog_entries for insert to authenticated
    with check ((select auth.uid()) = created_by);
-- No update or delete policies: only the admin, through the dashboard.
