import { useMemo, useState } from "react";
import api from "../api/client";
import Field from "../components/Field.jsx";
import { ImagePlus, Save } from "lucide-react";

export default function ReferencialForm({ onSaved }) {
  const [form, setForm] = useState({
    link_fuente: "",
    valor_total: "",
    area_terreno_m2: "",
    area_construccion_m2: "",
    valor_construccion: "",
  });
  const [foto, setFoto] = useState(null);
  const [saving, setSaving] = useState(false);

  const valorSueloTotal = useMemo(() => {
    const vt = parseFloat(form.valor_total) || 0;
    const vc = parseFloat(form.valor_construccion) || 0;
    const v = vt - vc;
    return isFinite(v) ? v : 0;
  }, [form]);

  const valorSueloM2 = useMemo(() => {
    const area = parseFloat(form.area_terreno_m2) || 0;
    return area > 0 ? valorSueloTotal / area : 0;
  }, [valorSueloTotal, form]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      // 🆕 No se envía inmueble_id; el backend lo creará si falta.
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (foto) fd.append("foto", foto);

      const { data } = await api.post("/referenciales", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Notificar el referencial creado (incluye inmueble_id asignado por backend)
      onSaved?.(data?.data);

      setForm({
        link_fuente: "",
        valor_total: "",
        area_terreno_m2: "",
        area_construccion_m2: "",
        valor_construccion: "",
      });
      setFoto(null);
    } catch (err) {
      console.error(err);
      alert("Error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Link fuente">
        <input
          className="input"
          name="link_fuente"
          placeholder="https://sitio-del-anuncio.com/item/123"
          value={form.link_fuente}
          onChange={handleChange}
          required
        />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Valor total (Q)">
          <input
            className="input"
            type="number"
            step="0.01"
            name="valor_total"
            placeholder="0.00"
            value={form.valor_total}
            onChange={handleChange}
            required
          />
        </Field>

        <Field label="Valor construcciones (Q)">
          <input
            className="input"
            type="number"
            step="0.01"
            name="valor_construccion"
            placeholder="0.00"
            value={form.valor_construccion}
            onChange={handleChange}
            required
          />
        </Field>

        <Field label="Área terreno (m²)">
          <input
            className="input"
            type="number"
            step="0.01"
            name="area_terreno_m2"
            placeholder="0.00"
            value={form.area_terreno_m2}
            onChange={handleChange}
            required
          />
        </Field>

        <Field label="Área construcciones (m²)">
          <input
            className="input"
            type="number"
            step="0.01"
            name="area_construccion_m2"
            placeholder="0.00"
            value={form.area_construccion_m2}
            onChange={handleChange}
            required
          />
        </Field>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Cargar fotografía (opcional)">
          <label className="flex items-center gap-3 cursor-pointer rounded-xl border border-dashed border-white/20 bg-white/5 px-3 py-2 hover:bg-white/10">
            <ImagePlus className="h-4 w-4 text-brand-400" />
            <span className="text-sm">
              {foto ? foto.name : "Seleccionar imagen..."}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setFoto(e.target.files?.[0] || null)}
            />
          </label>
        </Field>

        <div className="grid grid-cols-1 gap-2">
          <div className="badge">
            Valor suelo total (Q):
            <strong className="ml-1">{valorSueloTotal.toFixed(2)}</strong>
          </div>
          <div className="badge">
            Valor suelo por m² (Q/m²):
            <strong className="ml-1">{valorSueloM2.toFixed(2)}</strong>
          </div>
        </div>
      </div>

      <button className="btn-primary" disabled={saving}>
        <Save className="h-4 w-4" />
        {saving ? "Guardando…" : "Guardar referencial"}
      </button>
    </form>
  );
}
