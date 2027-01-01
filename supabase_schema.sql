-- Execute uma vez no Supabase: Dashboard > SQL Editor > New query.

create table public.transacoes (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid()
        references auth.users(id) on delete cascade,
    tipo text not null check (tipo in ('receita', 'despesa')),
    descricao text not null,
    valor numeric(12, 2) not null check (valor >= 0),
    data date not null,
    categoria text not null,
    criado_em timestamptz not null default now()
);

create table public.contas (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid()
        references auth.users(id) on delete cascade,
    nome text not null,
    tipo text not null,
    saldo numeric(12, 2) not null,
    criado_em timestamptz not null default now()
);

create table public.orcamentos (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid()
        references auth.users(id) on delete cascade,
    categoria text not null,
    limite numeric(12, 2) not null check (limite > 0),
    alerta integer not null default 90 check (alerta between 1 and 100),
    criado_em timestamptz not null default now()
);

create table public.metas (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid()
        references auth.users(id) on delete cascade,
    nome text not null,
    alvo numeric(12, 2) not null check (alvo > 0),
    guardado numeric(12, 2) not null default 0 check (guardado >= 0),
    prazo date,
    criado_em timestamptz not null default now()
);

alter table public.transacoes enable row level security;
alter table public.contas enable row level security;
alter table public.orcamentos enable row level security;
alter table public.metas enable row level security;

grant select, insert, update, delete on public.transacoes to authenticated;
grant select, insert, update, delete on public.contas to authenticated;
grant select, insert, update, delete on public.orcamentos to authenticated;
grant select, insert, update, delete on public.metas to authenticated;

create policy "Usuário acessa as próprias transações"
on public.transacoes for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Usuário acessa as próprias contas"
on public.contas for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Usuário acessa os próprios orçamentos"
on public.orcamentos for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Usuário acessa as próprias metas"
on public.metas for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
