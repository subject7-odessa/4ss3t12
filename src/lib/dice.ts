import type { SupabaseClient } from "@supabase/supabase-js";

export interface DiceRoll {
  id: string;
  campaign_id: string;
  agent_id: string | null;
  profile_id: string | null;
  rotulo: string;
  atributo_nome: string | null;
  atributo_valor: number;
  pericia_nome: string | null;
  pericia_valor: number;
  modificador: number;
  dado1: number;
  dado2: number;
  total: number;
  formula: string;
  created_at: string;
}

export interface RollCheckParams {
  campaignId: string;
  agentId: string | null;
  rotulo: string;
  atributoNome?: string;
  atributoValor?: number;
  periciaNome?: string;
  periciaValor?: number;
  modificador?: number;
}

/**
 * Pede pro Postgres rolar 2d10 + Atributo + Perícia + modificador e já
 * grava no log da campanha (tabela dice_rolls). O sorteio acontece
 * inteiramente no banco (random() dentro da função roll_check),
 * então o resultado não pode ser forjado editando o front-end.
 */
export async function rollCheck(supabase: SupabaseClient, params: RollCheckParams) {
  const { data, error } = await supabase.rpc("roll_check", {
    p_campaign_id: params.campaignId,
    p_agent_id: params.agentId,
    p_rotulo: params.rotulo,
    p_atributo_nome: params.atributoNome ?? null,
    p_atributo_valor: params.atributoValor ?? 0,
    p_pericia_nome: params.periciaNome ?? null,
    p_pericia_valor: params.periciaValor ?? 0,
    p_modificador: params.modificador ?? 0,
  });
  if (error) throw error;
  return data as DiceRoll;
}
