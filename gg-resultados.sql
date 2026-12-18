-- CHERRY DOLLZ | Metas configuráveis por line
-- A meta individual é definida por função. A meta geral da line soma as metas de todos os jogadores vinculados.
ALTER TABLE public.lines_cd ADD COLUMN IF NOT EXISTS metas_gg jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.line_membros_cd ADD COLUMN IF NOT EXISTS funcao text;

-- CHERRY DOLLZ | Resultados individuais de GG
-- IDs UUID conforme a estrutura atual de membros_cd e lines_cd.
create table if not exists public.gg_resultados_cd (
 id uuid primary key default gen_random_uuid(),
 membro_id uuid not null references public.membros_cd(id) on delete cascade,
 line_id uuid not null references public.lines_cd(id) on delete cascade,
 nick text not null,
 funcao text,
 pontos integer not null check (pontos >= 0),
 meta integer,
 data_resultado date not null,
 descricao text,
 created_at timestamptz not null default now(),
 constraint gg_resultados_cd_member_date_unique unique (membro_id, data_resultado)
);
alter table public.gg_resultados_cd enable row level security;
drop policy if exists "Public read GG results CD" on public.gg_resultados_cd;
create policy "Public read GG results CD" on public.gg_resultados_cd for select to anon, authenticated using (true);
drop policy if exists "CD admins manage GG results" on public.gg_resultados_cd;
create policy "CD admins manage GG results" on public.gg_resultados_cd for all to authenticated
using (exists (select 1 from public.admins_cd a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admins_cd a where a.user_id = auth.uid()));
grant select on public.gg_resultados_cd to anon, authenticated;
grant select, insert, update, delete on public.gg_resultados_cd to authenticated;
