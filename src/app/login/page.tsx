"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErro("");
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    setLoading(false);
    if (error) { setErro("Credenciais rejeitadas. Verifique e-mail e senha."); return; }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={entrar} className="paper-panel p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="regime-star w-8 h-8 bg-rust mx-auto mb-3" />
          <h1 className="font-display uppercase tracking-widest text-lg">Verificação de Identidade</h1>
          <p className="text-[10px] uppercase tracking-widest text-ink/60 mt-1">Formulário de Acesso 07-B</p>
        </div>

        <label className="block text-[10px] uppercase tracking-widest text-ink/70 mb-1">E-mail registrado</label>
        <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-official mb-4" />

        <label className="block text-[10px] uppercase tracking-widest text-ink/70 mb-1">Senha</label>
        <input required type="password" value={senha} onChange={e => setSenha(e.target.value)} className="input-official mb-4" />

        {erro && <div className="text-xs text-rust border border-rust px-3 py-2 mb-4">{erro}</div>}

        <button disabled={loading} type="submit" className="btn-official btn-official-primary w-full justify-center mb-4">
          {loading ? "Verificando..." : "Autenticar"}
        </button>

        <div className="text-center text-[11px]">
          Sem registro? <Link href="/signup" className="underline text-rust">Solicitar cadastro</Link>
        </div>
      </form>
    </main>
  );
}
