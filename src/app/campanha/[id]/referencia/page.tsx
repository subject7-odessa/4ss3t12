"use client";

import { AlertTriangle } from "lucide-react";
import { SectionHeader, Table } from "@/components/ui";
import { DT_TABLE, PE_COST_TABLE, FAIXAS_VIDA_TABLE, CONDICOES } from "@/lib/gameData";

export default function ReferenciaPage() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-wide mb-1">Referência Rápida</h2>
        <p className="text-xs text-steel">Tudo que o Mestre consulta durante a mesa, num só lugar.</p>
      </div>

      <div><SectionHeader n="2.1">Dificuldades de Teste — 2d10 + Atributo + Perícia ≥ DT</SectionHeader><Table head={["Dificuldade", "DT", "Exemplo"]} rows={DT_TABLE} /></div>

      <div>
        <SectionHeader n="3">Contra-Ataque — Margem de Sucesso na Defesa</SectionHeader>
        <Table head={["Margem", "Efeito"]} rows={[
          ["5 ou mais", "Reação Imediata — ataque rápido ou reposicionamento sem provocar oportunidade."],
          ["10 ou mais", "Punição Crítica — efeito crítico automático ou desativa vantagem/equipamento do atacante."],
        ]} />
      </div>

      <div><SectionHeader n="2.3">Custo de Habilidades de Trilha por Grau</SectionHeader><Table head={["Grau", "Custo"]} rows={PE_COST_TABLE} /></div>
      <div><SectionHeader n="8.1">Faixas de Vida</SectionHeader><Table head={["Faixa", "% da Vida Máxima", "Penalidade"]} rows={FAIXAS_VIDA_TABLE} /></div>
      <div><SectionHeader n="8.2">Glossário de Condições</SectionHeader><Table head={["Condição", "Efeito"]} rows={CONDICOES} /></div>

      <div>
        <SectionHeader n="10.1">Tabela de Dano Massivo</SectionHeader>
        <Table head={["Dano Recebido", "Teste", "Falha"]} rows={[
          ["50% da Vida Máxima", "Constituição DT 15", "Atordoado por 1 rodada."],
          ["Mais que a Vida Restante", "Constituição DT 20", "Mutilação ou morte instantânea, à escolha do Mestre."],
        ]} />
      </div>

      <div>
        <SectionHeader n="10.2" icon={AlertTriangle}>Letalidade Odessa (Grau IV)</SectionHeader>
        <p className="text-xs text-ink/70 leading-relaxed">
          Ataques críticos de um Odessa contra humanos comuns resultam em morte instantânea — sem teste de Resistência, sem Bloqueio parcial.
          Reestruture o combate inteiramente em torno de sobrevivência, sabotagem e Composto V experimental.
        </p>
      </div>

      <div>
        <SectionHeader n="10.3">Estrutura de Missão em 3 Atos</SectionHeader>
        <Table head={["Ato", "Foco"]} rows={[
          ["1. O Contrato", "Facção oferece o trabalho ou a ameaça surge; define alvo, prazo e restrições."],
          ["2. A Infiltração", "Investigação, Tecnologia, Enganação — primeiro contato com a oposição."],
          ["3. O Confronto e o Fallout", "Clímax com o alvo; reserve tempo para consequências narrativas."],
        ]} />
      </div>

      <div>
        <SectionHeader n="C">Glossário</SectionHeader>
        <Table head={["Termo", "Definição"]} rows={[
          ["Composto V", "Substância na origem de todos os poderes Super."],
          ["DT", "Dificuldade de Teste — valor que 2d10+Atributo+Perícia precisa igualar/superar."],
          ["Interlúdio", "Pausa narrativa entre missões — recupera PE e cura estendida."],
          ["Odessa", "Apelido para Supers de Grau IV."],
          ["PE", "Pontos de Esforço — reserva usada para habilidades de Trilha."],
        ]} />
      </div>
    </div>
  );
}
