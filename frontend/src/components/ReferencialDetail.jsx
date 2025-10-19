// src/components/ReferencialDetail.jsx
import {
  ExternalLink,
  Ruler,
  Layers,
  Hammer,
  Link as LinkIcon,
  ImageOff,
  Calculator,
  Info,
} from "lucide-react";

export default function ReferencialDetail({ refData, onClose, onGoToInmueble }) {
  if (!refData) return null;

  // Helpers
  const money = (n) =>
    new Intl.NumberFormat("es-GT", {
      style: "currency",
      currency: "GTQ",
      maximumFractionDigits: 2,
    }).format(Number(n ?? 0));

  const num = (n, d = 2) => Number(n ?? 0).toFixed(d);

  // Datos base
  const valorTotal = Number(refData?.valor_total ?? 0);
  const valorConstruccion = Number(refData?.valor_construccion ?? 0);
  const areaTerreno = Number(refData?.area_terreno_m2 ?? 0);
  const areaConstruccion = Number(refData?.area_construccion_m2 ?? 0);

  // Derivados (fallback por si el backend no los trajera)
  const valorSueloTotal =
    refData?.valor_suelo_total != null
      ? Number(refData.valor_suelo_total)
      : valorTotal - valorConstruccion;

  const valorSueloM2 =
    refData?.valor_suelo_m2 != null
      ? Number(refData.valor_suelo_m2)
      : areaTerreno > 0
      ? (valorTotal - valorConstruccion) / areaTerreno
      : null;

  const createdAt =
    refData?.created_at ? new Date(refData.created_at).toLocaleString() : "—";
  const updatedAt =
    refData?.updated_at ? new Date(refData.updated_at).toLocaleString() : "—";

  return (
    <div className="card">
      {/* Encabezado */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="space-y-1">
          <h3 className="text-base font-semibold">Detalle del referencial #{refData.id}</h3>
          <div className="flex flex-wrap gap-2">
            <span className="badge">Inmueble ID: #{refData.inmueble_id}</span>
            <span className="badge">Creado: {createdAt}</span>
            <span className="badge">Actualizado: {updatedAt}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost" onClick={onClose}>Cerrar</button>
        </div>
      </div>

      {/* Resumen (cálculos clave) */}
      <div className="grid md:grid-cols-3 gap-4 mb-4">
        <div className="card">
          <div className="text-xs text-slate-400 mb-1 flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            Valor de suelo total (descuento)
          </div>
          <div className="text-lg font-semibold">{money(valorSueloTotal)}</div>
          <div className="text-xs text-slate-500 mt-1">
            Fórmula: <code>valor_total - valor_construccion</code>
          </div>
        </div>

        <div className="card">
          <div className="text-xs text-slate-400 mb-1 flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            Valor de suelo por m² (almacenado)
          </div>
          <div className="text-lg font-semibold">
            {valorSueloM2 != null ? `${money(valorSueloM2)} / m²` : "—"}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Fórmula: <code>(valor_total - valor_construccion) / área_terreno</code>
          </div>
        </div>

        <div className="card">
          <div className="text-xs text-slate-400 mb-1 flex items-center gap-2">
            <Info className="h-4 w-4" />
            Nota
          </div>
          <p className="text-sm text-slate-300">
            Los valores de <b>suelo total</b> y <b>suelo por m²</b> se calculan y
            <b> se almacenan</b> en la base de datos.
          </p>
        </div>
      </div>

      {/* Bloques según el PDF */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Columna 1: Link + Valores monetarios */}
        <div className="space-y-3 lg:col-span-1">
          {/* Link donde encontró la información */}
          <div className="card">
            <div className="text-xs text-slate-400 mb-1 flex items-center gap-2">
              <LinkIcon className="h-4 w-4" />
              Link donde encontró la información
            </div>
            {refData.link_fuente ? (
              <a
                className="inline-flex items-center gap-1 text-brand-300 hover:text-brand-200 underline underline-offset-2"
                href={refData.link_fuente}
                target="_blank"
                rel="noreferrer"
                title={refData.link_fuente}
              >
                Abrir <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <span className="text-slate-500">—</span>
            )}
          </div>

          {/* Valor total del inmueble */}
          <div className="card">
            <div className="text-xs text-slate-400 mb-1 flex items-center gap-2">
              <Layers className="h-4 w-4" />
              Valor total del inmueble
            </div>
            <div className="text-lg font-semibold">{money(valorTotal)}</div>
          </div>

          {/* Valor asignado de construcciones */}
          <div className="card">
            <div className="text-xs text-slate-400 mb-1 flex items-center gap-2">
              <Hammer className="h-4 w-4" />
              Valor asignado de construcciones
            </div>
            <div className="text-lg font-semibold">{money(valorConstruccion)}</div>
          </div>
        </div>

        {/* Columna 2: Áreas + descuentos */}
        <div className="space-y-3 lg:col-span-1">
          {/* Área total del inmueble (terreno) */}
          <div className="card">
            <div className="text-xs text-slate-400 mb-1 flex items-center gap-2">
              <Ruler className="h-4 w-4" />
              Área total del inmueble (terreno)
            </div>
            <div className="text-lg font-semibold">{num(areaTerreno)} m²</div>
          </div>

          {/* Área total de construcciones */}
          <div className="card">
            <div className="text-xs text-slate-400 mb-1">Área total de construcciones</div>
            <div className="text-lg font-semibold">{num(areaConstruccion)} m²</div>
          </div>

          {/* Descontar del valor total el valor de la construcción */}
          <div className="card">
            <div className="text-xs text-slate-400 mb-1">
              Descontar del valor total el valor de la construcción
            </div>
            <div className="text-lg font-semibold">{money(valorSueloTotal)}</div>
            <div className="text-xs text-slate-500 mt-1">
              <code>
                {money(valorTotal)} − {money(valorConstruccion)} = {money(valorSueloTotal)}
              </code>
            </div>
          </div>

          {/* Dividir el valor del suelo dentro del área del terreno (Q/m²) */}
          <div className="card">
            <div className="text-xs text-slate-400 mb-1">
              Dividir el valor del suelo dentro del área del terreno (Q/m²)
            </div>
            <div className="text-lg font-semibold">
              {valorSueloM2 != null ? `${money(valorSueloM2)} / m²` : "—"}
            </div>
          </div>
        </div>

        {/* Columna 3: Fotografía */}
        <div className="lg:col-span-1">
          <div className="card h-full grid place-items-center">
            {refData.foto_path ? (
              <img
                src={`${import.meta.env.VITE_API_URL}/${refData.foto_path}`}
                alt={`ref-${refData.id}`}
                className="w-full h-64 object-cover rounded-xl ring-1 ring-white/10"
              />
            ) : (
              <div className="text-center text-slate-500">
                <ImageOff className="h-10 w-10 mx-auto mb-2" />
                Sin fotografía
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
