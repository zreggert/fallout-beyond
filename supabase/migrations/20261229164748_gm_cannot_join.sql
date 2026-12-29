-- The GM runs their campaign and plays all its NPCs, so their own characters
-- don't join it: the roster is only the players.

-- Take out any GM characters that joined their own campaign before this.
update public.characters
set campaign_id = null
from public.campaigns
where characters.campaign_id = campaigns.id
  and characters.owner_id = campaigns.gm_id;

-- join_campaign as before, plus a check that you don't run the campaign.
-- Errors, so the app can tell them apart:
--   P0002: the code is unknown or was replaced
--   P0003: you run this campaign
--   P0001: the character isn't yours, isn't finished, or is already in a campaign
-- (Replacing the function keeps who may call it.)
create or replace function public.join_campaign(p_code text, p_character_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  joined_campaign_id uuid;
  campaign_gm_id uuid;
begin
  select id, gm_id into joined_campaign_id, campaign_gm_id
  from public.campaigns
  where invite_code = p_code;

  if joined_campaign_id is null then
    raise exception 'This invite link is no longer valid' using errcode = 'P0002';
  end if;

  if campaign_gm_id = (select auth.uid()) then
    raise exception 'You run this campaign' using errcode = 'P0003';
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