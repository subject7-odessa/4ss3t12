"use client";

export function SectionHeader({
  n, children, icon: Icon, tone = "dark",
}: { n?: string; children: React.ReactNode; icon?: any; tone?: "dark" | "paper" }) {
  const accent = tone === "paper" ? "text-warnPaper" : "text-warn";
  const lineColor = tone === "paper" ? "border-paperLine bg-paperLine" : "border-line bg-line";
  return (
    <div className={`flex items-center gap-3 mb-4 pb-2 border-b ${tone === "paper" ? "border-paperLine" : "border-line"}`}>
      {n && <span className="text-rustBright font-body text-xs">{n}</span>}
      {Icon && <Icon size={15} className={accent} />}
      <h3 className={`font-display uppercase tracking-widest ${accent} text-sm`}>{children}</h3>
      <div className={`flex-1 h-px ${lineColor}`} />
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-3">
      <label className="block text-[10px] uppercase tracking-wider text-steel mb-1">{label}</label>
      {children}
    </div>
  );
}

export function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto border border-line">
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-concrete2 text-warn uppercase tracking-wider">
            {head.map((h, i) => <th key={i} className="text-left px-3 py-2 border-b border-line whitespace-nowrap">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={i % 2 ? "bg-concrete2/40" : ""}>
              {r.map((c, j) => <td key={j} className="px-3 py-2 border-b border-line/60 text-paper/80 align-top">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pip({ filled, onClick, tone }: { filled: boolean; onClick: () => void; tone: "hp" | "pe" }) {
  return (
    <button
      onClick={onClick}
      className={`w-5 h-5 border ${tone === "hp" ? (filled ? "bg-rust border-rustBright" : "border-steel") : (filled ? "bg-warn border-warn" : "border-steel")}`}
    />
  );
}
