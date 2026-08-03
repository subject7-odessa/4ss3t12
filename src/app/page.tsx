import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="regime-star w-14 h-14 bg-rustBright mx-auto mb-6" />
        <div className="text-[10px] tracking-[0.35em] text-steel uppercase mb-2">
          Ministério de Contenção Super-Humana
        </div>
        <h1 className="font-display text-4xl tracking-widest uppercase text-paper mb-1">
          The Boys <span className="text-rustBright">RPG</span>
        </h1>
        <div className="text-[11px] tracking-[0.25em] text-steel uppercase mb-10">
          Segunda Temporada — Registro de Agentes
        </div>

        <div className="paper-panel p-6 text-left mb-6">
          <p className="text-xs leading-relaxed mb-3">
            <b>Diretiva 12-A:</b> todo agente operando sob supervisão da CIA ou
            infiltrado na Vought International deve manter registro atualizado
            de identidade, capacidades e contatos.
          </p>
          <p className="text-xs leading-relaxed">
            Apresente suas credenciais para prosseguir ao dossiê da sua campanha.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Link href="/login" className="btn-official btn-official-primary justify-center">
            Apresentar Credenciais (Entrar)
          </Link>
          <Link href="/signup" className="btn-official justify-center">
            Solicitar Novo Registro (Criar Conta)
          </Link>
        </div>

        <div className="text-[10px] text-steel mt-10 tracking-wider uppercase">
          Toda tentativa de acesso é registrada.
        </div>
      </div>
    </main>
  );
}
