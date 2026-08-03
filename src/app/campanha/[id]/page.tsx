"use client";

import { useEffect, useState } from "react";
import { Radio, ClipboardList, Save, Dice5 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCampaign } from "@/lib/campaignContext";
import { SectionHeader } from "@/components/ui";
import CampaignLog from "@/components/CampaignLog";
import { rollCheck } from "@/lib/dice";
import type { Agent } from "@/lib/types";

function RolagemLivre({ campaignId }: { campaignId: string }) {
  const supabase = createClient();
  const [rotulo, setRotulo] = useState("");
  const [modificador, setModificador] = useState(0);
  const [rolando, setRolando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const rolar = async () => {
    if (!rotulo.trim()) return;
    setRolando(true);
    setErro(null);
    try {
      await rollCheck(supabase, { campaignId, agentId: null, rotulo: rotulo.trim(), modificador });
      setRotulo("");
      setModificador(0);
    } catch (e: any) {
      setErro(e.message ?? "Erro ao rolar");
    } finally {
      setRolando(false);
    }
  };

  return (
    <div className="paper-panel p-4">
      <div className="text-[10px] uppercase tracking-widest text-rust mb-2">Rolagem Livre (2d10 + modificador)</div>
      <div className="flex gap-2 flex-wrap">
        <input
          className="input-official flex-1 min-w-[140px]"
          placeholder="ex.: DT da porta, teste de Constituição..."
          value={rotulo}
          onChange={(e) => setRotulo(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && rolar()}
        />
        <input
          type="number"
          className="input-official w-20"
          value={modificador}
          onChange={(e) => setModificador(parseInt(e.target.value) || 0)}
          title="Modificador somado ao total"
        />
        <button onClick={rolar} disabled={rolando || !rotulo.trim()} className="btn-official btn-official-primary">
          <Dice5 size={13} className={rolando ? "animate-spin" : ""} /> Rolar
        </button>
      </div>
      {erro && <div className="text-[10px] text-rust mt-2">{erro}</div>}
    </div>
  );
}

export default function VisaoGeralPage() {
  const supabase = createClient();
  const { campaign, can, refresh } = useCampaign();
  const [notas, setNotas] = useState("");
  const [dirty, setDirty] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [inimigoAgi, setInimigoAgi] = useState(0);
  const podeEditarNotas = can("manage_notes");

  useEffect(() => {
    if (campaign) setNotas(campaign.notas || "");
  }, [campaign]);

  useEffect(() => {
    const carregar = async () => {
      if (!campaign) return;
      const { data } = await supabase.from("agents").select("*").eq("campaign_id", campaign.id).eq("is_npc", false);
      setAgents((data as Agent[]) || []);
    };
    carregar();
  }, [campaign]);

  const salvarNotas = async () => {
    if (!campaign) return;
    await supabase.from("campaigns").update({ notas }).eq("id", campaign.id);
    setDirty(false);
    refresh();
  };

  const iniciativaTime = agents.reduce((s, a) => s + (a.atributos?.agilidade || 0), 0);

  if (!campaign) return <div className="text-xs text-steel">Carregando...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-wide mb-1">{campaign.nome}</h2>
        <p className="text-xs text-steel">Quadro de operações da crônica.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <SectionHeader icon={ClipboardList}>Anotações da Crônica</SectionHeader>
          <textarea
            rows={14}
            disabled={!podeEditarNotas}
            className="input-official"
            placeholder="Contrato atual, facções envolvidas, fallout de missões anteriores..."
            value={notas}
            onChange={(e) => { setNotas(e.target.value); setDirty(true); }}
          />
          {podeEditarNotas && dirty && (
            <button onClick={salvarNotas} className="btn-official btn-official-gold mt-3"><Save size={13} /> Salvar Anotações</button>
          )}
          {!podeEditarNotas && (
            <div className="text-[10px] text-ink/40 mt-2 uppercase tracking-widest">Somente leitura — sem permissão de edição.</div>
          )}
        </div>

        <div>
          <SectionHeader icon={Radio}>Iniciativa por Time (Cap. 2.4)</SectionHeader>
          <p className="text-xs text-steel mb-3">A iniciativa de cada lado é a soma da Agilidade de todos os seus membros.</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="paper-panel p-4 text-center">
              <div className="text-[10px] uppercase text-ink/50">Time dos Agentes</div>
              <div className="text-4xl font-display text-rust">{iniciativaTime}</div>
              <div className="text-[9px] text-ink/40">soma de Agilidade · {agents.length} agente(s)</div>
            </div>
            <div className="paper-panel p-4 text-center">
              <div className="text-[10px] uppercase text-ink/50 mb-1">Time Inimigo</div>
              <input type="number" value={inimigoAgi} onChange={(e) => setInimigoAgi(parseInt(e.target.value) || 0)}
                className="w-16 bg-transparent text-center text-4xl font-display text-ink focus:outline-none" />
              <div className="text-[9px] text-ink/40">soma de Agilidade</div>
            </div>
          </div>
          <div className="mt-3 text-center text-xs uppercase tracking-widest font-display">
            {iniciativaTime === inimigoAgi
              ? <span className="text-steel">Empate — decida na narrativa</span>
              : iniciativaTime > inimigoAgi
                ? <span className="text-warn">Os Agentes agem primeiro</span>
                : <span className="text-rustBright">O time inimigo age primeiro</span>}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <RolagemLivre campaignId={campaign.id} />
        <div className="lg:row-span-2">
          <CampaignLog campaignId={campaign.id} limit={40} />
        </div>
      </div>
    </div>
  );
}
