create table public.notes (
  id         bigint generated always as identity primary key,
  owner_id   text not null default auth.uid(),
  title      text not null default '' check (char_length(title) <= 200),
  content    text not null default '' check (char_length(content) <= 100000),
  tags       text[] not null default '{}',
  pinned     boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notes_owner_updated_idx on public.notes (owner_id, updated_at desc);

create function public.touch_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;
create trigger notes_touch before update on public.notes
  for each row execute function public.touch_updated_at();

-- Each signed-in user can only see and change their own rows
alter table public.notes enable row level security;
create policy own_select on public.notes for select to authenticated using ((select auth.uid()) = owner_id);
create policy own_insert on public.notes for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy own_update on public.notes for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy own_delete on public.notes for delete to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.notes to authenticated;
