-- ============================================================
-- MIGRAÇÃO: Log de Rolagens de Dado (Campanha)
-- Cole isso no SQL Editor do Supabase e rode DEPOIS do schema.sql
-- original (não precisa reexecutar o schema inteiro).
-- ============================================================

-- ---------- DICE_ROLLS (histórico de rolagens da campanha) ----------
create table if not exists dice_rolls (
  id uuid primary key default uuid_generate_v4(),
  campaign_id uuid references campaigns(id) on delete cascade not null,
  agent_id uuid references agents(id) on delete set null,
  profile_id uuid references profiles(id) on delete set null,
  rotulo text not null,              -- ex: "Percepção", "Ataque (Luta)"
  atributo_nome text,
  atributo_valor int default 0,
  pericia_nome text,
  pericia_valor int default 0,
  modificador int default 0,         -- debuff automático de Faixa de Vida, etc.
  dado1 int not null,
  dado2 int not null,
  total int not null,
  formula text not null,             -- já formatada, ex: "9+7+3+2 = 21"
  created_at timestamptz default now()
);

alter table dice_rolls enable row level security;

-- Só leitura direta é permitida via política. Não existe política de
-- INSERT/UPDATE/DELETE aqui de propósito: a única forma de gravar uma
-- rolagem é através da função roll_check() abaixo, que roda como
-- SECURITY DEFINER (contorna RLS) e sorteia os dados dentro do próprio
-- Postgres com random() — o jogador nunca envia o resultado, só pede
-- pra rolar. Isso fecha a porta pra alguém forjar o total no client.
create policy "membros veem os rolls da campanha"
  on dice_rolls for select using (is_campaign_member(campaign_id, auth.uid()));

-- ---------- FUNÇÃO: rolar um teste 2d10 + Atributo + Perícia + modificador ----------
create or replace function roll_check(
  p_campaign_id uuid,
  p_agent_id uuid,
  p_rotulo text,
  p_atributo_nome text default null,
  p_atributo_valor int default 0,
  p_pericia_nome text default null,
  p_pericia_valor int default 0,
  p_modificador int default 0
) returns dice_rolls
language plpgsql security definer as $$
declare
  v_d1 int := floor(random() * 10 + 1)::int;
  v_d2 int := floor(random() * 10 + 1)::int;
  v_total int;
  v_formula text;
  v_row dice_rolls;
begin
  if not is_campaign_member(p_campaign_id, auth.uid()) then
    raise exception 'Você não é membro desta campanha.';
  end if;

  v_total := v_d1 + v_d2 + coalesce(p_atributo_valor, 0) + coalesce(p_pericia_valor, 0) + coalesce(p_modificador, 0);

  v_formula := concat(
    v_d1, '+', v_d2,
    case when coalesce(p_atributo_valor, 0) <> 0
      then concat(case when p_atributo_valor > 0 then '+' else '' end, p_atributo_valor)
      else '' end,
    case when coalesce(p_pericia_valor, 0) <> 0
      then concat(case when p_pericia_valor > 0 then '+' else '' end, p_pericia_valor)
      else '' end,
    case when coalesce(p_modificador, 0) <> 0
      then concat(case when p_modificador > 0 then '+' else '' end, p_modificador)
      else '' end,
    ' = ', v_total
  );

  insert into dice_rolls (
    campaign_id, agent_id, profile_id, rotulo,
    atributo_nome, atributo_valor, pericia_nome, pericia_valor, modificador,
    dado1, dado2, total, formula
  ) values (
    p_campaign_id, p_agent_id, auth.uid(), p_rotulo,
    p_atributo_nome, coalesce(p_atributo_valor, 0), p_pericia_nome, coalesce(p_pericia_valor, 0), coalesce(p_modificador, 0),
    v_d1, v_d2, v_total, v_formula
  ) returning * into v_row;

  return v_row;
end;
$$;

-- Garante que qualquer usuário autenticado pode CHAMAR a função (a
-- validação de "é membro da campanha?" acontece dentro dela).
grant execute on function roll_check(uuid, uuid, text, text, int, text, int, int) to authenticated;

-- ---------- REALTIME (opcional, mas recomendado p/ log ao vivo) ----------
-- No painel do Supabase: Database > Replication > habilite a tabela
-- "dice_rolls" para a publication supabase_realtime. Ou rode:
-- alter publication supabase_realtime add table dice_rolls;

-- FIM DA MIGRAÇÃO
