-- A revision number on each character that goes up by 1 on every update.
-- Edits say which revision they were based on, so two people's edits
-- can't overwrite each other (see apply_character_edit below).
alter table public.characters
  add column revision integer not null default 0;

create function public.bump_revision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.revision = old.revision + 1;
  return new;
end;
$$;

create trigger characters_bump_revision
  before update on public.characters
  for each row execute function public.bump_revision();

-- A history of every change made to a character sheet after creation.
-- A change is a GM edit when actor_id isn't the character's owner.
create table public.character_events (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  type text not null,
  path text not null,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz not null default now()
);

-- "This character's newest events" is the main question asked of this table.
create index character_events_character_id_created_at_idx
  on public.character_events (character_id, created_at desc);

-- Row Level Security. There are no update or delete policies on purpose:
-- history is never changed, so those actions are always blocked.
alter table public.character_events enable row level security;

create policy "Owners can view their characters' events"
  on public.character_events
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.characters
      where characters.id = character_events.character_id
        and characters.owner_id = (select auth.uid())
    )
  );

create policy "Owners can record events on their characters"
  on public.character_events
  for insert
  to authenticated
  with check (
    actor_id = (select auth.uid())
    and exists (
      select 1
      from public.characters
      where characters.id = character_events.character_id
        and characters.owner_id = (select auth.uid())
    )
  );

-- Saves a sheet change and records it in one transaction: both happen or neither does.
-- The update only matches if the character hasn't changed since it was loaded
-- (its revision is the same), so two people's edits can't overwrite each other.
-- Returns the updated character, or no rows if nothing matched.
create function public.apply_character_edit(
  p_character_id uuid,
  p_expected_revision integer,
  p_sheet jsonb,
  p_level integer,
  p_xp integer,
  p_event_type text,
  p_event_path text,
  p_old_value jsonb,
  p_new_value jsonb
)
returns setof public.characters
language plpgsql
security invoker
set search_path = ''
as $$
declare
  updated_character public.characters;
begin
  update public.characters
  set sheet = p_sheet,
      level = p_level,
      xp = p_xp
  where id = p_character_id
    and revision = p_expected_revision
  returning * into updated_character;

  -- No match: someone saved in between, the character doesn't exist,
  -- or RLS hid it because it isn't yours.
  if not found then
    return;
  end if;

  insert into public.character_events
    (character_id, actor_id, type, path, old_value, new_value)
  values
    (p_character_id, (select auth.uid()), p_event_type, p_event_path, p_old_value, p_new_value);

  return next updated_character;
end;
$$;

-- Only logged-in users can call it. Postgres lets everyone run new functions by default.
revoke execute on function public.apply_character_edit from public, anon;
grant execute on function public.apply_character_edit to authenticated;