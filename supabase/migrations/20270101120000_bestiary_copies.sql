-- Which GMs have copied each bestiary entry into their NPCs, to credit the GMs
-- whose NPCs others find useful. A GM counts once per entry, however many times
-- they copy it, and copying your own entry doesn't count. Removing an entry
-- removes its copies' rows, though not the NPCs copied from it.
create table public.bestiary_copies (
  entry_id uuid not null references public.bestiary_entries (id) on delete cascade,
  copied_by uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (entry_id, copied_by)
);

create index bestiary_copies_copied_by_idx on public.bestiary_copies (copied_by);

-- Everyone signed in can see the copies, for the counts in the bestiary. A GM
-- can only add a row for themselves, for someone else's entry. Nobody can change
-- or delete one, so a count only goes up.
alter table public.bestiary_copies enable row level security;

create policy "Logged-in users can see bestiary copies"
  on public.bestiary_copies
  for select
  to authenticated
  using (true);

create policy "GMs can record copying someone else's entry"
  on public.bestiary_copies
  for insert
  to authenticated
  with check (
    copied_by = (select auth.uid())
    and not exists (
      select 1
      from public.bestiary_entries
      where bestiary_entries.id = entry_id
        and bestiary_entries.shared_by = (select auth.uid())
    )
  );
