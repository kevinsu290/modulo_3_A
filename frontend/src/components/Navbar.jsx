import { Building2, Database, Github } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/40 backdrop-blur">
      <div className="container-app h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-brand-500/20 grid place-items-center ring-1 ring-brand-500/40">
            <Building2 className="h-5 w-5 text-brand-400" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white">
              Referenciales de Valuación
            </div>
            <div className="text-xs text-slate-400">
              MySQL · Node/Express · React/Vite
            </div>
          </div>
        </div>

        <nav className="flex items-center gap-2">
          <span className="badge">
            <Database className="h-3.5 w-3.5" />
            Valuación DB
          </span>
        </nav>
      </div>
    </header>
  );
}
