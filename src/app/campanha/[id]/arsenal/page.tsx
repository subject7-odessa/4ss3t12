"use client";

import { useState } from "react";
import { Crosshair, Skull, Shield, AlertTriangle } from "lucide-react";
import { SectionHeader, Table } from "@/components/ui";
import {
  ESTRUTURAS, CANOS, MECANISMOS, CORONHAS, ALCANCE_STEPS, romanize,
  ARSENAL_HISTORICO, ARMAS_CORPO_A_CORPO, PROTECOES,
} from "@/lib/gameData";

export default function ArsenalPage() {
  const [estrutura, setEstrutura] = useState("Padrão");
  const [cano, setCano] = useState("Padrão (nenhum)");
  const [mecanismo, setMecanismo] = useState("Semiautomático");
  const [coronha, setCoronha] = useState("Padrão (nenhuma)");

  const e = ESTRUTURAS[estrutura], c = CANOS[cano], m = MECANISMOS[mecanismo], co = CORONHAS[coronha];
  const catNum = Math.max(1, e.cat + c.cat + m.cat + co.cat);
  const peso = Math.max(1, e.peso + c.peso + m.peso + co.peso);
  const alcanceIdx = Math.max(0, Math.min(2, e.alcance + c.alcance + co.alcance));
  const cadencia = m.cad === -99 ? 1 : Math.max(1, e.cad + m.cad);
  const restrita = catNum >= 3;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-wide mb-1">Arsenal</h2>
        <p className="text-xs text-steel">Montagem modular (Cap. 7), Arsenal Histórico, armas corpo a corpo e proteções.</p>
      </div>

      <div>
        <SectionHeader n="7.1–7.3" icon={Crosshair}>Calculadora de Montagem de Arma</SectionHeader>
        <div className="paper-panel p-5">
          <div className="grid sm:grid-cols-4 gap-3 mb-5">
            {[["Estrutura", estrutura, setEstrutura, ESTRUTURAS], ["Cano", cano, setCano, CANOS], ["Mecanismo", mecanismo, setMecanismo, MECANISMOS], ["Coronha", coronha, setCoronha, CORONHAS]].map(([label, val, setter, obj]: any) => (
              <div key={label}>
                <label className="block text-[10px] uppercase tracking-wider text-ink/60 mb-1">{label}</label>
                <select className="input-official" value={val} onChange={(ev) => setter(ev.target.value)}>
                  {Object.keys(obj).map((k) => <option key={k}>{k}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-paperDark/40 border border-paperLine p-3 text-center">
              <div className="text-[9px] uppercase text-ink/50">Categoria</div>
              <div className="text-2xl font-display text-rust">{romanize(catNum)}</div>
            </div>
            <div className="bg-paperDark/40 border border-paperLine p-3 text-center">
              <div className="text-[9px] uppercase text-ink/50">Peso</div>
              <div className="text-2xl font-display">{peso}</div>
            </div>
            <div className="bg-paperDark/40 border border-paperLine p-3 text-center">
              <div className="text-[9px] uppercase text-ink/50">Alcance</div>
              <div className="text-lg font-display mt-1.5">{ALCANCE_STEPS[alcanceIdx]}</div>
            </div>
            <div className="bg-paperDark/40 border border-paperLine p-3 text-center">
              <div className="text-[9px] uppercase text-ink/50">Cadência</div>
              <div className="text-2xl font-display">{cadencia}</div>
            </div>
          </div>
          {restrita && (
            <div className="mt-3 flex items-center gap-2 text-xs text-rust border border-rust bg-rust/10 px-3 py-2">
              <AlertTriangle size={14} /> Equipamento Restrito (Cat. III+) — exige autorização de facção ou origem no mercado negro.
            </div>
          )}
          {mecanismo === "Ferrolho" && <div className="mt-2 text-[10px] text-ink/50">Ferrolho: dano +1 dado, cadência travada em 1 (já refletido acima).</div>}
        </div>
      </div>

      <div>
        <SectionHeader n="7.3">Acessórios Especiais</SectionHeader>
        <Table head={["Acessório", "Efeito"]} rows={[
          ["Sistema Anti-Super (Cat. +I)", "Ignora 5 pontos de Resistência Física de alvos Supers."],
          ["Silenciador", "+5 Furtividade ao disparar, mas -1 dado de dano."],
          ["Braços Mecânicos", "+2 Força para manejo de arma pesada; exige manutenção a cada interlúdio."],
          ["Armas Embutidas", "DT de Percepção do observador +10; recarga exige ação extra."],
          ["Mira Telescópica", "+2 Pontaria a longa distância, -2 a curta distância."],
          ["Carregador Estendido", "Dobra disparos antes de recarregar, +1 Peso."],
          ["Munição Perfurante", "Ignora metade da RF de coberturas e blindagens comuns."],
        ]} />
      </div>

      <div><SectionHeader n="7.6" icon={Skull}>Arsenal Histórico (1984)</SectionHeader><Table head={["Arma", "Categoria de Uso", "Cat.", "Dano", "Alcance", "Cad.", "Peso", "Nota Tática"]} rows={ARSENAL_HISTORICO} /></div>
      <div><SectionHeader n="7.7">Armas Corpo a Corpo</SectionHeader><Table head={["Arma", "Peso", "Dano", "Efeito"]} rows={ARMAS_CORPO_A_CORPO} /></div>
      <div><SectionHeader n="7.8" icon={Shield}>Proteções e Equipamento Defensivo</SectionHeader><Table head={["Equipamento", "Protege Contra", "RD / Efeito", "Penalidade"]} rows={PROTECOES} /></div>
    </div>
  );
}
