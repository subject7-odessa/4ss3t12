"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Users, Skull, Crosshair, BookOpen, ShieldCheck, ArrowLeft, ClipboardList } from "lucide-react";
import { useCampaign } from "@/lib/campaignContext";
import { createClient } from "@/lib/supabase/client";

export default function CampaignShell({ campaignId, children }: { campaignId: string; children: React.ReactNode }) {
  const { campaign, me, isMestre, loading } = useCampaign();
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const base = `/campanha/${campaignId}`;
  const tabs = [
    [base, "Visão Geral", ClipboardList],
    [`${base}/agentes`, "Agentes", Users],
    [`${base}/ameacas`, "Ameaças", Skull],
    [`${base}/arsenal`, "Arsenal", Crosshair],
    [`${base}/referencia`, "Referência", BookOpen],
    [`${base}/membros`, "Membros", ShieldCheck],
  ] as const;

  const sair = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-steel text-xs uppercase tracking-widest">Consultando arquivo da campanha...</div>;
  }

  if (!me || !campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="paper-panel p-8 max-w-sm text-center">
          <div className="stamp stamp-denied mb-4">Acesso Negado</div>
          <p className="text-xs mb-4">Você não está registrado nesta campanha, ou ela não existe.</p>
          <Link href="/dashboard" className="btn-official btn-official-primary justify-center">Voltar ao Painel</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b-2 border-rust bg-concrete2 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-steel hover:text-paper"><ArrowLeft size={16} /></Link>
            <div>
              <div className="font-display text-lg tracking-widest text-paper leading-none">{campaign.nome}</div>
              <div className="text-[9px] tracking-[0.2em] text-steel uppercase flex items-center gap-2">
                Código {campaign.invite_code}
                <span className={`px-1.5 border ${isMestre ? "border-rustBright text-rustBright" : "border-steel text-steel"}`}>{me.role}</span>
              </div>
            </div>
          </div>
          <nav className="flex gap-1 flex-wrap">
            {tabs.map(([href, label, Icon]) => {
              const ativo = href === base ? pathname === base : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-wider font-display border-b-2 transition-colors ${ativo ? "border-rustBright text-warn" : "border-transparent text-steel hover:text-paper"}`}
                >
                  <Icon size={13} /> {label}
                </Link>
              );
            })}
          </nav>
          <button onClick={sair} className="btn-official text-[10px]">Sair</button>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
