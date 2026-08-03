"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Dice5, AlertTriangle, Skull, EyeOff, Eye } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCampaign } from "@/lib/campaignContext";
import { GRAUS_SUPERS, TABELA_INSTABILIDADE, FACCOES, REP_EFEITOS } from "@/lib/gameData";
import { SectionHeader, Table, Field } from "@/components/ui";
import type { Threat } from "@/lib/types";

const GRAU_NUM: Record<string, number> = { "Grau I": 1, "Grau II": 2, "Grau III": 3, "Grau IV (Odessa)": 4 };

export default function AmeacasPage() {
  const supabase = createClient();
  const { campaign, can } = useCampaign();
  const [threats, setThreats] = useState<Threat[]>([]);
  const [novo, setNovo] = useState({ nome: "", grau: "Grau I", manifestacao: TABELA_INSTABILIDADE[0][1], motivacao: "", fraqueza: "", visivel_jogadores: true });
  const podeGerenciar = can("manage_threats");

  const carregar = async () => {
    if (!campaign) return;
    const { data } = await supabase.from("threats").select("*").eq("campaign_id", campaign.id).order("created_at", { ascending: false });
    setThreats((data as Threat[]) || []);
  };
  useEffect(() => { if (campaign) carregar(); }, [campaign]);

  const criar = async () => {
    if (!novo.nome.trim() || !campaign) return;
    await supabase.from("threats").insert({
      campaign_id: campaign.id,
      nome: novo.nome,
      grau: novo.grau,
      manifestacao: novo.manifestacao,
      motivacao: novo.motivacao,
      fraqueza: novo.fraqueza,
      hp: 15 * GRAU_NUM[novo.grau],
      visivel_jogadores: novo.visivel_jogadores,
    });
    setNovo({ nome: "", grau: "Grau I", manifestacao: TABELA_INSTABILIDADE[0][1], motivacao: "", fraqueza: "", visivel_jogadores: true });
    carregar();
  };
  const excluir = async (id: string) => { await supabase.from("threats").delete().eq("id", id); carregar(); };
  const toggleVisivel = async (t: Threat) => { await supabase.from("threats").update({ visivel_jogadores: !t.visivel_jogadores }).eq("id", t.id); carregar(); };
  const rolar1d6 = () => {
    const r = Math.floor(Math.random() * 6);
    setNovo((s) => ({ ...s, manifestacao: TABELA_INSTABILIDADE[r][1] }));
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-wide mb-1">Ameaças</h2>
        <p className="text-xs text-steel">Banco de Supers e NPCs, mais a escala de ameaça oficial do manual.</p>
      </div>

      <div><SectionHeader n="4.1" icon={Skull}>Graus de Supers</SectionHeader><Table head={["Grau", "Descrição"]} rows={GRAUS_SUPERS} /></div>
      <div><SectionHeader n="4.2">Tabela de Poderes e Instabilidade (1d6)</SectionHeader><Table head={["d6", "Manifestação", "Efeito"]} rows={TABELA_INSTABILIDADE} /></div>

      {podeGerenciar && (
        <div>
          <SectionHeader n="10.4" icon={AlertTriangle}>Criar Super / NPC</SectionHeader>
          <div className="paper-panel p-5">
            <div className="grid sm:grid-cols-2 gap-4 mb-3">
              <Field label="Nome"><input className="input-official" value={novo.nome} onChange={(e) => setNovo((s) => ({ ...s, nome: e.target.value }))} /></Field>
              <Field label="Grau">
                <select className="input-official" value={novo.grau} onChange={(e) => setNovo((s) => ({ ...s, grau: e.target.value }))}>
                  {Object.keys(GRAU_NUM).map((g) => <option key={g}>{g}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Motivação Clara"><input className="input-official" value={novo.motivacao} onChange={(e) => setNovo((s) => ({ ...s, motivacao: e.target.value }))} /></Field>
            <Field label="Ponto Fraco Explorável"><input className="input-official" value={novo.fraqueza} onChange={(e) => setNovo((s) => ({ ...s, fraqueza: e.target.value }))} /></Field>
            <div className="flex items-center gap-3 mb-3">
              <button onClick={rolar1d6} className="btn-official"><Dice5 size={14} /> Rolar Manifestação</button>
              <span className="text-xs text-ink/70">{novo.manifestacao}</span>
            </div>
            <label className="flex items-center gap-2 mb-3 text-xs">
              <input type="checkbox" checked={novo.visivel_jogadores} onChange={(e) => setNovo((s) => ({ ...s, visivel_jogadores: e.target.checked }))} className="accent-rust" />
              Visível para os jogadores (desmarque para segredo de Mestre)
            </label>
            <div className="text-[11px] text-ink/50 mb-3">PV sugerido: 15 × Grau = <b className="text-rust">{15 * GRAU_NUM[novo.grau]}</b></div>
            <button onClick={criar} className="btn-official btn-official-primary"><Plus size={14} /> Salvar Ameaça</button>
          </div>
        </div>
      )}

      <div>
        <SectionHeader>Ameaças Registradas ({threats.length})</SectionHeader>
        {threats.length === 0 ? (
          <div className="border border-dashed border-line p-6 text-center text-steel text-xs">Nenhuma ameaça registrada ainda.</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {threats.map((t) => (
              <div key={t.id} className="paper-panel p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-display">{t.nome}</div>
                    <div className="text-[10px] text-rust uppercase tracking-widest">{t.grau} · PV {t.hp}</div>
                  </div>
                  {podeGerenciar && (
                    <div className="flex gap-2">
                      <button onClick={() => toggleVisivel(t)} title="Alternar visibilidade" className="text-ink/40 hover:text-ink">
                        {t.visivel_jogadores ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>
                      <button onClick={() => excluir(t.id)} className="text-ink/40 hover:text-rust"><Trash2 size={14} /></button>
                    </div>
                  )}
                </div>
                <div className="text-xs text-ink/70 mt-2">{t.manifestacao}</div>
                {t.motivacao && <div className="text-[11px] text-ink/50 mt-1">Motivação: {t.motivacao}</div>}
                {t.fraqueza && <div className="text-[11px] text-ink/50">Fraqueza: {t.fraqueza}</div>}
                {!t.visivel_jogadores && <div className="text-[9px] uppercase tracking-widest text-rust mt-2">Oculto dos jogadores</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div><SectionHeader n="9">Facções &amp; Reputação</SectionHeader><Table head={["Facção", "Oferece / Custo"]} rows={FACCOES} /><div className="mt-3"><Table head={["Reputação", "Efeito"]} rows={REP_EFEITOS} /></div></div>
    </div>
  );
}
