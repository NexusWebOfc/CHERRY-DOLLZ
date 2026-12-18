-- CHERRY DOLLZ | Agenda recorrente por dia da semana e modalidade
-- Mantém as solicitações antigas e a tabela antiga de datas sem apagar dados.

create table if not exists public.eventos_regras_semanais_cd (
 id uuid primary key default gen_random_uuid(),
 dia_semana integer not null check (dia_semana between 0 and 6),
 tipo text not null check (tipo in ('4v4','XTS','X1','Campeonato','Outro')),
 horarios text[] not null default '{}',
 ativo boolean not null default true,
 created_at timestamptz not null default now(),
 unique (dia_semana, tipo)
);

alter table public.eventos_regras_semanais_cd enable row level security;

drop policy if exists "Public read active weekly event rules CD" on public.eventos_regras_semanais_cd;
create policy "Public read active weekly event rules CD"
on public.eventos_regras_semanais_cd
for select to anon, authenticated
using (ativo = true);

drop policy if exists "CD admins manage weekly event rules" on public.eventos_regras_semanais_cd;
create policy "CD admins manage weekly event rules"
on public.eventos_regras_semanais_cd
for all to authenticated
using (exists (select 1 from public.admins_cd a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admins_cd a where a.user_id = auth.uid()));

-- A solicitação continua guardando uma data real (próxima ocorrência do dia escolhido).
-- A política verifica se modalidade, dia da semana e horário estão liberados na regra semanal.
drop policy if exists "Public submit event requests CD" on public.eventos_solicitacoes_cd;
create policy "Public submit event requests CD"
on public.eventos_solicitacoes_cd
for insert to anon, authenticated
with check (
 status = 'Pendente'
 and length(regexp_replace(whatsapp, '[^0-9]', '', 'g')) between 10 and 13
 and exists (
   select 1
   from public.eventos_regras_semanais_cd r
   where r.ativo = true
     and r.tipo = eventos_solicitacoes_cd.tipo
     and r.dia_semana = extract(dow from eventos_solicitacoes_cd.data_evento)::integer
     and eventos_solicitacoes_cd.horario = any(r.horarios)
 )
);

grant select on public.eventos_regras_semanais_cd to anon, authenticated;
grant insert, update, delete on public.eventos_regras_semanais_cd to authenticated;
grant insert on public.eventos_solicitacoes_cd to anon, authenticated;
grant select, update, delete on public.eventos_solicitacoes_cd to authenticated;

notify pgrst, 'reload schema';
