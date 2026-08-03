-- ============================================================
-- THE BOYS RPG — SCHEMA COMPLETO PARA SUPABASE
-- Cole este arquivo inteiro no SQL Editor do seu projeto Supabase
-- e clique em "RUN". Cria tabelas, permissões (RLS), funções e
-- as políticas de segurança que diferenciam Mestre de Jogador.
-- ============================================================

create extension if not exists "uuid-ossp";

-- ---------- PROFILES ----------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  nickname text not null,
  created_at timestamptz default now()
);

alter table profiles enable row level security;

create policy "profiles são públicos para leitura"
  on profiles for select using (true);

create policy "usuário edita o próprio perfil"
  on profiles for update using (auth.uid() = id);

create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, nickname)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email,'@',1) || substr(new.id::text,1,4)),
    coalesce(new.raw_user_meta_data->>'nickname', split_part(new.email,'@',1))
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ---------- CAMPAIGNS ----------
create table if not exists campaigns (
  id uuid primary key default uuid_generate_v4(),
  nome text not null,
  notas text default '',
  mestre_id uuid references profiles(id) on delete cascade not null,
  invite_code text unique not null default substr(md5(random()::text || clock_timestamp()::text), 1, 8),
  created_at timestamptz default now()
);

alter table campaigns enable row level security;

-- ---------- CAMPAIGN_MEMBERS (papel + permissões granulares) ----------
create table if not exists campaign_members (
  campaign_id uuid references campaigns(id) on delete cascade,
  profile_id uuid references profiles(id) on delete cascade,
  role text check (role in ('mestre','jogador')) not null default 'jogador',
  -- Menu de permissões editável pelo Mestre. Cada chave é um interruptor
  -- independente, usado tanto pela interface quanto pelas políticas de
  -- segurança abaixo (então não dá pra burlar editando só o front-end).
  permissions jsonb not null default '{
    "manage_threats": false,
    "manage_agents_others": false,
    "manage_notes": false,
    "manage_members": false,
    "invite": false
  }'::jsonb,
  joined_at timestamptz default now(),
  primary key (campaign_id, profile_id)
);

alter table campaign_members enable row level security;

-- ---------- FUNÇÕES AUXILIARES DE PERMISSÃO (security definer p/ evitar recursão de RLS) ----------
create or replace function is_campaign_member(c_id uuid, u_id uuid)
returns boolean language sql security definer stable as $$
  select exists(
    select 1 from campaign_members where campaign_id = c_id and profile_id = u_id
  );
$$;

create or replace function is_campaign_mestre(c_id uuid, u_id uuid)
returns boolean language sql security definer stable as $$
  select exists(
    select 1 from campaign_members
    where campaign_id = c_id and profile_id = u_id and role = 'mestre'
  );
$$;

-- Mestre sempre passa em qualquer permissão, independente do jsonb.
create or replace function has_permission(c_id uuid, u_id uuid, perm text)
returns boolean language sql security definer stable as $$
  select coalesce(
    (select role = 'mestre' or coalesce((permissions->>perm)::boolean, false)
     from campaign_members
     where campaign_id = c_id and profile_id = u_id),
    false
  );
$$;

-- ---------- POLÍTICAS: CAMPAIGNS ----------
create policy "membros veem a campanha"
  on campaigns for select using (is_campaign_member(id, auth.uid()));

create policy "mestre ou permissão de notas edita a campanha"
  on campaigns for update using (
    mestre_id = auth.uid() or has_permission(id, auth.uid(), 'manage_notes')
  );

create policy "usuário cria campanha como mestre"
  on campaigns for insert with check (auth.uid() = mestre_id);

create policy "mestre exclui a campanha"
  on campaigns for delete using (mestre_id = auth.uid());

-- ---------- POLÍTICAS: CAMPAIGN_MEMBERS ----------
create policy "membros veem outros membros da mesma campanha"
  on campaign_members for select using (is_campaign_member(campaign_id, auth.uid()));

create policy "usuário entra na campanha por convite (insere a si mesmo)"
  on campaign_members for insert with check (profile_id = auth.uid());

create policy "quem tem manage_members gerencia membros e permissões"
  on campaign_members for all using (has_permission(campaign_id, auth.uid(), 'manage_members'));

-- ---------- AGENTS ----------
create table if not exists agents (
  id uuid primary key default uuid_generate_v4(),
  campaign_id uuid references campaigns(id) on delete cascade not null,
  owner_id uuid references profiles(id) on delete set null,
  is_npc boolean default false,
  nome text not null default 'Sem nome',
  jogador text default '',
  conceito text default '',
  grau_personagem int default 1,
  atributos jsonb not null default '{"forca":1,"agilidade":1,"constituicao":1,"intelecto":1,"vontade":1,"carisma":1}'::jsonb,
  classe text default 'Brutamontes',
  trilha text default 'Lutador',
  grau_trilha int default 0,
  pericias jsonb not null default '{}'::jsonb,
  equipamento text default '',
  reputacao jsonb not null default '{"vought":0,"cia":0,"mercado":0}'::jsonb,
  contato text default '',
  linha_vermelha text default '',
  hp_atual int default 0,
  pe_atual int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table agents enable row level security;

create policy "membros veem os agentes da campanha"
  on agents for select using (is_campaign_member(campaign_id, auth.uid()));

create policy "dono ou mestre insere agente"
  on agents for insert with check (
    is_campaign_member(campaign_id, auth.uid())
    and (owner_id = auth.uid() or has_permission(campaign_id, auth.uid(), 'manage_agents_others'))
  );

create policy "dono ou permissão edita agente"
  on agents for update using (
    owner_id = auth.uid() or has_permission(campaign_id, auth.uid(), 'manage_agents_others')
  );

create policy "dono ou permissão exclui agente"
  on agents for delete using (
    owner_id = auth.uid() or has_permission(campaign_id, auth.uid(), 'manage_agents_others')
  );

-- ---------- THREATS (Ameaças — Supers/NPCs de ameaça) ----------
create table if not exists threats (
  id uuid primary key default uuid_generate_v4(),
  campaign_id uuid references campaigns(id) on delete cascade not null,
  nome text not null,
  grau text default 'Grau I',
  manifestacao text default '',
  motivacao text default '',
  fraqueza text default '',
  hp int default 15,
  notas text default '',
  visivel_jogadores boolean default true,
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

alter table threats enable row level security;

-- jogadores só veem ameaças marcadas como visíveis; quem tem
-- manage_threats (mestre por padrão) vê tudo, inclusive as ocultas.
create policy "visibilidade de ameaças conforme permissão"
  on threats for select using (
    is_campaign_member(campaign_id, auth.uid())
    and (visivel_jogadores = true or has_permission(campaign_id, auth.uid(), 'manage_threats'))
  );

create policy "permissão de ameaças gerencia tudo"
  on threats for all using (has_permission(campaign_id, auth.uid(), 'manage_threats'));

-- ---------- RPC: criar campanha (cria + já vira mestre, em uma transação) ----------
create or replace function create_campaign(p_nome text)
returns uuid language plpgsql security definer as $$
declare v_id uuid;
begin
  insert into campaigns (nome, mestre_id) values (p_nome, auth.uid()) returning id into v_id;
  insert into campaign_members (campaign_id, profile_id, role, permissions)
  values (v_id, auth.uid(), 'mestre', '{
    "manage_threats": true,
    "manage_agents_others": true,
    "manage_notes": true,
    "manage_members": true,
    "invite": true
  }'::jsonb);
  return v_id;
end;
$$;

-- ---------- RPC: entrar em campanha via código de convite ----------
create or replace function join_campaign(p_code text)
returns uuid language plpgsql security definer as $$
declare v_campaign_id uuid;
begin
  select id into v_campaign_id from campaigns where invite_code = p_code;
  if v_campaign_id is null then
    raise exception 'Código de convite inválido.';
  end if;
  insert into campaign_members (campaign_id, profile_id, role, permissions)
  values (v_campaign_id, auth.uid(), 'jogador', '{
    "manage_threats": false,
    "manage_agents_others": false,
    "manage_notes": false,
    "manage_members": false,
    "invite": false
  }'::jsonb)
  on conflict (campaign_id, profile_id) do nothing;
  return v_campaign_id;
end;
$$;

-- FIM DO SCRIPT
