-- NPCs: stat blocks a GM keeps in their own library and reuses across
-- campaigns. The stat block is stored whole in data (shaped by npc.schema.ts);
-- name, kind, tier and level are copied out of it automatically so lists can
-- sort and filter on them, and so they can never disagree with the stat block.
create table public.npcs (
  id uuid primary key default gen_random_uuid(),
  gm_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  data jsonb not null,
  name text generated always as (data ->> 'name') stored
    check (char_length(name) between 1 and 100),
  kind text generated always as (data ->> 'kind') stored
    check (kind in ('creature', 'character')),
  tier text generated always as (data ->> 'tier') stored,
  level integer generated always as ((data ->> 'level')::integer) stored
    check (level between 1 and 50),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Creatures are Normal, Mighty or Legendary; characters Normal, Notable or Major.
  check (
    (kind = 'creature' and tier in ('normal', 'mighty', 'legendary'))
    or (kind = 'character' and tier in ('normal', 'notable', 'major'))
  )
);

-- "My NPCs" is asked on every library page.
create index npcs_gm_id_idx on public.npcs (gm_id);

create trigger npcs_set_updated_at
  before update on public.npcs
  for each row execute function public.set_updated_at();

-- Only the GM who made an NPC can see or change it. Players never see the
-- library, even for NPCs in their campaign.
alter table public.npcs enable row level security;

create policy "GMs can view their NPCs"
  on public.npcs
  for select
  to authenticated
  using (gm_id = (select auth.uid()));

create policy "GMs can create their NPCs"
  on public.npcs
  for insert
  to authenticated
  with check (gm_id = (select auth.uid()));

create policy "GMs can update their NPCs"
  on public.npcs
  for update
  to authenticated
  using (gm_id = (select auth.uid()))
  with check (gm_id = (select auth.uid()));

create policy "GMs can delete their NPCs"
  on public.npcs
  for delete
  to authenticated
  using (gm_id = (select auth.uid()));

-- The bestiary: stat blocks GMs share with each other, like the gear catalog.
-- Any GM can copy an entry into their own library; the copy is theirs to
-- change, and the shared entry stays as it was.
create table public.bestiary_entries (
  id uuid primary key default gen_random_uuid(),
  -- If the sharer's account goes, their entries stay for everyone else.
  shared_by uuid default auth.uid() references public.profiles (id) on delete set null,
  data jsonb not null,
  name text generated always as (data ->> 'name') stored
    check (char_length(name) between 1 and 100),
  -- lower-case name, so "Raider" and "raider" count as the same
  name_key text generated always as (lower(data ->> 'name')) stored,
  kind text generated always as (data ->> 'kind') stored
    check (kind in ('creature', 'character')),
  tier text generated always as (data ->> 'tier') stored,
  level integer generated always as ((data ->> 'level')::integer) stored
    check (level between 1 and 50),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (kind = 'creature' and tier in ('normal', 'mighty', 'legendary'))
    or (kind = 'character' and tier in ('normal', 'notable', 'major'))
  ),
  unique (kind, name_key)
);

create index bestiary_entries_shared_by_idx on public.bestiary_entries (shared_by);

create trigger bestiary_entries_set_updated_at
  before update on public.bestiary_entries
  for each row execute function public.set_updated_at();

-- Everyone signed in can read the bestiary; only the GM who shared an entry
-- can fix or remove it.
alter table public.bestiary_entries enable row level security;

create policy "Logged-in users can see the bestiary"
  on public.bestiary_entries
  for select
  to authenticated
  using (true);

create policy "Logged-in users can share entries"
  on public.bestiary_entries
  for insert
  to authenticated
  with check (shared_by = (select auth.uid()));

create policy "Sharers can update their entries"
  on public.bestiary_entries
  for update
  to authenticated
  using (shared_by = (select auth.uid()))
  with check (shared_by = (select auth.uid()));

create policy "Sharers can delete their entries"
  on public.bestiary_entries
  for delete
  to authenticated
  using (shared_by = (select auth.uid()));

-- Categories the GM makes up for a campaign's NPCs, like "Megaton" or
-- "Brotherhood". Deleting the campaign deletes its categories.
create table public.npc_categories (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 50),
  name_key text generated always as (lower(name)) stored,
  created_at timestamptz not null default now(),
  unique (campaign_id, name_key),
  -- Lets campaign_npcs check that a category belongs to the same campaign.
  unique (campaign_id, id)
);

alter table public.npc_categories enable row level security;

create policy "GMs can manage their campaign's categories"
  on public.npc_categories
  for all
  to authenticated
  using (public.is_campaign_gm(campaign_id))
  with check (public.is_campaign_gm(campaign_id));

-- An NPC from the GM's library, added to one of their campaigns. The same NPC
-- can be in several campaigns, with a different category, essential flag and
-- reaction in each. Deleting the NPC or the campaign removes the row.
create table public.campaign_npcs (
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  npc_id uuid not null references public.npcs (id) on delete cascade,
  category_id uuid,
  -- Essential NPCs have a significant role in the story; they're listed first.
  essential boolean not null default false,
  -- How the NPC feels about the party. Null until the GM decides.
  reaction text check (reaction in ('ally', 'enemy', 'bystander')),
  created_at timestamptz not null default now(),
  primary key (campaign_id, npc_id),
  -- The category must be one of this campaign's. Deleting the category leaves
  -- the NPC in the campaign, uncategorised.
  foreign key (campaign_id, category_id)
    references public.npc_categories (campaign_id, id)
    on delete set null (category_id)
);

-- The primary key covers lookups by campaign; these cover the other keys.
create index campaign_npcs_npc_id_idx on public.campaign_npcs (npc_id);
create index campaign_npcs_category_idx on public.campaign_npcs (campaign_id, category_id);

-- Only the campaign's GM, and only with NPCs from their own library. (The
-- npcs policies already hide other GMs' NPCs, so the exists finds only theirs.)
alter table public.campaign_npcs enable row level security;

create policy "GMs can manage their campaign's NPCs"
  on public.campaign_npcs
  for all
  to authenticated
  using (public.is_campaign_gm(campaign_id))
  with check (
    public.is_campaign_gm(campaign_id)
    and exists (select 1 from public.npcs where npcs.id = npc_id)
  );