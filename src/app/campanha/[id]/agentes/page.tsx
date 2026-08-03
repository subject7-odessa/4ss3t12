"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Fingerprint } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCampaign } from "@/lib/campaignContext";
import { CLASSES_DATA, faixaVida } from "@/lib/gameData";
import AgentWizard from "@/components/AgentWizard";
import type { Agent } from "@/lib/types";

export default function AgentesPage() {
  const supabase = createClient();
  const router = useRouter();
  const { campaign, loading: loadingCtx } = useCampaign();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const carregar = async () => {
    if (!campaign) return;
    setLoading(true);
    const { data } = await supabase.from("agents").select("*").eq("campaign_id", campaign.id).order("nome");
    setAgents((data as Agent[]) || []);
    setLoading(false);
  };
  useEffect(() => { if (campaign) carregar(); }, [campaign]);

  if (loadingCtx || !campaign) return <div className="text-xs text-steel">Carregando...</div>;

  if (creating) return <AgentWizard onDone={() => { setCreating(false); carregar(); }} onCancel={() => setCreating(false)} />;

  return (
    <div>
      <div className="flex justify-between items-center mb-5">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Agentes</h2>
          <p className="text-xs text-steel">{agents.length} registrado(s) nesta campanha.</p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-official btn-official-primary"><Plus size={14} /> Criar Agente</button>
      </div>

      {loading ? (
        <div className="text-xs text-steel">Consultando registros...</div>
      ) : agents.length === 0 ? (
        <div className="border border-dashed border-line p-10 text-center text-steel text-sm">Nenhum agente registrado ainda.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((a) => {
            const hpMax = CLASSES_DATA[a.classe].hpBase + a.atributos.constituicao;
            const pct = (a.hp_atual / hpMax) * 100;
            const faixa = faixaVida(pct);
            return (
              <button key={a.id} onClick={() => router.push(`/campanha/${campaign.id}/agentes/${a.id}`)}
                className="paper-panel text-left p-4 hover:brightness-105 transition">
                <div className="flex justify-between items-start">
                  <div className="font-display text-lg">{a.nome || "Sem nome"}</div>
                  <Fingerprint size={16} className="text-ink/30" />
                </div>
                <div className="text-[11px] text-rust mb-2">{a.classe} — {a.trilha}{a.is_npc ? " · NPC" : ""}</div>
                <div className={`inline-block text-[9px] uppercase tracking-widest px-2 py-0.5 border ${faixa.cls}`}>{faixa.label}</div>
                <div className="text-[10px] text-ink/50 mt-2">PV {a.hp_atual}/{hpMax} · PE {a.pe_atual}/{a.atributos.vontade + a.grau_personagem}</div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
