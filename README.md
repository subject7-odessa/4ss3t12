# THE BOYS RPG — Mesa Multiplayer

Site multiplayer para mestrar **The Boys RPG — Segunda Temporada**. Várias
pessoas entram na mesma campanha (tipo um tabuleiro online): cada jogador
cria e edita seus próprios Agentes, e o Mestre tem permissões extras —
editar Ameaças, editar agentes alheios, gerenciar membros — que os
jogadores não têm por padrão. Essas permissões são um **menu editável**
(aba "Membros"), então o Mestre pode dar poderes extras pontuais a
qualquer jogador (ex.: deixar alguém co-mestrar).

## Stack
Next.js 14 (App Router) · TypeScript · Tailwind · Supabase (Auth + Postgres + RLS)

Estética: burocracia autoritária, papel envelhecido, carimbos, concreto —
clima de checkpoint de fronteira / ministério de vigilância.

---

## 1. Configurar o Supabase (5 minutos)

1. Acesse [supabase.com](https://supabase.com) → **New Project**.
2. Espere o projeto ficar pronto.
3. Vá em **SQL Editor** → **New query**.
4. Abra o arquivo `supabase/schema.sql` deste projeto, copie **tudo** e
   cole no editor. Clique em **RUN**.
5. Faça o mesmo com `supabase/migration_01_dice_rolls.sql` — é o sistema
   de rolagem de dados (log de campanha). Roda depois do schema, num
   segundo **RUN**.
6. Ainda no Supabase, vá em **Database → Replication** e habilite a
   tabela `dice_rolls` na publication `supabase_realtime` — é isso que
   faz o log de rolagens aparecer ao vivo pra todo mundo na campanha,
   sem precisar dar F5. (Ou rode `alter publication supabase_realtime
   add table dice_rolls;` direto no SQL Editor.)
7. Vá em **Project Settings → API**. Copie:
   - `Project URL`
   - `anon public key`

## 2. Configurar as variáveis de ambiente

Na raiz do projeto, copie `.env.local.example` para `.env.local` e preencha:

```
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
```

## 3. Rodar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## 4. Publicar no Vercel

1. Suba este projeto pro GitHub (`git init`, `git add .`,
   `git commit -m "primeira versão"`, crie um repo no GitHub e dê push).
2. No [vercel.com](https://vercel.com) → **Add New Project** → importe o
   repositório.
3. Em **Environment Variables**, adicione as duas mesmas variáveis do
   `.env.local`.
4. Clique em **Deploy**. Em ~1 minuto o site está no ar, acessível pra
   qualquer jogador da sua mesa.

---

## Como funciona o multiplayer e as permissões

- Cada pessoa cria uma conta (Formulário 07-A) e faz login.
- Quem **funda** uma campanha (`create_campaign`) automaticamente vira
  **Mestre** dela, com todas as permissões ligadas.
- Os outros jogadores entram digitando o **código de convite** da
  campanha (mostrado na aba Membros, ou no card do Dashboard).
- Todo mundo que entra começa como **Jogador**, com um conjunto de
  permissões desligadas por padrão:

| Permissão | O que libera |
|---|---|
| `manage_threats` | Criar/editar/excluir Ameaças (Supers/NPCs), e ver ameaças marcadas como ocultas dos jogadores |
| `manage_agents_others` | Editar ou excluir fichas de **outros** jogadores, e criar NPCs |
| `manage_notes` | Editar o quadro de anotações da campanha (Visão Geral) |
| `manage_members` | Editar papéis e permissões de outros membros |
| `invite` | Ver e compartilhar o código de convite |

- **Mestre acessa a aba Membros** e liga/desliga essas permissões por
  jogador, individualmente — é o "menu editável de permissões" que você
  pediu. Dá até pra promover um jogador a co-mestre (isso liga todas as
  permissões de uma vez).
- **Importante**: essas permissões não são só cosméticas na interface —
  elas são impostas pelo próprio banco de dados (Row Level Security do
  Postgres/Supabase). Ou seja, mesmo que alguém tente burlar a interface
  e chamar a API direto, o banco recusa qualquer ação fora do que a
  permissão libera. Cada jogador só edita a própria ficha de Agente por
  padrão, só o Mestre (ou quem tiver a permissão) mexe em Ameaças, etc.

## Como funciona a rolagem de dados

- Todo Atributo e toda Perícia da ficha tem um botãozinho de dado (🎲) ao
  lado. Clicar nele rola **2d10 + Atributo + Perícia** — e em cada linha
  de Perícia dá pra trocar qual Atributo está sendo somado (o manual só
  define isso explicitamente pra algumas perícias, então deixamos livre
  pra ajustar conforme a mesa).
- O sorteio dos dados **acontece dentro do Postgres**, não no navegador —
  a função `roll_check()` (em `supabase/migration_01_dice_rolls.sql`) usa
  `random()` do próprio banco e já grava o resultado. Isso fecha a porta
  pra alguém adulterar o resultado editando o front-end: o jogador só
  pede pra rolar, quem decide o número é o servidor.
- O resultado entra automaticamente no **Log de Rolagens** — visível na
  Visão Geral da campanha e no rodapé de cada ficha de Agente — mostrando
  a fórmula completa, ex.: `Percepção = 9+7+3+2 = 21` (dado 1 + dado 2 +
  Atributo + Perícia). Todo mundo vê o log ao vivo, então dá pra conferir
  se ninguém está roubando.
- A Faixa de Vida do agente (Ferido, Gravemente Ferido, etc.) aplica um
  debuff automático nos testes físicos/gerais, seguindo a tabela 8.1 do
  manual — ele aparece somado na fórmula da rolagem sem precisar calcular
  na mão.
- Também tem uma **Rolagem Livre** na Visão Geral, pra qualquer teste
  avulso (DT de uma porta, teste de resistência de um NPC) que não esteja
  ligado a uma ficha específica.

## Estrutura do projeto

```
├── middleware.ts           # protege rotas privadas, mantém sessão
├── supabase/
│   ├── schema.sql              # banco de dados + permissões (RLS)
│   └── migration_01_dice_rolls.sql  # log de rolagens (rodar depois do schema)
└── src/
    ├── app/
    │   ├── login, signup, dashboard
    │   └── campanha/[id]/
    │       ├── page.tsx        # Visão Geral (notas + iniciativa + log de dados)
    │       ├── agentes/        # lista + ficha de cada agente
    │       ├── ameacas/        # banco de Supers/NPCs
    │       ├── arsenal/        # calculadora de armas (Cap. 7)
    │       ├── referencia/     # tabelas de consulta rápida
    │       └── membros/        # papéis + menu de permissões
    ├── components/
    │   ├── AgentWizard.tsx, AgentSheet.tsx   # criação/ficha de agente
    │   ├── CampaignShell.tsx                 # navegação da campanha
    │   ├── DiceRoller.tsx, CampaignLog.tsx   # botão de dado + log ao vivo
    │   └── ui.tsx                            # átomos (tabela, cabeçalho, campo, pip)
    └── lib/
        ├── supabase/         # clientes browser/server
        ├── campaignContext.tsx  # contexto com papel/permissões da campanha atual
        ├── gameData.ts       # todas as regras do manual (classes, trilhas, tabelas, debuffs)
        ├── dice.ts           # chamada da função roll_check() do Postgres
        └── types.ts          # tipos + labels das permissões
```

## Onde mexer pra ajustar o sistema

- **Regras do jogo** (classes, trilhas, tabelas, arsenal): tudo em
  `src/lib/gameData.ts` — é só editar os textos/valores ali, não precisa
  mexer em nenhuma página.
- **Permissões disponíveis**: `src/lib/types.ts` (`PERMISSION_LABELS`) +
  a coluna `permissions` (jsonb) em `campaign_members` no
  `supabase/schema.sql`. Se quiser adicionar uma permissão nova, dá pra
  seguir o mesmo padrão das cinco que já existem.
- **Estética**: `tailwind.config.ts` (paleta de cores) e
  `src/app/globals.css` (carimbos, painel de papel, botões).

## Próximos passos sugeridos (não incluídos ainda)
- Upload de foto/retrato do agente (Supabase Storage).
- Modo "somente Mestre" para ameaças ocultas aparecerem destacadas na
  Visão Geral (hoje elas só somem da lista dos jogadores).
- Filtro/busca no Log de Rolagens (por agente, por perícia).
- Rolagens de dano (Xd6/Xd8/Xd10 fixos, sem Atributo/Perícia) — hoje o
  `roll_check()` sempre soma 2d10 + modificadores; dano usa dados
  diferentes e não teria a mesma fórmula.
