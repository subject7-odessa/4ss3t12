"use client";

import { useState } from "react";
import { Dice5 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { rollCheck } from "@/lib/dice";
import { modificadorDebuff } from "@/lib/gameData";

interface DiceRollerProps {
  campaignId: string;
  agentId: string | null;
  rotulo: string;              // ex: "Percepção", "Ataque (Luta)"
  atributoNome?: string;
  atributoValor?: number;
  periciaNome?: string;        // usado pra saber se é perícia física (debuff)
  periciaValor?: number;
  hpPct?: number;               // % de vida atual do agente — pra aplicar debuff automático
  onRolled?: (formula: string, total: number) => void;
}

/**
 * Botão de dado (ícone) que rola 2d10 + Atributo + Perícia no servidor
 * (Postgres), aplicando automaticamente o debuff de Faixa de Vida
 * quando hpPct é informado. Mostra a fórmula completa por alguns
 * segundos ao lado do botão, ex: "9+7+3+2-1 = 20".
 */
export default function DiceRoller({
  campaignId, agentId, rotulo,
  atributoNome, atributoValor = 0,
  periciaNome, periciaValor = 0,
  hpPct, onRolled,
}: DiceRollerProps) {
  const supabase = createClient();
  const [rolling, setRolling] = useState(false);
  const [resultado, setResultado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const debuff = hpPct !== undefined ? modificadorDebuff(hpPct, periciaNome) : 0;

  const rolar = async () => {
    setRolling(true);
    setErro(null);
    try {
      const roll = await rollCheck(supabase, {
        campaignId,
        agentId,
        rotulo,
        atributoNome,
        atributoValor,
        periciaNome,
        periciaValor,
        modificador: debuff,
      });
      setResultado(roll.formula);
      onRolled?.(roll.formula, roll.total);
      setTimeout(() => setResultado(null), 6000);
    } catch (e: any) {
      setErro(e.message ?? "Erro ao rolar");
      setTimeout(() => setErro(null), 4000);
    } finally {
      setRolling(false);
    }
  };

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        onClick={rolar}
        disabled={rolling}
        title={`Rolar ${rotulo}${debuff ? ` (debuff automático ${debuff})` : ""}`}
        className="w-6 h-6 flex items-center justify-center border border-paperLine text-ink/50 hover:text-rust hover:border-rust transition-colors disabled:opacity-40"
      >
        <Dice5 size={13} className={rolling ? "animate-spin" : ""} />
      </button>
      {resultado && (
        <span className="text-[11px] font-body px-1.5 py-0.5 bg-ink text-warn border border-warn/40 whitespace-nowrap">
          {rotulo} = {resultado}
        </span>
      )}
      {erro && <span className="text-[10px] text-rust">{erro}</span>}
    </div>
  );
}
