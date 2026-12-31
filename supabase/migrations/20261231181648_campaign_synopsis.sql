-- The GM's synopsis of the campaign's plot, shown on its Overview tab to the GM
-- and every player in it. Optional, so it starts empty. Only the GM can change it:
-- the existing policies let members read campaigns and only the GM update them.
alter table public.campaigns
    add column synopsis text not null default ''
        check (char_length(synopsis) <= 5000);