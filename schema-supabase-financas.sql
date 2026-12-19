-- Soberania Financeira / Finanças do EMOHOUSE
-- Mesmo projeto Supabase do Estoque: mesmos usuários, mesma casa.
-- Só cria a gaveta das finanças, separada da gaveta da despensa.

create table if not exists public.finance_state (
  house_id uuid primary key references public.house_state(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

alter table public.finance_state enable row level security;

drop policy if exists "members can read finance" on public.finance_state;
create policy "members can read finance"
on public.finance_state for select
using (
  exists (
    select 1 from public.house_members m
    where m.house_id = finance_state.house_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "members can update finance" on public.finance_state;
create policy "members can update finance"
on public.finance_state for update
using (
  exists (
    select 1 from public.house_members m
    where m.house_id = finance_state.house_id
      and m.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.house_members m
    where m.house_id = finance_state.house_id
      and m.user_id = auth.uid()
  )
);

drop policy if exists "members can insert finance" on public.finance_state;
create policy "members can insert finance"
on public.finance_state for insert
with check (
  exists (
    select 1 from public.house_members m
    where m.house_id = finance_state.house_id
      and m.user_id = auth.uid()
  )
);

grant select, insert, update on public.finance_state to authenticated;

insert into public.finance_state (house_id)
select id from public.house_state where name = 'EMOHOUSE'
on conflict (house_id) do nothing;
