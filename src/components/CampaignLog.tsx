"use client";

import { useEffect, useState } from "react";
import { ScrollText } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { DiceRoll } from "@/lib/dice";
import { SectionHeader } from "./ui";

/**
 * Lista as últimas rolagens de dado da campanha, mais recentes primeiro,
 * atualizando em tempo real via Supabase Realtime. Mostra a fórmula
 * completa gravada pelo banco (dados + atributo + perícia + debuff),
 * então dá pra conferir se ninguém está "roubando" o resultado.
 *
 * Pré-requisito: rode a migração migration_dice_rolls.sql e habilite
 * Realtime pra tabela dice_rolls (Database > Replication no Supabase).
 */
export default function CampaignLog({ campaignId, limit = 30 }: { campaignId: string; limit?: number }) {
  const supabase = createClient();
  const [rolls, setRolls] = useState<(DiceRoll & { profiles?: { nickname: string } })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ativo = true;

    const carregar = async () => {
      const { data } = await supabase
        .from("dice_rolls")
        .select("*, profiles:profile_id(nickname)")
        .eq("campaign_id", campaignId)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (ativo) {
        setRolls((data as any) ?? []);
        setLoading(false);
      }
    };
    carregar();

    const channel = supabase
      .channel(`dice_rolls:${campaignId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "dice_rolls", filter: `campaign_id=eq.${campaignId}` },
        (payload) => {
          setRolls((prev) => [payload.new as DiceRoll, ...prev].slice(0, limit));
        }
      )
      .subscribe();

    return () => {
      ativo = false;
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaignId, limit]);

  return (
    <div className="paper-panel">
      <div className="p-4">
        <SectionHeader icon={ScrollText} tone="paper">Log de Rolagens</SectionHeader>
        {loading && <div className="text-xs text-ink/40">Carregando histórico...</div>}
        {!loading && rolls.length === 0 && <div className="text-xs text-ink/40">Nenhuma rolagem registrada ainda.</div>}
        <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
          {rolls.map((r) => (
            <div key={r.id} className="flex justify-between items-baseline text-xs py-1 border-b border-paperLine/60">
              <div>
                <span className="text-ink/60">{r.profiles?.nickname ?? "Agente"}</span>
                <span className="text-ink/40"> — </span>
                <span className="text-ink/80">{r.rotulo}</span>
              </div>
              <div className="font-body text-rust whitespace-nowrap ml-3">
                {r.formula}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
