"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [username, setUsername] = useState("");
  const [nickname, setNickname] = useState("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  const cadastrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErro("");
    const { error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: { data: { username, nickname } },
    });
    setLoading(false);
    if (error) { setErro(error.message); return; }
    setOk(true);
  };

  if (ok) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="paper-panel p-8 max-w-sm text-center">
          <div className="stamp stamp-approved mb-4">Registro Recebido</div>
          <p className="text-xs leading-relaxed mb-4">
            Confirme seu e-mail para ativar o acesso. Depois disso, é só entrar normalmente.
          </p>
          <Link href="/login" className="btn-official btn-official-primary justify-center">Ir para o login</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={cadastrar} className="paper-panel p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="regime-star w-8 h-8 bg-rust mx-auto mb-3" />
          <h1 className="font-display uppercase tracking-widest text-lg">Solicitação de Registro</h1>
          <p className="text-[10px] uppercase tracking-widest text-ink/60 mt-1">Formulário 07-A</p>
        </div>

        <label className="block text-[10px] uppercase tracking-widest text-ink/70 mb-1">Codinome (username)</label>
        <input required value={username} onChange={e => setUsername(e.target.value)} className="input-official mb-3" placeholder="ex.: ouvinte84" />

        <label className="block text-[10px] uppercase tracking-widest text-ink/70 mb-1">Nome de exibição</label>
        <input required value={nickname} onChange={e => setNickname(e.target.value)} className="input-official mb-3" />

        <label className="block text-[10px] uppercase tracking-widest text-ink/70 mb-1">E-mail</label>
        <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-official mb-3" />

        <label className="block text-[10px] uppercase tracking-widest text-ink/70 mb-1">Senha</label>
        <input required type="password" minLength={6} value={senha} onChange={e => setSenha(e.target.value)} className="input-official mb-4" />

        {erro && <div className="text-xs text-rust border border-rust px-3 py-2 mb-4">{erro}</div>}

        <button disabled={loading} type="submit" className="btn-official btn-official-primary w-full justify-center mb-4">
          {loading ? "Enviando..." : "Solicitar Registro"}
        </button>

        <div className="text-center text-[11px]">
          Já tem registro? <Link href="/login" className="underline text-rust">Entrar</Link>
        </div>
      </form>
    </main>
  );
}
