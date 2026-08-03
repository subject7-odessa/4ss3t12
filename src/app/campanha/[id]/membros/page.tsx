"use client";

import { useEffect, useState } from "react";
import { Copy, ShieldCheck, ShieldOff, Crown, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCampaign } from "@/lib/campaignContext";
import { SectionHeader } from "@/components/ui";
import { PERMISSION_LABELS, DEFAULT_PLAYER_PERMISSIONS } from "@/lib/types";
import type { CampaignMember, Permissions, Profile } from "@/lib/types";

interface Row extends CampaignMember {
  profiles: Profile;
}

export default function MembrosPage() {
  const supabase = createClient();
  const { campaign, me, userId, can } = useCampaign();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const podeGerenciar = can("manage_members");
  const podeConvidar = can("invite");

  const carregar = async () => {
    if (!campaign) return;
    setLoading(true);
    const { data } = await supabase
      .from("campaign_members")
      .select("*, profiles(*)")
      .eq("campaign_id", campaign.id)
      .order("joined_at");
    setRows((data as Row[]) || []);
    setLoading(false);
  };
  useEffect(() => { if (campaign) carregar(); }, [campaign]);

  const togglePerm = async (row: Row, key: keyof Permissions) => {
    const novasPermissoes = { ...row.permissions, [key]: !row.permissions[key] };
    await supabase.from("campaign_members").update({ permissions: novasPermissoes }).eq("campaign_id", row.campaign_id).eq("profile_id", row.profile_id);
    carregar();
  };

  const alternarPapel = async (row: Row) => {
    const novoPapel = row.role === "mestre" ? "jogador" : "mestre";
    const novasPermissoes = novoPapel === "mestre"
      ? { manage_threats: true, manage_agents_others: true, manage_notes: true, manage_members: true, invite: true }
      : row.permissions;
    await supabase.from("campaign_members").update({ role: novoPapel, permissions: novasPermissoes }).eq("campaign_id", row.campaign_id).eq("profile_id", row.profile_id);
    carregar();
  };

  const remover = async (row: Row) => {
    if (row.profile_id === campaign?.mestre_id) { alert("O fundador da campanha não pode ser removido."); return; }
    if (!confirm(`Remover ${row.profiles.nickname} da campanha?`)) return;
    await supabase.from("campaign_members").delete().eq("campaign_id", row.campaign_id).eq("profile_id", row.profile_id);
    carregar();
  };

  const copiarCodigo = () => {
    if (campaign) navigator.clipboard.writeText(campaign.invite_code);
  };

  if (loading || !campaign) return <div className="text-xs text-steel">Consultando registros...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-wide mb-1">Membros &amp; Permissões</h2>
        <p className="text-xs text-steel">Quem tem acesso a esta campanha, e o que cada um pode fazer.</p>
      </div>

      {podeConvidar && (
        <div className="paper-panel p-5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-ink/50">Código de Convite</div>
            <div className="font-display text-2xl tracking-widest text-rust">{campaign.invite_code}</div>
          </div>
          <button onClick={copiarCodigo} className="btn-official"><Copy size={13} /> Copiar Código</button>
        </div>
      )}

      <div>
        <SectionHeader icon={ShieldCheck}>Membros ({rows.length})</SectionHeader>
        <div className="space-y-4">
          {rows.map((row) => (
            <div key={row.profile_id} className="paper-panel p-4">
              <div className="flex justify-between items-center flex-wrap gap-2 mb-3">
                <div className="flex items-center gap-2">
                  {row.role === "mestre" && <Crown size={14} className="text-rust" />}
                  <span className="font-display">{row.profiles?.nickname || row.profiles?.username}</span>
                  <span className="text-[10px] text-ink/40">@{row.profiles?.username}</span>
                  {row.profile_id === userId && <span className="text-[9px] uppercase tracking-widest text-ink/40 border border-paperLine px-1.5">você</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] uppercase tracking-widest px-2 py-0.5 border ${row.role === "mestre" ? "border-rust text-rust" : "border-ink/30 text-ink/50"}`}>{row.role}</span>
                  {podeGerenciar && row.profile_id !== campaign.mestre_id && (
                    <>
                      <button onClick={() => alternarPapel(row)} title="Alternar papel" className="text-ink/40 hover:text-rust">
                        {row.role === "mestre" ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
                      </button>
                      <button onClick={() => remover(row)} title="Remover da campanha" className="text-ink/40 hover:text-rust">
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {row.role !== "mestre" && (
                <div className="grid sm:grid-cols-2 gap-2 border-t border-paperLine pt-3">
                  {(Object.keys(DEFAULT_PLAYER_PERMISSIONS) as (keyof Permissions)[]).map((key) => (
                    <label key={key} className={`flex items-start gap-2 text-xs p-2 border border-paperLine ${!podeGerenciar ? "opacity-70" : "cursor-pointer hover:border-ink/40"}`}>
                      <input
                        type="checkbox"
                        disabled={!podeGerenciar}
                        checked={row.permissions?.[key] ?? false}
                        onChange={() => togglePerm(row, key)}
                        className="mt-0.5 accent-rust"
                      />
                      <span>
                        <span className="block font-display uppercase tracking-wide text-[11px]">{PERMISSION_LABELS[key].label}</span>
                        <span className="block text-ink/50 text-[10px]">{PERMISSION_LABELS[key].desc}</span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
              {row.role === "mestre" && (
                <div className="text-[10px] text-ink/50 border-t border-paperLine pt-2">Mestres têm acesso irrestrito a todas as permissões.</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
