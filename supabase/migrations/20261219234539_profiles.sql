-- Profiles: one row per user with the public info (name, avatar) the app shows.
-- Created automatically when someone signs up.
create table public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    display_name text,
    avatar_url text,
    created_at timestamptz not null default now()
);

comment on table public.profiles is 'Public profiles for each user, created on signup.';

alter table public.profiles enable row level security;

create policy "Profiles are visible to logged-in users"
    on public.profiles
    for select
    to authenticated
    using (true);

create policy "Users can update their own profile"
    on public.profiles
    for update
    to authenticated
    using ((select auth.uid()) = id)
    with check ((select auth.uid()) = id);

-- Create a profile whenver a new user signs up
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id, display_name, avatar_url)
    values (
        new.id,
        coalesce(
            new.raw_user_meta_data -> 'custom_claims' ->> 'global_name',
            new.raw_user_meta_data ->> 'full_name'
        ),
        new.raw_user_meta_data ->> 'avatar_url'
    );
    return new; 
end;
$$;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- Backfill users who signed up before this migration was added
insert into public.profiles (id, display_name, avatar_url)
select
    id,
    coalesce(
        raw_user_meta_data -> 'custom_claims' ->> 'global_name',
        raw_user_meta_data ->> 'full_name'
    ),  
    raw_user_meta_data ->> 'avatar_url'
from auth.users
on conflict (id) do nothing;
