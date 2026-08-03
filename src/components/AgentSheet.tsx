"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Save, Trash2, Fingerprint, Shield, Crosshair } from "lucide-react";
import { CLASSES_DATA, GRAU_LABELS, PERICIAS_GROUPS } from "@/lib/gameData";
import { faixaVida, debuffPorFaixa } from "@/lib/gameData";
import { Field, SectionHeader, Pip } from "./ui";
import DiceRoller from "./DiceRoller";
import CampaignLog from "./CampaignLog";
import { createClient } from "@/lib/supabase/client";
import { useCampaign } from "@/lib/campaignContext";
import type { Agent } from "@/lib/types";

const ATRIBUTO_LABELS: Record<string, string> = {
  forca: "Força", agilidade: "Agilidade", constituicao: "Constituição",
  intelecto: "Intelecto", vontade: "Vontade", carisma: "Carisma",
};

export default function AgentSheet({ agentId }: { agentId: string }) {
  const supabase = createClient();
  const router = useRouter();
  const { campaign, userId, can } = useCampaign();
  const [a, setA] = useState<Agent | null>(null);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [atributoPorPericia, setAtributoPorPericia] = useState<Record<string, string>>({});

  const ATRIBUTO_PADRAO: Record<string, string> = {
    "Físicas": "agilidade", "Mentais": "intelecto", "Sociais": "carisma", "Mundo dos Supers": "carisma",
  };

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("agents").select("*").eq("id", agentId).single();
    setA(data as Agent);
    setDirty(false);
    setLoading(false);
  };
  useEffect(() => { load(); }, [agentId]);

  if (loading || !a) return <div className="text-xs text-steel">Consultando dossiê...</div>;

  const podeEditar = a.owner_id === userId || can("manage_agents_others");
  const hpMax = CLASSES_DATA[a.classe].hpBase + a.atributos.constituicao;
  const peMax = a.atributos.vontade + a.grau_personagem;
  const pct = (a.hp_atual / hpMax) * 100;
  const faixa = faixaVida(pct);
  const debuff = debuffPorFaixa(pct);

  const patch = (fn: (s: Agent) => Agent) => { if (!podeEditar) return; setA((s) => (s ? fn(s) : s)); setDirty(true); };

  const salvar = async () => {
    if (!a) return;
    const { id, campaign_id, created_at, updated_at, ...rest } = a;
    const { error } = await supabase.from("agents").update(rest).eq("id", a.id);
    if (!error) setDirty(false); else alert("Erro ao salvar: " + error.message);
  };

  const excluir = async () => {
    if (!confirm("Excluir este agente permanentemente?")) return;
    await supabase.from("agents").delete().eq("id", a.id);
    router.push(`/campanha/${campaign?.id}/agentes`);
  };

  const repLevel = (v: number) => (v > 0 ? `+${v}` : `${v}`);

  return (
    <div className="paper-panel">
      <div className="flex justify-between items-center px-5 py-3 border-b border-paperLine bg-paperDark/40">
        <button onClick={() => router.push(`/campanha/${campaign?.id}/agentes`)} className="text-xs text-ink/60 hover:text-rust flex items-center gap-1">
          <ChevronLeft size={13} /> Voltar aos Agentes
        </button>
        <div className="flex gap-2">
          {!podeEditar && <span className="text-[10px] uppercase tracking-widest text-ink/40 self-center">Somente leitura</span>}
          {podeEditar && dirty && <button onClick={salvar} className="btn-official btn-official-gold"><Save size={13} /> Salvar Alterações</button>}
          {podeEditar && <button onClick={excluir} className="btn-official" style={{ borderColor: "#8c2a1e", color: "#8c2a1e" }}><Trash2 size={13} /> Excluir</button>}
        </div>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start flex-wrap gap-3 border-b-2 border-rust pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full border-2 border-ink/30 flex items-center justify-center text-ink/40">
              <Fingerprint size={26} />
            </div>
            <div>
              <div className="text-[10px] tracking-[0.2em] text-ink/50 uppercase">
                {a.is_npc ? "NPC — Controlado pelo Mestre" : "Registro de Agente"}
              </div>
              <input disabled={!podeEditar} value={a.nome} onChange={(e) => patch((s) => ({ ...s, nome: e.target.value }))}
                className="bg-transparent text-3xl font-display tracking-wide focus:outline-none border-b border-transparent focus:border-rust disabled:opacity-90" />
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-ink/50">Classe / Trilha</div>
            <div className="text-rust font-display">{a.classe} — {a.trilha} ({GRAU_LABELS[a.grau_trilha]})</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* COLUNA ESQUERDA */}
          <div className="space-y-5">
            <div>
              <SectionHeader n="01" tone="paper">Identidade</SectionHeader>
              <Field label="Jogador"><input disabled={!podeEditar} className="input-official" value={a.jogador} onChange={(e) => patch((s) => ({ ...s, jogador: e.target.value }))} /></Field>
              <Field label="Conceito"><textarea disabled={!podeEditar} rows={3} className="input-official" value={a.conceito} onChange={(e) => patch((s) => ({ ...s, conceito: e.target.value }))} /></Field>
              <Field label="Contato Inicial"><input disabled={!podeEditar} className="input-official" value={a.contato} onChange={(e) => patch((s) => ({ ...s, contato: e.target.value }))} /></Field>
            </div>

            <div>
              <SectionHeader n="02" tone="paper">Atributos</SectionHeader>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries({ forca: "FOR", agilidade: "AGI", constituicao: "CON", intelecto: "INT", vontade: "VON", carisma: "CAR" }).map(([k, label]) => (
                  <div key={k} className="bg-paperDark/40 border border-paperLine text-center py-2">
                    <div className="text-[9px] text-ink/50">{label}</div>
                    <input disabled={!podeEditar} type="number" min={1} max={9} value={(a.atributos as any)[k]}
                      onChange={(e) => patch((s) => ({ ...s, atributos: { ...s.atributos, [k]: Math.max(1, parseInt(e.target.value) || 1) } }))}
                      className="w-full bg-transparent text-center text-lg font-display text-rust focus:outline-none" />
                    <div className="mt-1 flex justify-center">
                      <DiceRoller
                        campaignId={campaign!.id}
                        agentId={a.id}
                        rotulo={ATRIBUTO_LABELS[k]}
                        atributoNome={ATRIBUTO_LABELS[k]}
                        atributoValor={(a.atributos as any)[k]}
                        hpPct={pct}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <SectionHeader n="03" tone="paper">Reputação</SectionHeader>
              {[["vought", "Vought International"], ["cia", "CIA (The Boys)"], ["mercado", "Mercado Negro"]].map(([k, label]) => (
                <div key={k} className="mb-2">
                  <div className="flex justify-between text-xs mb-1"><span className="text-ink/70">{label}</span><span className="text-rust font-body">{repLevel((a.reputacao as any)[k])}</span></div>
                  <div className="flex gap-1">
                    {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
                      <button key={v} disabled={!podeEditar} onClick={() => patch((s) => ({ ...s, reputacao: { ...s.reputacao, [k]: v } }))}
                        className={`flex-1 h-5 border text-[9px] ${(a.reputacao as any)[k] === v ? (v < 0 ? "bg-rust border-rustBright text-paper" : "bg-warn border-warn text-ink") : "border-paperLine text-ink/40"}`}>
                        {v > 0 ? `+${v}` : v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <SectionHeader n="07" tone="paper">Linha Vermelha</SectionHeader>
              <textarea disabled={!podeEditar} rows={3} className="input-official italic" style={{ borderStyle: "dashed", borderColor: "#8c2a1e" }} value={a.linha_vermelha}
                onChange={(e) => patch((s) => ({ ...s, linha_vermelha: e.target.value }))} placeholder="O que este agente nunca faria..." />
            </div>
          </div>

          {/* COLUNA CENTRAL */}
          <div className="space-y-5">
            <div>
              <SectionHeader n="04" tone="paper">Recursos</SectionHeader>
              <div className="bg-paperDark/40 border border-paperLine p-3 mb-3">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-[10px] uppercase text-ink/50">Pontos de Vida</span>
                  <span className="text-xs font-body text-ink/50">{a.hp_atual} / {hpMax}</span>
                </div>
                <div className="flex flex-wrap gap-1 mb-2">
                  {Array.from({ length: hpMax }).map((_, i) => (
                    <Pip key={i} tone="hp" filled={i < a.hp_atual} onClick={() => patch((s) => ({ ...s, hp_atual: i + 1 === s.hp_atual ? i : i + 1 }))} />
                  ))}
                </div>
                <div className={`inline-block text-[10px] uppercase tracking-widest px-2 py-1 border ${faixa.cls}`}>{faixa.label}</div>
                {(debuff.testesFisicos !== 0 || debuff.testesGerais !== 0 || debuff.defesa !== 0) && (
                  <div className="mt-2 text-[10px] text-ink/60 leading-relaxed border-t border-paperLine/60 pt-2">
                    <span className="uppercase tracking-widest text-rust">Automático — </span>
                    {debuff.testesGerais !== 0 && <span>{debuff.testesGerais} em todos os testes · </span>}
                    {debuff.testesGerais === 0 && debuff.testesFisicos !== 0 && <span>{debuff.testesFisicos} em testes físicos · </span>}
                    {debuff.defesa !== 0 && <span>{debuff.defesa} em Defesa · </span>}
                    <span>Deslocamento: {debuff.deslocamento}</span>
                  </div>
                )}
              </div>
              <div className="bg-paperDark/40 border border-paperLine p-3">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-[10px] uppercase text-ink/50">Pontos de Esforço</span>
                  <span className="text-xs font-body text-ink/50">{a.pe_atual} / {peMax}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {Array.from({ length: peMax }).map((_, i) => (
                    <Pip key={i} tone="pe" filled={i < a.pe_atual} onClick={() => patch((s) => ({ ...s, pe_atual: i + 1 === s.pe_atual ? i : i + 1 }))} />
                  ))}
                </div>
              </div>
              <Field label="Grau de Personagem">
                <input disabled={!podeEditar} type="number" min={1} className="input-official" value={a.grau_personagem}
                  onChange={(e) => patch((s) => ({ ...s, grau_personagem: Math.max(1, parseInt(e.target.value) || 1) }))} />
              </Field>
            </div>

            <div>
              <SectionHeader n="05" tone="paper">Perícias</SectionHeader>
              <div className="space-y-3">
                {Object.entries(PERICIAS_GROUPS).map(([grupo, lista]) => (
                  <div key={grupo}>
                    <div className="text-[9px] uppercase tracking-widest text-rust mb-1">{grupo}</div>
                    {lista.map((p) => {
                      const atrKey = atributoPorPericia[p] ?? ATRIBUTO_PADRAO[grupo];
                      const atrValor = (a.atributos as any)[atrKey] ?? 0;
                      return (
                        <div key={p} className="flex justify-between items-center gap-1.5 text-xs py-0.5">
                          <span className="text-ink/70 flex-1">{p}</span>
                          <select
                            value={atrKey}
                            onChange={(e) => setAtributoPorPericia((s) => ({ ...s, [p]: e.target.value }))}
                            className="bg-paperDark/30 border border-paperLine text-[9px] text-ink/60 focus:outline-none"
                            title="Atributo somado nesta rolagem"
                          >
                            {Object.entries(ATRIBUTO_LABELS).map(([k, label]) => (
                              <option key={k} value={k}>{label.slice(0, 3).toUpperCase()}</option>
                            ))}
                          </select>
                          <input disabled={!podeEditar} type="number" min={0} max={9} value={a.pericias?.[p] ?? 0}
                            onChange={(e) => patch((s) => ({ ...s, pericias: { ...s.pericias, [p]: parseInt(e.target.value) || 0 } }))}
                            className="w-9 bg-paperDark/30 border border-paperLine text-center font-body focus:outline-none focus:border-rust" />
                          <DiceRoller
                            campaignId={campaign!.id}
                            agentId={a.id}
                            rotulo={p}
                            atributoNome={ATRIBUTO_LABELS[atrKey]}
                            atributoValor={atrValor}
                            periciaNome={p}
                            periciaValor={a.pericias?.[p] ?? 0}
                            hpPct={pct}
                          />
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* COLUNA DIREITA */}
          <div className="space-y-5">
            <div>
              <SectionHeader n="06" icon={Shield} tone="paper">Habilidades de Trilha</SectionHeader>
              <div className="text-[10px] text-ink/50 mb-2">Bônus de Classe: <span className="text-ink/70">{CLASSES_DATA[a.classe].bonus}</span></div>
              <div className="space-y-2">
                {CLASSES_DATA[a.classe].trilhas[a.trilha].map((txt, i) => (
                  <div key={i} className={`p-2 border text-xs ${i <= a.grau_trilha ? "border-rust/50 bg-paperDark/40 text-ink/80" : "border-paperLine/50 text-ink/30"}`}>
                    <div className="text-[9px] uppercase tracking-widest text-rust mb-0.5">{GRAU_LABELS[i]}</div>
                    {txt}
                  </div>
                ))}
              </div>
              {podeEditar && (
                <button onClick={() => patch((s) => ({ ...s, grau_trilha: Math.min(3, s.grau_trilha + 1) }))} className="mt-2 text-[10px] text-rust underline">
                  Avançar para o próximo Grau de Trilha
                </button>
              )}
            </div>

            <div>
              <SectionHeader n="08" icon={Crosshair} tone="paper">Armamento &amp; Equipamento</SectionHeader>
              <textarea disabled={!podeEditar} rows={6} className="input-official" value={a.equipamento} onChange={(e) => patch((s) => ({ ...s, equipamento: e.target.value }))} />
            </div>
          </div>
        </div>

        <div className="mt-6">
          <CampaignLog campaignId={campaign!.id} limit={20} />
        </div>
      </div>
    </div>
  );
}
