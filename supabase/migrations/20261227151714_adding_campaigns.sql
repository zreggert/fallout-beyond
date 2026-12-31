-- Campaigns: a game run by one GM, which players join with one of their
-- characters. The person who creates a campaign is its GM.
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  gm_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  -- The secret part of the invite link. Making a new one stops the old link working.
  invite_code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now()
);

-- "Campaigns I run" is asked on every Campaigns page.
create index campaigns_gm_id_idx on public.campaigns (gm_id);

-- A character is in at most one campaign. Deleting the campaign frees its characters.
alter table public.characters
  add column campaign_id uuid references public.campaigns (id) on delete set null;

create index characters_campaign_id_idx on public.characters (campaign_id);

-- Players may leave a campaign (set campaign_id back to null) with a normal
-- update, but may only join one through join_campaign below, which checks the
-- invite code. Without this, the owner's update policy would let anyone put
-- their character into any campaign whose id they knew.
-- Inside join_campaign (security definer) current_user is the function's
-- owner, not the signed-in role, so its update passes.
create function public.guard_campaign_join()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.campaign_id is not null
    and (tg_op = 'INSERT' or new.campaign_id is distinct from old.campaign_id)
    and current_user in ('authenticated', 'anon')
  then
    raise exception 'Join a campaign with its invite link' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger characters_guard_campaign_join
  before insert or update of campaign_id on public.characters
  for each row execute function public.guard_campaign_join();

-- Helpers for the policies below. The campaigns policy looks at characters and
-- the characters policy looks at campaigns; asked directly, each would run the
-- other's policy and Postgres would stop with "infinite recursion". As
-- security definer functions they read the tables without policies, and they
-- only answer about the signed-in user.
create function public.is_campaign_gm(p_campaign_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.campaigns
    where id = p_campaign_id
      and gm_id = (select auth.uid())
  );
$$;

create function public.is_campaign_member(p_campaign_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.characters
    where campaign_id = p_campaign_id
      and owner_id = (select auth.uid())
  );
$$;

-- Row Level Security for campaigns: the GM can do everything; players with a
-- character in the campaign can see it.
alter table public.campaigns enable row level security;

create policy "GMs and members can view campaigns"
  on public.campaigns
  for select
  to authenticated
  using (gm_id = (select auth.uid()) or public.is_campaign_member(id));

create policy "Users can create campaigns they run"
  on public.campaigns
  for insert
  to authenticated
  with check (gm_id = (select auth.uid()));

create policy "GMs can update their campaigns"
  on public.campaigns
  for update
  to authenticated
  using (gm_id = (select auth.uid()))
  with check (gm_id = (select auth.uid()));

create policy "GMs can delete their campaigns"
  on public.campaigns
  for delete
  to authenticated
  using (gm_id = (select auth.uid()));

-- The GM can read (not change) every character in their campaigns.
create policy "GMs can view characters in their campaigns"
  on public.characters
  for select
  to authenticated
  using (public.is_campaign_gm(campaign_id));

-- The join page: which campaign an invite code belongs to, and who runs it,
-- before the player has joined (so the policies above don't let them see it yet).
-- Returns no rows for an unknown or replaced code.
create function public.campaign_by_invite(p_code text)
returns table (id uuid, name text, gm_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select campaigns.id, campaigns.name, profiles.display_name
  from public.campaigns
  join public.profiles on profiles.id = campaigns.gm_id
  where campaigns.invite_code = p_code;
$$;

-- Puts one of your finished characters into the campaign the code belongs to.
-- Returns the campaign's id. Errors, so the app can tell them apart:
--   P0002: the code is unknown or was replaced
--   P0001: the character isn't yours, isn't finished, or is already in a campaign
create function public.join_campaign(p_code text, p_character_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  joined_campaign_id uuid;
begin
  select id into joined_campaign_id
  from public.campaigns
  where invite_code = p_code;

  if joined_campaign_id is null then
    raise exception 'This invite link is no longer valid' using errcode = 'P0002';
  end if;

  update public.characters
  set campaign_id = joined_campaign_id
  where id = p_character_id
    and owner_id = (select auth.uid())
    and creation_complete
    and campaign_id is null;

  if not found then
    raise exception 'That character can''t join this campaign' using errcode = 'P0001';
  end if;

  return joined_campaign_id;
end;
$$;

-- The party list: each character's name, origin and level, and its player.
-- Members see this without seeing each other's sheets, which a row policy
-- can't do (it shows whole rows). Only the GM and members get rows.
create function public.campaign_roster(p_campaign_id uuid)
returns table (
  character_id uuid,
  character_name text,
  origin text,
  level integer,
  owner_id uuid,
  player_name text
)
language sql
stable
security definer
set search_path = ''
as $$
  select characters.id, characters.name, characters.origin, characters.level,
    characters.owner_id, profiles.display_name
  from public.characters
  join public.profiles on profiles.id = characters.owner_id
  where characters.campaign_id = p_campaign_id
    and (public.is_campaign_gm(p_campaign_id) or public.is_campaign_member(p_campaign_id))
  order by characters.name;
$$;

-- The GM removes a character from their campaign. (Players leave by setting
-- their own character's campaign_id to null.) Errors with P0001 if the
-- character isn't in a campaign this user runs.
create function public.remove_from_campaign(p_character_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.characters
  set campaign_id = null
  where id = p_character_id
    and public.is_campaign_gm(campaign_id);

  if not found then
    raise exception 'That character isn''t in a campaign you run' using errcode = 'P0001';
  end if;
end;
$$;

-- Only signed-in users may call the functions. Postgres lets everyone call new
-- functions unless told otherwise.
revoke execute on function public.is_campaign_gm(uuid) from public, anon;
revoke execute on function public.is_campaign_member(uuid) from public, anon;
revoke execute on function public.campaign_by_invite(text) from public, anon;
revoke execute on function public.join_campaign(text, uuid) from public, anon;
revoke execute on function public.campaign_roster(uuid) from public, anon;
revoke execute on function public.remove_from_campaign(uuid) from public, anon;
grant execute on function public.is_campaign_gm(uuid) to authenticated;
grant execute on function public.is_campaign_member(uuid) to authenticated;
grant execute on function public.campaign_by_invite(text) to authenticated;
grant execute on function public.join_campaign(text, uuid) to authenticated;
grant execute on function public.campaign_roster(uuid) to authenticated;
grant execute on function public.remove_from_campaign(uuid) to authenticated;
