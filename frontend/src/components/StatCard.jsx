export default function StatCard({ icon, label, value, hint }) {
  const Icon = icon;
  return (
    <div className="card">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-white/5 grid place-items-center ring-1 ring-white/10">
          <Icon className="h-5 w-5 text-brand-400" />
        </div>
        <div>
          <div className="text-xs text-slate-400">{label}</div>
          <div className="text-lg font-semibold text-white">{value}</div>
          {hint && <div className="text-xs text-slate-500 mt-0.5">{hint}</div>}
        </div>
      </div>
    </div>
  );
}
