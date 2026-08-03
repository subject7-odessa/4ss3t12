"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Save, X } from "lucide-react";
import { CLASSES_DATA, GRAU_LABELS, PERICIAS_GROUPS, ALL_PERICIAS, PE_COST_TABLE } from "@/lib/gameData";
import { Field } from "./ui";
import { createClient } from "@/lib/supabase/client";
import { useCampaign } from "@/lib/campaignContext";

const STEPS = ["Atributos", "Classe", "Trilha", "Perícias", "Equipamento", "Toques Finais"];

function emptyDraft(userId: string) {
  return {
    owner_id: userId,
    is_npc: false,
    nome: "", jogador: "", conceito: "",
    grau_personagem: 1,
    atributos: { forca: 1, agilidade: 1, constituicao: 1, intelecto: 1, vontade: 1, carisma: 1 },
    classe: "Brutamontes",
    trilha: "Lutador",
    grau_trilha: 0,
    pericias: Object.fromEntries(ALL_PERICIAS.map((p) => [p, 0])),
    equipamento: "",
    reputacao: { vought: 0, cia: 0, mercado: 0 },
    contato: "",
    linha_vermelha: "",
  };
}

export default function AgentWizard({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const supabase = createClient();
  const { campaign, userId, can } = useCampaign();
  const [step, setStep] = useState(0);
  const [d, setD] = useState(emptyDraft(userId));
  const [saving, setSaving] = useState(false);

  const setAtr = (k: string, v: string) =>
    setD((s) => ({ ...s, atributos: { ...s.atributos, [k]: Math.max(1, Math.min(9, parseInt(v) || 1)) } }));
  const setPericia = (k: string, v: string) =>
    setD((s) => ({ ...s, pericias: { ...s.pericias, [k]: Math.max(0, Math.min(9, parseInt(v) || 0)) } }));

  const budget = 10 + 2 * d.atributos.intelecto;
  const spent = Object.values(d.pericias).reduce((a, b) => a + b, 0);
  const hpMax = CLASSES_DATA[d.classe].hpBase + d.atributos.constituicao;
  const peMax = d.atributos.vontade + d.grau_personagem;

  const finalize = async () => {
    if (!campaign) return;
    setSaving(true);
    const payload = {
      campaign_id: campaign.id,
      owner_id: d.is_npc ? null : userId,
      is_npc: d.is_npc,
      nome: d.nome,
      jogador: d.jogador,
      conceito: d.conceito,
      grau_personagem: d.grau_personagem,
      atributos: d.atributos,
      classe: d.classe,
      trilha: d.trilha,
      grau_trilha: d.grau_trilha,
      pericias: d.pericias,
      equipamento: d.equipamento,
      reputacao: d.reputacao,
      contato: d.contato,
      linha_vermelha: d.linha_vermelha,
      hp_atual: hpMax,
      pe_atual: peMax,
    };
    const { error } = await supabase.from("agents").insert(payload);
    setSaving(false);
    if (!error) onDone();
    else alert("Erro ao salvar: " + error.message);
  };

  return (
    <div className="paper-panel">
      <div className="flex items-center justify-center gap-2 flex-wrap px-4 py-4 border-b border-paperLine bg-paperDark/50">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <button onClick={() => setStep(i)} className={`text-[11px] uppercase tracking-widest font-display px-2 py-1 ${i === step ? "text-rust" : i < step ? "text-ink/70" : "text-ink/30"}`}>
              {s}
            </button>
            {i < STEPS.length - 1 && <div className="w-6 h-px bg-paperLine" />}
          </div>
        ))}
      </div>

      <div className="p-6">
        {can("manage_agents_others") && (
          <label className="flex items-center gap-2 mb-4 text-xs">
            <input type="checkbox" checked={d.is_npc} onChange={(e) => setD((s) => ({ ...s, is_npc: e.target.checked }))} className="accent-rust" />
            Criar como NPC (sem dono — controlado pelo Mestre)
          </label>
        )}

        {step === 0 && (
          <div>
            <p className="text-xs text-ink/70 mb-4 leading-relaxed">
              Distribua os seis Atributos. Sugestão do manual: <b className="text-rust">3, 3, 2, 2, 1, 1</b>. Nenhum atributo deve começar acima de 4 sem justificativa narrativa.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {Object.entries({ forca: "Força", agilidade: "Agilidade", constituicao: "Constituição", intelecto: "Intelecto", vontade: "Vontade", carisma: "Carisma" }).map(([k, label]) => (
                <div key={k} className="bg-paperDark/60 border border-paperLine text-center py-3">
                  <div className="text-[10px] uppercase tracking-wider text-ink/60 mb-2">{label}</div>
                  <input type="number" min={1} max={9} value={(d.atributos as any)[k]} onChange={(e) => setAtr(k, e.target.value)}
                    className="w-16 bg-transparent text-center text-2xl font-display text-rust focus:outline-none" />
                </div>
              ))}
            </div>
            <button className="mt-4 text-xs text-ink/50 underline hover:text-rust"
              onClick={() => setD((s) => ({ ...s, atributos: { forca: 3, agilidade: 3, constituicao: 2, intelecto: 2, vontade: 1, carisma: 1 } }))}>
              Aplicar distribuição sugerida (3,3,2,2,1,1)
            </button>
          </div>
        )}

        {step === 1 && (
          <div>
            <p className="text-xs text-ink/70 mb-4">Escolha a Classe do agente.</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {Object.entries(CLASSES_DATA).map(([nome, c]) => (
                <button key={nome} onClick={() => setD((s) => ({ ...s, classe: nome, trilha: Object.keys(c.trilhas)[0] }))}
                  className={`text-left p-4 border ${d.classe === nome ? "border-rust bg-paperDark/60" : "border-paperLine bg-paper hover:border-ink/40"}`}>
                  <div className="font-display uppercase tracking-wide flex items-center justify-between">
                    {nome} {d.classe === nome && <Check size={14} className="text-rust" />}
                  </div>
                  <div className="text-[10px] text-ink/50 mb-1">HP: {c.hpBase} + Constituição</div>
                  <div className="text-xs text-ink/70">{c.bonus}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <p className="text-xs text-ink/70 mb-4">Trilha dentro de <b className="text-rust">{d.classe}</b> e Grau atual.</p>
            <div className="grid sm:grid-cols-3 gap-3 mb-5">
              {Object.keys(CLASSES_DATA[d.classe].trilhas).map((t) => (
                <button key={t} onClick={() => setD((s) => ({ ...s, trilha: t }))}
                  className={`p-3 border font-display uppercase text-xs tracking-wide ${d.trilha === t ? "border-rust text-rust bg-paperDark/60" : "border-paperLine text-ink/80 bg-paper hover:border-ink/40"}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {CLASSES_DATA[d.classe].trilhas[d.trilha].map((txt, i) => (
                <label key={i} className={`flex gap-3 p-3 border cursor-pointer ${d.grau_trilha === i ? "border-rust bg-paperDark/60" : "border-paperLine bg-paper"}`}>
                  <input type="radio" checked={d.grau_trilha === i} onChange={() => setD((s) => ({ ...s, grau_trilha: i }))} className="mt-1 accent-rust" />
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-rust mb-0.5">{GRAU_LABELS[i]} · {PE_COST_TABLE[i][1]}</div>
                    <div className="text-xs text-ink/80">{txt}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-ink/70">Distribua os pontos de Perícia (nenhuma acima de 5).</p>
              <div className={`text-xs font-body px-3 py-1 border ${spent > budget ? "border-rust text-rust" : "border-paperLine text-ink/70"}`}>
                {spent} / {budget} pontos
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Object.entries(PERICIAS_GROUPS).map(([grupo, lista]) => (
                <div key={grupo}>
                  <div className="text-[10px] uppercase tracking-widest text-rust border-b border-paperLine pb-1 mb-2">{grupo}</div>
                  {lista.map((p) => (
                    <div key={p} className="flex items-center justify-between py-1 text-xs">
                      <span className="text-ink/70">{p}</span>
                      <input type="number" min={0} max={5} value={(d.pericias as any)[p]} onChange={(e) => setPericia(p, e.target.value)}
                        className="w-12 bg-paperDark/40 border border-paperLine text-center py-0.5 font-body focus:outline-none focus:border-rust" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <Field label="Arsenal e equipamento de campo">
            <textarea rows={5} className="input-official" placeholder="ex.: Fuzil de Assalto Compacto Cat. II, Silenciador · Colete Cat. II"
              value={d.equipamento} onChange={(e) => setD((s) => ({ ...s, equipamento: e.target.value }))} />
          </Field>
        )}

        {step === 5 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Nome / Codinome"><input className="input-official" value={d.nome} onChange={(e) => setD((s) => ({ ...s, nome: e.target.value }))} /></Field>
            <Field label="Jogador"><input className="input-official" value={d.jogador} onChange={(e) => setD((s) => ({ ...s, jogador: e.target.value }))} /></Field>
            <Field label="Grau de Personagem"><input type="number" min={1} className="input-official" value={d.grau_personagem} onChange={(e) => setD((s) => ({ ...s, grau_personagem: Math.max(1, parseInt(e.target.value) || 1) }))} /></Field>
            <Field label="Contato Inicial"><input className="input-official" value={d.contato} onChange={(e) => setD((s) => ({ ...s, contato: e.target.value }))} /></Field>
            <div className="sm:col-span-2">
              <Field label="Conceito"><textarea rows={3} className="input-official" value={d.conceito} onChange={(e) => setD((s) => ({ ...s, conceito: e.target.value }))} /></Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="O que este agente nunca faria"><textarea rows={2} className="input-official" value={d.linha_vermelha} onChange={(e) => setD((s) => ({ ...s, linha_vermelha: e.target.value }))} /></Field>
            </div>
            <div className="sm:col-span-2 bg-paperDark/50 border border-paperLine p-4 flex flex-wrap gap-8">
              <div><div className="text-[10px] uppercase text-ink/50">PV</div><div className="text-2xl font-display text-rust">{hpMax}</div></div>
              <div><div className="text-[10px] uppercase text-ink/50">PE</div><div className="text-2xl font-display text-ink">{peMax}</div></div>
              <div><div className="text-[10px] uppercase text-ink/50">Classe / Trilha</div><div className="text-sm mt-1">{d.classe} — {d.trilha}</div></div>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center p-4 border-t border-paperLine bg-paperDark/40">
        <button onClick={onCancel} className="btn-official"><X size={13} /> Cancelar</button>
        <div className="flex gap-2">
          {step > 0 && <button onClick={() => setStep((s) => s - 1)} className="btn-official"><ChevronLeft size={13} /> Voltar</button>}
          {step < STEPS.length - 1
            ? <button onClick={() => setStep((s) => s + 1)} className="btn-official btn-official-primary">Avançar <ChevronRight size={13} /></button>
            : <button onClick={finalize} disabled={!d.nome || saving} className="btn-official btn-official-gold"><Save size={13} /> {saving ? "Salvando..." : "Finalizar Agente"}</button>}
        </div>
      </div>
    </div>
  );
}
