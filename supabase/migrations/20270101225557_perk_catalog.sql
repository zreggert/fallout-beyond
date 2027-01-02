-- Perks join the shared list, so players can pick one instead of typing it.
alter table public.catalog_entries
    drop constraint catalog_entries_kind_check;

alter table public.catalog_entries
    add constraint catalog_entries_kind_check
    check (kind in ('weapons', 'armor', 'items', 'ammo', 'perks'));

-- Players share gear as they add it, but the perk list is filled in once by the admin.
-- Without this, anyone signed in could add perks through the API.
alter policy "Logged-in users can share entries"
    on public.catalog_entries
    with check ((select auth.uid()) = created_by and kind <> 'perks');