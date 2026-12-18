-- CHERRY DOLLZ | Agenda pública de desafios e eventos
create table if not exists public.eventos_disponibilidade_cd (
 id uuid primary key default gen_random_uuid(),
 data_evento date not null unique,
 horarios text[] not null default '{}',
 ativo boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.eventos_solicitacoes_cd (
 id uuid primary key default gen_random_uuid(),
 tipo text not null check (tipo in ('4v4','XTS','X1','Campeonato','Outro')),
 equipe text not null,
 contato_nome text not null,
 whatsapp text not null,
 nick text,
 quantidade text,
 data_evento date not null,
 horario text not null,
 detalhes text not null,
 status text not null default 'Pendente' check (status in ('Pendente','Em conversa','Confirmado','Recusado')),
 created_at timestamptz not null default now()
);
alter table public.eventos_disponibilidade_cd enable row level security;
alter table public.eventos_solicitacoes_cd enable row level security;
drop policy if exists "Public read active event dates CD" on public.eventos_disponibilidade_cd;
create policy "Public read active event dates CD" on public.eventos_disponibilidade_cd for select to anon, authenticated using (ativo = true and data_evento >= current_date);
drop policy if exists "CD admins manage event availability" on public.eventos_disponibilidade_cd;
create policy "CD admins manage event availability" on public.eventos_disponibilidade_cd for all to authenticated using (exists (select 1 from public.admins_cd a where a.user_id = auth.uid())) with check (exists (select 1 from public.admins_cd a where a.user_id = auth.uid()));
drop policy if exists "Public submit event requests CD" on public.eventos_solicitacoes_cd;
create policy "Public submit event requests CD" on public.eventos_solicitacoes_cd for insert to anon, authenticated with check (
 status = 'Pendente'
 and length(regexp_replace(whatsapp, '[^0-9]', '', 'g')) between 10 and 13
 and exists (select 1 from public.eventos_disponibilidade_cd d where d.data_evento = eventos_solicitacoes_cd.data_evento and d.ativo = true and d.data_evento >= current_date and eventos_solicitacoes_cd.horario = any(d.horarios))
);
drop policy if exists "CD admins manage event requests" on public.eventos_solicitacoes_cd;
create policy "CD admins manage event requests" on public.eventos_solicitacoes_cd for all to authenticated using (exists (select 1 from public.admins_cd a where a.user_id = auth.uid())) with check (exists (select 1 from public.admins_cd a where a.user_id = auth.uid()));
grant select on public.eventos_disponibilidade_cd to anon, authenticated;
grant insert on public.eventos_solicitacoes_cd to anon, authenticated;
grant select, insert, update, delete on public.eventos_disponibilidade_cd, public.eventos_solicitacoes_cd to authenticated;
