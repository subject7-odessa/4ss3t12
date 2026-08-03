"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Campaign, CampaignMember } from "@/lib/types";

interface Row {
  campaign_id: string;
  role: "mestre" | "jogador";
  campaigns: Campaign;
}

export default function DashboardPage() {
  const supabase = createClient();
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [nomeNova, setNomeNova] = useState("");
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [nickname, setNickname] = useState("");

  const carregar = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: profile } = await supabase.from("profiles").select("nickname").eq("id", user.id).single();
    setNickname(profile?.nickname || "");
    const { data } = await supabase
      .from("campaign_members")
      .select("campaign_id, role, campaigns(*)")
      .eq("profile_id", user.id);
    setRows((data as unknown as Row[]) || []);
    setLoading(false);
  };

  useEffect(() => { carregar(); }, []);

  const criarCampanha = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomeNova.trim()) return;
    setErro("");
    const { data, error } = await supabase.rpc("create_campaign", { p_nome: nomeNova.trim() });
    if (error) { setErro(error.message); return; }
    router.push(`/campanha/${data}`);
  };

  const entrarPorCodigo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim()) return;
    setErro("");
    const { data, error } = await supabase.rpc("join_campaign", { p_code: codigo.trim() });
    if (error) { setErro("Código inválido ou expirado."); return; }
    router.push(`/campanha/${data}`);
  };

  const sair = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex justify-between items-start mb-10 flex-wrap gap-4">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-steel">Painel do Agente Registrado</div>
          <h1 className="font-display text-3xl uppercase tracking-wide">Bem-vindo, {nickname || "agente"}</h1>
        </div>
        <button onClick={sair} className="btn-official">Encerrar Sessão</button>
      </div>

      <div className="grid md:grid-cols-2 gap-5 mb-10">
        <form onSubmit={criarCampanha} className="paper-panel p-5">
          <div className="stamp stamp-approved text-[10px] mb-3">Nova Crônica</div>
          <label className="block text-[10px] uppercase tracking-widest text-ink/70 mb-1">Nome da Campanha</label>
          <input className="input-official mb-3" value={nomeNova} onChange={e => setNomeNova(e.target.value)} placeholder="ex.: Agentes Covardes" />
          <button type="submit" className="btn-official btn-official-primary w-full justify-center">Fundar Campanha (vira Mestre)</button>
        </form>

        <form onSubmit={entrarPorCodigo} className="paper-panel p-5">
          <div className="stamp text-[10px] mb-3" style={{ color: "#8a7b4a" }}>Ingressar</div>
          <label className="block text-[10px] uppercase tracking-widest text-ink/70 mb-1">Código de Convite</label>
          <input className="input-official mb-3 uppercase" value={codigo} onChange={e => setCodigo(e.target.value)} placeholder="ex.: 8f3a91c2" />
          <button type="submit" className="btn-official w-full justify-center">Entrar como Jogador</button>
        </form>
      </div>

      {erro && <div className="text-xs text-rust border border-rust px-3 py-2 mb-6">{erro}</div>}

      <div className="text-[10px] uppercase tracking-widest text-steel border-b border-line pb-2 mb-4">
        Suas Campanhas ({rows.length})
      </div>

      {loading ? (
        <div className="text-xs text-steel">Consultando registros...</div>
      ) : rows.length === 0 ? (
        <div className="border border-dashed border-line p-8 text-center text-steel text-sm">
          Nenhuma campanha vinculada ao seu registro ainda.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {rows.map((r) => (
            <button
              key={r.campaign_id}
              onClick={() => router.push(`/campanha/${r.campaign_id}`)}
              className="paper-panel p-4 text-left hover:brightness-105 transition"
            >
              <div className="flex justify-between items-start">
                <div className="font-display text-lg">{r.campaigns.nome}</div>
                <span className={`text-[9px] uppercase tracking-widest px-2 py-0.5 border ${r.role === "mestre" ? "border-rust text-rust" : "border-ink/40 text-ink/60"}`}>
                  {r.role}
                </span>
              </div>
              <div className="text-[10px] text-ink/50 mt-2">Código: {r.campaigns.invite_code}</div>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
