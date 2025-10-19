// src/pages/ReferencialesList.jsx
import { useEffect, useState, useMemo } from "react";
import api from "../api/client";
import { ExternalLink } from "lucide-react";

export default function ReferencialesList({ refresh, onLoadedRows, onSelect }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1) Cargar TODOS los referenciales (básico)
  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/referenciales"); // ← sin params => todos
        if (!alive) return;
        const arr = Array.isArray(data?.data) ? data.data : [];
        setRows(arr);
        onLoadedRows?.(arr);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [refresh, onLoadedRows]);

  // 2) Orden simple: por fecha (recientes primero)
  const items = useMemo(
    () =>
      [...rows].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    [rows]
  );

  // 3) Helpers de formato
  const money = (n) =>
    new Intl.NumberFormat("es-GT", {
      style: "currency",
      currency: "GTQ",
      maximumFractionDigits: 2,
    }).format(Number(n ?? 0));

  const num = (n) => Number(n ?? 0).toFixed(2);

  const shortDate = (s) => {
    if (!s) return "—";
    try {
      return new Date(s).toLocaleDateString("es-GT", {
        year: "2-digit",
        month: "2-digit",
        day: "2-digit",
      });
    } catch {
      return "—";
    }
  };

  // 4) UI básica
  if (loading) {
    return (
      <div className="space-y-2">
        <div className="h-5 w-40 bg-white/5 rounded" />
        <div className="h-10 bg-white/5 rounded" />
        <div className="h-10 bg-white/5 rounded" />
        <div className="h-10 bg-white/5 rounded" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="text-center py-10">
        <p className="text-sm text-slate-400">Aún no hay referenciales guardados.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-400">
        Mostrando <span className="text-slate-200 font-medium">{items.length}</span> referenciales
      </p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-white/10">
              {/* ID eliminado */}
              <th className="py-2 pr-3 text-left text-slate-300">Inmueble</th>
              <th className="py-2 pr-3 text-right text-slate-300">Valor total</th>
              <th className="py-2 pr-3 text-right text-slate-300">Suelo (Q/m²)</th>
              <th className="py-2 pr-3 text-right text-slate-300">Terreno (m²)</th>
              <th className="py-2 pr-3 text-left text-slate-300">Foto</th>
              <th className="py-2 pr-3 text-left text-slate-300">Fecha</th>
              <th className="py-2 pr-0 text-left text-slate-300">Acción</th>
            </tr>
          </thead>

          <tbody>
            {items.map((r) => (
              <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
                {/* ID eliminado */}
                <td className="py-3 pr-3">#{r.inmueble_id}</td>
                <td className="py-3 pr-3 text-right">{money(r.valor_total)}</td>
                <td className="py-3 pr-3 text-right">
                  {r.valor_suelo_m2 != null ? money(r.valor_suelo_m2) : "—"}
                </td>
                <td className="py-3 pr-3 text-right">{num(r.area_terreno_m2)}</td>

                <td className="py-3 pr-3">
                  {r.foto_path ? (
                    <img
                      src={`${import.meta.env.VITE_API_URL}/${r.foto_path}`}
                      alt={`ref-${r.id}`}
                      className="h-10 w-16 rounded-lg object-cover ring-1 ring-white/10"
                    />
                  ) : (
                    <span className="text-slate-500">—</span>
                  )}
                </td>

                <td className="py-3 pr-3">{shortDate(r.created_at)}</td>

                <td className="py-3 pr-0">
                  <div className="flex items-center gap-2">
                    <a
                      href={r.link_fuente}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-ghost"
                      title="Abrir enlace"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Link
                    </a>
                    <button
                      className="btn-ghost"
                      onClick={() => onSelect?.(r)}
                      title="Ver detalles"
                    >
                      Detalles
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
