export const PERICIAS_GROUPS: Record<string, string[]> = {
  "Físicas": ["Atletismo", "Acrobacia", "Furtividade", "Luta", "Pontaria", "Pilotagem"],
  "Mentais": ["Investigação", "Medicina", "Tecnologia", "Ciências", "Tática", "Percepção"],
  "Sociais": ["Persuasão", "Intimidação", "Enganação", "Atuação", "Diplomacia"],
  "Mundo dos Supers": ["Celebridade", "Vought", "Influência"],
};
export const ALL_PERICIAS = Object.values(PERICIAS_GROUPS).flat();

export const GRAU_LABELS = ["Grau I", "Grau II", "Grau III", "Grau IIII"];
export const PE_COST_TABLE: [string, string][] = [
  ["Grau I", "1 PE"], ["Grau II", "2 PE"], ["Grau III", "3 PE"], ["Grau IIII", "4–5 PE"],
];

export interface ClasseData {
  hpBase: number;
  bonus: string;
  trilhas: Record<string, string[]>;
}

export const CLASSES_DATA: Record<string, ClasseData> = {
  "Brutamontes": {
    hpBase: 20,
    bonus: "+1d6 de dano corpo a corpo, mais metade da Força (arredondada para baixo), em ataques desarmados ou com arma branca.",
    trilhas: {
      "Lutador": [
        "1 PE: ao acertar um golpe corpo a corpo, +1d6 de dano extra (1x/rodada).",
        "2 PE: acerto vira golpe atordoante — alvo sofre Atordoado por 1 rodada, além do dano normal.",
        "Acumula Pontos de Impulso em golpes consecutivos sem falhar: manobra Ampla (atinge todos os adjacentes) ou Sanguínea (dano bônus crescente).",
        "4 PE: Frenesi por 1 rodada — todos os ataques corpo a corpo viram acertos críticos automáticos.",
      ],
      "Sentinela": [
        "+5 Pontos de Vida adicionais permanentes.",
        "2 PE: intercepta um ataque destinado a um aliado, tornando-se o novo alvo.",
        "Resistência Física 10 permanente contra ataques físicos.",
        "5 PE: Resistência Física salta para 20 por uma cena; ao chegar a 0 PV, ainda pode agir antes de cair.",
      ],
      "Militar": [
        "Errou o tiro? 1 PE: Fogo de Supressão — alvo sofre -2 na próxima ação.",
        "Acumula Pontos de Comando ao coordenar o time: reposicionamento gratuito ou vantagem coordenada.",
        "3 PE: ação de ataque extra na mesma rodada.",
        "5 PE: Modo de Supressão Total — cada acerto no mesmo alvo aumenta o dano do próximo ataque.",
      ],
    },
  },
  "Técnico": {
    hpBase: 10,
    bonus: "Acesso privilegiado a dispositivos de campo; modifica equipamentos improvisadamente sem oficina.",
    trilhas: {
      "Hacker": [
        "Teste de Tecnologia em sistema já identificado vira ação rápida (em vez de completa).",
        "Ao vencer Tecnologia ou Investigação, recebe uma informação adicional relevante.",
        "3 PE: controla câmeras, portas eletrônicas e torretas próximas por uma cena inteira.",
        "5 PE: rompe qualquer segurança digital padrão da Vought sem teste, por uma cena inteira.",
      ],
      "Perito": [
        "1x/sessão: usa Intelecto no lugar do Atributo normal de uma Perícia física.",
        "Vantagem (3d10, 2 melhores) em Investigação ou Intimidação em interrogatórios formais.",
        "Cada pista extra na mesma cena dá +1 cumulativo (máx +5) ao próximo teste de Investigação.",
        "Imune a manipulação psicológica de Grau I/II; 1x/sessão narra uma pista crítica automática.",
      ],
      "Eletromecânico": [
        "+5 permanente em Tecnologia (reparo e manutenção).",
        "1 PE: repara equipamento danificado ou destrava sistema mecânico em ação rápida.",
        "2 PE: monta ferramenta/dispositivo improvisado a partir de sucata (efeito de item de campo simples).",
        "1x/sessão, sem custo de PE: já tinha preparado exatamente o item certo para a situação.",
      ],
    },
  },
  "Mestre de Armas": {
    hpBase: 15,
    bonus: "Alterna entre categorias de arma sem penalidade de treinamento; reconhece fraquezas de qualquer armamento em campo.",
    trilhas: {
      "Piromaníaco": [
        "Usa Intelecto no lugar de Agilidade para calcular a DT ao posicionar/detonar explosivos.",
        "2 PE: explosivo posicionado causa dano estrutural adicional (compromete paredes/pisos reforçados).",
        "Raio de efeito de explosivos +50%, dano de área +1d6.",
        "Sacrifício absoluto: detona carga implantada no próprio corpo — dano massivo em área, ao custo da própria vida.",
      ],
      "Mercenário": [
        "Troca de arma como ação livre, sem penalidade de tempo.",
        "1 PE: marca um alvo por uma cena — aliados que o atacarem ganham +2 no ataque.",
        "Acumula Pontos de Ritmo em ataques consecutivos, trocando-os por ações extras de combate.",
        "Akimbo: dispara duas armas de Categoria II ou menor simultaneamente, sem penalidade de precisão.",
      ],
      "Atirador de Elite": [
        "Mirar sem disparar acumula +1d6 de dano no próximo tiro (máx +3d6).",
        "Ignora completamente penalidades de alcance longo em Pontaria.",
        "Soma metade da Agilidade como dano adicional em tiros de longa distância.",
        "Acerto crítico a longa distância causa o dano máximo possível da arma, sem rolagem.",
      ],
    },
  },
  "Químico": {
    hpBase: 8,
    bonus: "+5 em testes de Constituição contra toxinas e venenos; sintetiza substâncias de campo com equipamento mínimo.",
    trilhas: {
      "Médico": [
        "2 PE + ação completa: restaura 2d10 PV a um aliado ferido com kit médico.",
        "2 PE: remove uma condição negativa (Sangramento, Atordoado, Fatigado) de um aliado.",
        "1x/sessão, 5 PE + Medicina DT 20: reverte uma morte muito recente (Procedimento Extremo).",
        "Estabiliza um aliado Morrendo como ação rápida, mesmo sob fogo direto.",
      ],
      "Farmacêutico": [
        "1x/interlúdio, sem custo: Estimulante Básico restaura 1d6 PV ou remove Fadiga leve.",
        "2 PE: dose concede +2 em Defesa ou +1 categoria de Deslocamento por uma cena.",
        "Sintetiza uma dose experimental e instável de Composto V para um aliado que aceite o risco.",
        "4 PE: aliado ganha ação padrão extra na rodada, ao custo de -2 em todos os testes na rodada seguinte.",
      ],
      "Toxicologista": [
        "Veneno de contato/ingestão: 1d6 de dano fixo por rodada, por 3 rodadas, ignora Resistência Física.",
        "Contamina áreas, bebidas ou o ar de um ambiente fechado, afetando múltiplos alvos.",
        "Cria toxinas experimentais com efeitos além de dano — paralisia, alucinação, perda temporária de Atributo.",
        "Toxinas em Supers acumulam penalidades progressivas nos Atributos a cada rodada que persistirem.",
      ],
    },
  },
  "Enganador": {
    hpBase: 8,
    bonus: "Manipulação de reputação — altera temporariamente como NPCs e facções o percebem.",
    trilhas: {
      "Espião": [
        "Vantagem (3d10, 2 melhores) no primeiro teste social ou de Furtividade de cada cena nova.",
        "Ataque contra alvo desprevenido causa +1d6 de dano adicional (ataque furtivo).",
        "Assume identidades falsas completas; vantagem em Atuação para imitar maneirismos específicos.",
        "Observar um alvo por uma cena revela automaticamente seu medo central e motivação oculta.",
      ],
      "Manipulador": [
        "Influencia levemente o humor de um NPC através de uma breve conversa, sem teste (efeitos triviais).",
        "+5 permanente em Persuasão.",
        "3 PE: planta uma sugestão que o alvo acredita ter tido sozinho (Vontade do alvo em desvantagem).",
        "Alvo sob influência prolongada pode ser levado a sacrifícios extremos — arbitrar com cautela.",
      ],
      "Golpista": [
        "+5 permanente em Enganação usada para blefar.",
        "1x/cena, sem custo de PE: já tinha preparado um item simples ou rota de fuga com antecedência.",
        "2 PE: repete um teste social falho, alegando uma reviravolta de última hora.",
        "1x/sessão: transforma uma falha crítica (própria ou de um aliado) em sucesso narrativo — Oportunidade no Caos.",
      ],
    },
  },
};

export const DT_TABLE: [string, string, string][] = [
  ["Trivial", "8", "Arrombar uma porta de madeira comum sem pressa."],
  ["Fácil", "11", "Rastrear um alvo por uma rua movimentada."],
  ["Rotineira sob pressão", "14", "Trocar o carregador durante um tiroteio."],
  ["Difícil", "17", "Decifrar um arquivo corporativo criptografado em minutos."],
  ["Muito Difícil", "20", "Persuadir um executivo da Vought a trair a própria empresa."],
  ["Heróica / Quase Impossível", "23–25", "Desarmar uma bomba experimental de Composto V sem manual."],
];

export const FAIXAS_VIDA_TABLE: [string, string, string][] = [
  ["Saudável", "> 75%", "Nenhuma penalidade."],
  ["Ferido", "51–75%", "-1 em todos os testes físicos."],
  ["Gravemente Ferido", "26–50%", "-2 em testes físicos, -1 em Defesa, Deslocamento cai uma categoria."],
  ["Criticamente Ferido", "1–25%", "-3 em todos os testes, -2 em Defesa, Deslocamento pela metade."],
  ["Morrendo", "0", "Teste de Constituição DT 15 por rodada; 3 falhas acumuladas = óbito."],
];

export const CONDICOES: [string, string][] = [
  ["Atordoado", "Sem ações na rodada; -5 em Defesa enquanto durar."],
  ["Em Chamas", "Dano contínuo no início de cada rodada até ser extinto."],
  ["Sangramento", "Perde PV no início do turno; dobra se não tratado em 2 rodadas."],
  ["Exposto", "O próximo ataque contra o alvo ignora qualquer resistência/redução de dano."],
  ["Fatigado", "-2 em todos os testes até um descanso completo."],
  ["Nauseado", "Não pode agir com concentração fina (perícias mentais/precisão)."],
  ["Cego", "Testes visuais em desvantagem (3d10, 2 piores); ataques contra ele ganham +2."],
  ["Imobilizado", "Não pode se mover voluntariamente até se libertar."],
];

export const GRAUS_SUPERS: [string, string][] = [
  ["Grau I", "Habilidades utilitárias ou menores. Perigosos para civis, manejáveis por equipe profissional com armamento padrão."],
  ["Grau II", "Heróis regionais. Exigem armamento Categoria III e táticas de cerco coordenadas — nunca confronto direto isolado."],
  ["Grau III", "Elite da Vought. Confronto direto altamente desencorajado — depende de sabotagem, infiltração, armas experimentais."],
  ["Grau IV (Odessa)", "Ápice da escala. Enfrentar sem preparação massiva é suicídio. Evento raro e central na crônica."],
];

export const TABELA_INSTABILIDADE: [string, string, string][] = [
  ["1", "Densidade Hipertrófica", "Força sobre-humana bruta. Falha crítica: Dano de Constituição igual à Margem de Falha."],
  ["2", "Projeção de Energia Instável", "Eletrônicos a até 5m sofrem Sobrecarregado enquanto o poder estiver ativo."],
  ["3", "Carapaça Dérmica", "Resistência Física 10, mas Agilidade -2 permanente enquanto formada."],
  ["4", "Pulso Metabólico", "Velocidade extrema; ao fim do uso, Fatigado (-2 em tudo) até descanso completo."],
  ["5", "Ressonância Neurológica", "Medo/alucinação em alvos próximos; cada ativação causa 1 dano à Vontade do próprio Super."],
  ["6", "Ruptura Ambiental", "Altera matéria diretamente. Uso em público garante testemunhas e atenção da imprensa/Vought."],
];

export const FACCOES: [string, string][] = [
  ["Vought International", "Tecnologia Categoria V e Composto V controlado — ao custo de vigilância total e visibilidade no 'banco de dados de alvos'."],
  ["CIA (The Boys)", "Inteligência estratégica e esconderijos fantasmas — recursos limitados, tecnologia obsoleta, mas invisibilidade garantida."],
  ["Mercado Negro", "Armas ilegais até Categoria V e informações proibidas — ao risco constante de traição."],
];

export const REP_EFEITOS: [string, string][] = [
  ["+3", "Acesso irrestrito a recursos de Categoria IV; a facção intervém ativamente para proteger o agente."],
  ["+1 a +2", "Favores concedidos com facilidade; descontos/bônus em testes de Influência."],
  ["0", "Relação neutra — tratado como qualquer contratado externo."],
  ["-1 a -2", "Favores negados ou a preços exorbitantes; a facção monitora com desconfiança."],
  ["-3", "A facção trata o agente como alvo ativo — informações usadas contra ele, encontros hostis."],
];

export const ARSENAL_HISTORICO: string[][] = [
  ["M16A1", "Fuzil", "II", "1d10", "Médio-Longo", "2", "3", "Rajada de 3 tiros sem custo extra de PE (modo Automático até esse limite)."],
  ["AK-74", "Fuzil", "II", "1d10+1", "Médio", "2", "3", "Nunca emperra em falha de Manutenção; -1 adicional em alcance Longo."],
  ["Ingram MAC-10", "Submetralhadora", "I", "1d8", "Curto", "3", "2", "Fora do alcance curto, penalidade sobe para -5."],
  ["PPSh-41", "Submetralhadora", "II", "1d8+1", "Curto-Médio", "3", "3", "Tambor de 71 tiros (Carregador Estendido sem gastar slot)."],
  ["Remington 870", "Escopeta", "II", "2d8", "Curto", "1", "3", "Pode ser sacada como ação livre 1x/cena."],
  ["Colt M1911A1", "Pistola", "I", "1d8", "Curto-Médio", "1", "1", "Punição Crítica sofrida pelo atacante causa +1 dado extra."],
  ["PKM", "Metralhadora", "IV", "1d10", "Longo", "3", "4", "Só disparada em movimento com Força 4+ ou Brutamontes."],
  ["SVD Dragunov", "Rifle de Precisão", "III", "2d10", "Longo", "1", "3", "Pode disparar 2º tiro sem repetir Mira (metade do bônus)."],
  ["RPG-7", "Lançador", "V", "4d10 (raio 5m)", "Médio", "1", "5", "Backblast expõe posição — Furtividade do time cai a 0 na rodada seguinte."],
];

export const ARMAS_CORPO_A_CORPO: string[][] = [
  ["Pé de Cabra", "Leve", "1d6+1", "+5 em Força para arrombar; Contundente (Atordoado) ou Perfurante (força brecha)."],
  ["Marreta", "Pesada", "2d8", "Dano dobrado contra portas/veículos/estruturas; Punição Crítica sofrida deixa Desprevenido."],
  ["Machete", "Leve", "1d8", "+2 contra vegetação/amarras; vantagem em Atletismo em mata fechada."],
  ["Arma de Oportunidade", "Leve", "1d4", "Quebra após o 1º efeito crítico causado ou sofrido."],
];

export const PROTECOES: string[][] = [
  ["Capacete Balístico", "Balístico (crítico na cabeça)", "Reduz um grau a severidade de Punição Crítica na cabeça.", "-2 Percepção auditiva com viseira fechada."],
  ["Colete à Prova de Balas", "Balístico", "RF +3 (Cat. II) ou +5 (Cat. III) só contra arma de fogo.", "-1 Atletismo/Acrobacia; não protege contra corpo a corpo."],
  ["Máscara de Gás", "Químico/gasoso", "Imune a Nauseado e toxinas respiratórias.", "-2 Percepção visual e Pontaria a longa distância."],
  ["Escudo de Chumbo", "Radiológico/energia", "RF +8 contra Projeção de Energia e Ruptura Ambiental.", "Ocupa as duas mãos; Deslocamento cai uma categoria."],
  ["Traje Hazmat", "Químico/biológico", "+5 Constituição contra toxinas/Composto V no ar.", "-2 Agilidade/Furtividade; vistoso."],
];

export const ESTRUTURAS: Record<string, { cat: number; peso: number; alcance: number; cad: number; slots: number }> = {
  "Compacta": { cat: 1, peso: 1, alcance: 0, cad: 1, slots: 1 },
  "Padrão": { cat: 2, peso: 2, alcance: 1, cad: 1, slots: 1 },
  "Militar": { cat: 3, peso: 3, alcance: 1, cad: 2, slots: 2 },
  "Pesada": { cat: 4, peso: 4, alcance: 2, cad: 2, slots: 2 },
};
export const CANOS: Record<string, { cat: number; peso: number; alcance: number }> = {
  "Padrão (nenhum)": { cat: 0, peso: 0, alcance: 0 },
  "Curto": { cat: -1, peso: -1, alcance: -1 },
  "Longo": { cat: 1, peso: 0, alcance: 1 },
  "Precisão": { cat: 1, peso: 1, alcance: 2 },
};
export const MECANISMOS: Record<string, { cat: number; peso: number; cad: number }> = {
  "Semiautomático": { cat: 0, peso: 0, cad: 0 },
  "Ferrolho": { cat: 0, peso: 0, cad: -99 },
  "Automático": { cat: 1, peso: 0, cad: 1 },
  "Supressão": { cat: 2, peso: 1, cad: 2 },
};
export const CORONHAS: Record<string, { cat: number; peso: number; alcance: number }> = {
  "Padrão (nenhuma)": { cat: 0, peso: 0, alcance: 0 },
  "Retrátil": { cat: -1, peso: -1, alcance: 0 },
  "Reforçada": { cat: 0, peso: 0, alcance: 0 },
  "Estabilizada": { cat: 0, peso: 0, alcance: 1 },
};
export const ALCANCE_STEPS = ["Curto", "Médio", "Longo"];

export function romanize(n: number): string {
  if (n <= 0) return "0";
  const map = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
  return map[n] || `${n}`;
}

export function faixaVida(pct: number): { label: string; cls: string } {
  // Selo com fundo/borda garantindo contraste sobre o papel — a versão anterior usava
  // "warn" (dourado) como cor de texto direto, que ficava quase invisível em cima do
  // papel (mesma faixa de tom). Agora cada faixa tem uma combinação testada pra ficar
  // legível sempre em cima de paper/paperDark.
  if (pct <= 0) return { label: "Morrendo", cls: "bg-ink text-paper border-rustBright" };
  if (pct <= 25) return { label: "Criticamente Ferido", cls: "bg-rust/85 text-paper border-rustBright" };
  if (pct <= 50) return { label: "Gravemente Ferido", cls: "text-warnPaper border-warnPaper bg-transparent" };
  if (pct <= 75) return { label: "Ferido", cls: "text-ink border-ink/50 bg-transparent" };
  return { label: "Saudável", cls: "text-approve border-approve bg-transparent" };
}

// Perícias consideradas "físicas" para efeito da seção 8.1 (Sistema de
// Ferimentos e Condições) — usadas pra saber onde o -1/-2 de Ferido e
// Gravemente Ferido se aplica (só testes físicos), já que Criticamente
// Ferido e Morrendo penalizam TODOS os testes por igual.
export const PERICIAS_FISICAS = new Set(PERICIAS_GROUPS["Físicas"]);

export interface DebuffFaixa {
  faixa: string;
  testesFisicos: number;   // penalidade em perícias/testes físicos
  testesGerais: number;    // penalidade em qualquer teste (Criticamente Ferido/Morrendo)
  defesa: number;
  deslocamento: string;    // anotação narrativa do deslocamento
}

// Implementa a tabela 8.1 do manual (Faixas de Vida) como números
// prontos pra aplicar em testes e no cálculo de dados.
export function debuffPorFaixa(pct: number): DebuffFaixa {
  if (pct <= 0) {
    return { faixa: "Morrendo", testesFisicos: 0, testesGerais: 0, defesa: 0, deslocamento: "Incapacitado — teste de Constituição DT 15/rodada, 3 falhas = óbito" };
  }
  if (pct <= 25) {
    return { faixa: "Criticamente Ferido", testesFisicos: 0, testesGerais: -3, defesa: -2, deslocamento: "Pela metade" };
  }
  if (pct <= 50) {
    return { faixa: "Gravemente Ferido", testesFisicos: -2, testesGerais: 0, defesa: -1, deslocamento: "Cai uma categoria" };
  }
  if (pct <= 75) {
    return { faixa: "Ferido", testesFisicos: -1, testesGerais: 0, defesa: 0, deslocamento: "Normal" };
  }
  return { faixa: "Saudável", testesFisicos: 0, testesGerais: 0, defesa: 0, deslocamento: "Normal" };
}

// Modificador final a aplicar numa rolagem específica: soma a
// penalidade geral (Criticamente Ferido/Morrendo, afeta tudo) com a
// penalidade física (só se a perícia/teste rolado for uma perícia
// física — Atletismo, Acrobacia, Furtividade, Luta, Pontaria, Pilotagem).
export function modificadorDebuff(pct: number, periciaNome?: string): number {
  const d = debuffPorFaixa(pct);
  const isFisica = periciaNome ? PERICIAS_FISICAS.has(periciaNome) : false;
  return d.testesGerais + (isFisica ? d.testesFisicos : 0);
}
