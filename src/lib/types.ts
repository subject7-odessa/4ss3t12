export type Role = "mestre" | "jogador";

export interface Permissions {
  manage_threats: boolean;
  manage_agents_others: boolean;
  manage_notes: boolean;
  manage_members: boolean;
  invite: boolean;
}

export const DEFAULT_PLAYER_PERMISSIONS: Permissions = {
  manage_threats: false,
  manage_agents_others: false,
  manage_notes: false,
  manage_members: false,
  invite: false,
};

export const PERMISSION_LABELS: Record<keyof Permissions, { label: string; desc: string }> = {
  manage_threats: { label: "Gerenciar Ameaças", desc: "Criar, editar e excluir Supers/NPCs de ameaça, e ver ameaças ocultas." },
  manage_agents_others: { label: "Editar Agentes Alheios", desc: "Editar ou excluir fichas de outros jogadores, e criar NPCs aliados." },
  manage_notes: { label: "Editar Anotações da Campanha", desc: "Editar o quadro de notas/contrato da crônica." },
  manage_members: { label: "Gerenciar Membros", desc: "Editar papéis e permissões de outros membros da campanha." },
  invite: { label: "Convidar Membros", desc: "Ver e compartilhar o código de convite da campanha." },
};

export interface Profile {
  id: string;
  username: string;
  nickname: string;
}

export interface Campaign {
  id: string;
  nome: string;
  notas: string;
  mestre_id: string;
  invite_code: string;
  created_at: string;
}

export interface CampaignMember {
  campaign_id: string;
  profile_id: string;
  role: Role;
  permissions: Permissions;
  joined_at: string;
  profiles?: Profile;
}

export interface Atributos {
  forca: number;
  agilidade: number;
  constituicao: number;
  intelecto: number;
  vontade: number;
  carisma: number;
}

export interface Reputacao {
  vought: number;
  cia: number;
  mercado: number;
}

export interface Agent {
  id: string;
  campaign_id: string;
  owner_id: string | null;
  is_npc: boolean;
  nome: string;
  jogador: string;
  conceito: string;
  grau_personagem: number;
  atributos: Atributos;
  classe: string;
  trilha: string;
  grau_trilha: number;
  pericias: Record<string, number>;
  equipamento: string;
  reputacao: Reputacao;
  contato: string;
  linha_vermelha: string;
  hp_atual: number;
  pe_atual: number;
  created_at: string;
  updated_at: string;
}

export interface Threat {
  id: string;
  campaign_id: string;
  nome: string;
  grau: string;
  manifestacao: string;
  motivacao: string;
  fraqueza: string;
  hp: number;
  notas: string;
  visivel_jogadores: boolean;
  created_by: string | null;
  created_at: string;
}
