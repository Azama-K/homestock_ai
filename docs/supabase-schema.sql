-- HomeStock AI Supabase schema
-- Apply this file in the Supabase SQL editor after creating the project.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.household_members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null,
  category text not null default '',
  unit text not null default '個',
  usual_price numeric(12, 2) not null default 0 check (usual_price >= 0),
  purchase_place text not null default '',
  memo text not null default '',
  current_stock numeric(12, 2) check (current_stock is null or current_stock >= 0),
  use_stock_management boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.purchase_histories (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  household_id uuid not null references public.households(id) on delete cascade,
  purchase_date date not null,
  quantity numeric(12, 2) not null check (quantity > 0),
  unit_price numeric(12, 2) not null default 0 check (unit_price >= 0),
  total_price numeric(12, 2) not null default 0 check (total_price >= 0),
  purchase_place text not null default '',
  memo text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists items_household_id_idx on public.items(household_id);

-- 購入履歴の household_id が、商品の household_id と必ず一致するようにする
-- (他の世帯の商品に履歴を付けられないようにするため)
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'items_id_household_id_key') then
    alter table public.items add constraint items_id_household_id_key unique (id, household_id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'purchase_histories_item_household_fkey') then
    alter table public.purchase_histories
      add constraint purchase_histories_item_household_fkey
      foreign key (item_id, household_id) references public.items(id, household_id) on delete cascade;
  end if;
end;
$$;
create index if not exists purchase_histories_item_id_idx on public.purchase_histories(item_id);
create index if not exists purchase_histories_household_id_purchase_date_idx
  on public.purchase_histories(household_id, purchase_date);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists households_set_updated_at on public.households;
create trigger households_set_updated_at
before update on public.households
for each row execute function public.set_updated_at();

drop trigger if exists items_set_updated_at on public.items;
create trigger items_set_updated_at
before update on public.items
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.items enable row level security;
alter table public.purchase_histories enable row level security;

create or replace function public.is_household_member(target_household_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.household_members
    where household_id = target_household_id
      and user_id = auth.uid()
  );
$$;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select
using (id = auth.uid());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles for update
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "Users can read joined households" on public.households;
create policy "Users can read joined households"
on public.households for select
using (public.is_household_member(id));

drop policy if exists "Users can create households" on public.households;
create policy "Users can create households"
on public.households for insert
with check (owner_id = auth.uid());

drop policy if exists "Owners can update households" on public.households;
create policy "Owners can update households"
on public.households for update
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

drop policy if exists "Users can read household members" on public.household_members;
create policy "Users can read household members"
on public.household_members for select
using (public.is_household_member(household_id));

-- 以前のポリシーは任意の世帯に自分を追加できてしまうため削除する。
-- 世帯とメンバーの作成は public.ensure_household() でのみ行う。
drop policy if exists "Users can add themselves as owner member" on public.household_members;

drop policy if exists "Members can read items" on public.items;
create policy "Members can read items"
on public.items for select
using (public.is_household_member(household_id));

drop policy if exists "Members can create items" on public.items;
create policy "Members can create items"
on public.items for insert
with check (public.is_household_member(household_id));

drop policy if exists "Members can update items" on public.items;
create policy "Members can update items"
on public.items for update
using (public.is_household_member(household_id))
with check (public.is_household_member(household_id));

drop policy if exists "Members can delete items" on public.items;
create policy "Members can delete items"
on public.items for delete
using (public.is_household_member(household_id));

drop policy if exists "Members can read purchase histories" on public.purchase_histories;
create policy "Members can read purchase histories"
on public.purchase_histories for select
using (public.is_household_member(household_id));

drop policy if exists "Members can create purchase histories" on public.purchase_histories;
create policy "Members can create purchase histories"
on public.purchase_histories for insert
with check (public.is_household_member(household_id));

drop policy if exists "Members can update purchase histories" on public.purchase_histories;
create policy "Members can update purchase histories"
on public.purchase_histories for update
using (public.is_household_member(household_id))
with check (public.is_household_member(household_id));

drop policy if exists "Members can delete purchase histories" on public.purchase_histories;
create policy "Members can delete purchase histories"
on public.purchase_histories for delete
using (public.is_household_member(household_id));

-- ログインユーザーの世帯IDを返す。まだ無ければプロフィール・世帯・オーナー登録をまとめて作る。
-- アプリはログイン直後にこれを呼ぶ。
create or replace function public.ensure_household()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  found_household_id uuid;
begin
  if current_user_id is null then
    raise exception 'ログインが必要です';
  end if;

  -- 同じユーザーが同時に呼んでも世帯が二重にできないようにする
  perform pg_advisory_xact_lock(hashtext(current_user_id::text));

  insert into public.profiles (id) values (current_user_id)
  on conflict (id) do nothing;

  select household_id into found_household_id
  from public.household_members
  where user_id = current_user_id
  order by created_at
  limit 1;

  if found_household_id is null then
    insert into public.households (name, owner_id)
    values ('わが家', current_user_id)
    returning id into found_household_id;

    insert into public.household_members (household_id, user_id, role)
    values (found_household_id, current_user_id, 'owner');
  end if;

  return found_household_id;
end;
$$;

revoke all on function public.ensure_household() from public, anon;
grant execute on function public.ensure_household() to authenticated;
