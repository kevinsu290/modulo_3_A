// src/App.jsx
import { useMemo, useState, useCallback } from "react";
import Navbar from "./components/Navbar.jsx";
import { Layers, Ruler, Coins } from "lucide-react";
import StatCard from "./components/StatCard.jsx";
import ReferencialForm from "./pages/ReferencialForm.jsx";
import ReferencialesList from "./pages/ReferencialesList.jsx";
import ReferencialDetail from "./components/ReferencialDetail.jsx";

export default function App() {
  const [refresh, setRefresh] = useState(0);
  const [totalRows, setTotalRows] = useState(0);
  const [detail, setDetail] = useState(null); // ← registro seleccionado

  // recibe el listado completo SOLO para contar (ya no calculamos promedios globales)
  const onLoadedRows = useCallback((rows) => {
    setTotalRows(Array.isArray(rows) ? rows.length : 0);
  }, []);

  const handleSaved = () => setRefresh((r) => r + 1);

  const handleSelectRow = (row) => {
    // si necesitas información extra podrías volver a pedir /referenciales/:id
    setDetail(row);
    setTimeout(() => {
      const el = document.getElementById("detail-anchor");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  };

  const closeDetail = () => setDetail(null);
  const goToInmueble = () => {
    // la lista es global, no hay cambio de filtro
    setDetail(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ====== Cálculos SOLO del seleccionado ======
  const selected = useMemo(() => {
    if (!detail) return null;
    const valor_total = Number(detail.valor_total ?? 0);
    const valor_construccion = Number(detail.valor_construccion ?? 0);
    const area_terreno_m2 = Number(detail.area_terreno_m2 ?? 0);

    const suelo_total =
      detail.valor_suelo_total != null
        ? Number(detail.valor_suelo_total)
        : valor_total - valor_construccion;

    const suelo_m2 =
      detail.valor_suelo_m2 != null
        ? Number(detail.valor_suelo_m2)
        : area_terreno_m2 > 0
        ? (valor_total - valor_construccion) / area_terreno_m2
        : null;

    return { suelo_total, suelo_m2 };
  }, [detail]);

  const fmtMoney = useCallback(
    (n) =>
      new Intl.NumberFormat("es-GT", {
        style: "currency",
        currency: "GTQ",
        maximumFractionDigits: 2,
      }).format(Number(n ?? 0)),
    []
  );

  const cards = {
    sueloTotal: selected ? fmtMoney(selected.suelo_total) : "—",
    sueloM2: selected?.suelo_m2 != null ? fmtMoney(selected.suelo_m2) : "—",
  };

  return (
    <div className="min-h-full">
      <Navbar />

      <main className="container-app py-8 space-y-6">
        {/* Encabezado */}
        <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-white">
              Comparables / Referenciales
            </h1>
            <p className="text-sm text-slate-400">
              El listado muestra todos los referenciales guardados. Selecciona uno para ver sus métricas.
            </p>
          </div>
          <div className="text-sm text-slate-400">
            Total registros: <span className="text-slate-200 font-medium">{totalRows}</span>
          </div>
        </section>

        {/* Tarjetas: SOLO del registro seleccionado */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            icon={Coins}
            label="Valor suelo (Q) — seleccionado"
            value={cards.sueloTotal}
            hint="valor_total − valor_construccion"
          />
          <StatCard
            icon={Ruler}
            label="Valor suelo (Q/m²) — seleccionado"
            value={cards.sueloM2}
            hint="(valor_total − valor_construccion) / área_terreno"
          />
          <StatCard
            icon={Layers}
            label="Registros totales"
            value={totalRows}
            hint="conteo del listado"
          />
        </section>

        {/* Form + Listado (global) */}
        <section className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 card">
            <h2 className="text-base font-semibold mb-3">Nuevo referencial</h2>
            {/* Si quieres que cada guardado cree un inmueble nuevo, pasa inmuebleId={null} */}
            <ReferencialForm inmuebleId={null} onSaved={handleSaved} />
            <p className="mt-3 text-xs text-slate-400">
              Al guardar, el registro aparecerá en el listado.
            </p>
          </div>

          <div className="lg:col-span-3 card">
            <h2 className="text-base font-semibold mb-3">Listado de referenciales (todos)</h2>
            <ReferencialesList
              refresh={refresh}
              onLoadedRows={onLoadedRows}
              onSelect={handleSelectRow}
            />
          </div>
        </section>

        <div id="detail-anchor" />
        {detail && (
          <section className="space-y-3">
            <ReferencialDetail
              refData={detail}
              onClose={closeDetail}
              onGoToInmueble={goToInmueble}
            />
          </section>
        )}
      </main>
    </div>
  );
}
