const path = require('path');
const { validationResult } = require('express-validator');
const { pool } = require('../db');
const { ok, created, badRequest, serverError } = require('../utils/responses');

// Genera un código único tipo INM-20251011-221530-4821
function generarCodigoInmueble() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = [
    d.getFullYear(),
    pad(d.getMonth() + 1),
    pad(d.getDate())
  ].join('') + '-' + [pad(d.getHours()), pad(d.getMinutes()), pad(d.getSeconds())].join('');
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `INM-${stamp}-${rand}`;
}

async function list(req, res) {
  try {
    const { inmueble_id } = req.query;
    let sql = 'SELECT * FROM referenciales';
    const params = [];
    if (inmueble_id) { sql += ' WHERE inmueble_id = ?'; params.push(Number(inmueble_id)); }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.query(sql, params);
    return ok(res, rows);
  } catch (err) { return serverError(res, err); }
}

async function getOne(req, res) {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM referenciales WHERE id = ?', [id]);
    if (!rows.length) return badRequest(res, 'No existe');
    return ok(res, rows[0]);
  } catch (err) { return serverError(res, err); }
}

async function create(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return badRequest(res, errors.array());

    let {
      inmueble_id,
      link_fuente,
      valor_total,
      area_terreno_m2,
      area_construccion_m2,
      valor_construccion
    } = req.body;

    // 🆕 Si no viene inmueble_id, se crea automáticamente un inmueble
    if (!inmueble_id || Number(inmueble_id) <= 0) {
      const codigo = generarCodigoInmueble();
      const [ins] = await pool.query(
        'INSERT INTO inmuebles (codigo, direccion) VALUES (?, NULL)',
        [codigo]
      );
      inmueble_id = ins.insertId; // usar el nuevo
    }

    const foto_path = req.file ? path.join('uploads', req.file.filename) : null;

    const sql = `
      INSERT INTO referenciales
      (inmueble_id, link_fuente, valor_total, area_terreno_m2, area_construccion_m2, valor_construccion, foto_path)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      Number(inmueble_id),
      link_fuente,
      Number(valor_total),
      Number(area_terreno_m2),
      Number(area_construccion_m2),
      Number(valor_construccion),
      foto_path
    ];

    const [result] = await pool.query(sql, params);
    const [rows] = await pool.query('SELECT * FROM referenciales WHERE id = ?', [result.insertId]);
    return created(res, rows[0]); // ← devuelve el referencial con inmueble_id ya resuelto
  } catch (err) { return serverError(res, err); }
}

async function update(req, res) {
  try {
    const id = Number(req.params.id);
    const {
      link_fuente,
      valor_total,
      area_terreno_m2,
      area_construccion_m2,
      valor_construccion
    } = req.body;
    const foto_path = req.file ? path.join('uploads', req.file.filename) : undefined;

    const fields = [];
    const params = [];
    if (link_fuente !== undefined) { fields.push('link_fuente = ?'); params.push(link_fuente); }
    if (valor_total !== undefined) { fields.push('valor_total = ?'); params.push(Number(valor_total)); }
    if (area_terreno_m2 !== undefined) { fields.push('area_terreno_m2 = ?'); params.push(Number(area_terreno_m2)); }
    if (area_construccion_m2 !== undefined) { fields.push('area_construccion_m2 = ?'); params.push(Number(area_construccion_m2)); }
    if (valor_construccion !== undefined) { fields.push('valor_construccion = ?'); params.push(Number(valor_construccion)); }
    if (foto_path !== undefined) { fields.push('foto_path = ?'); params.push(foto_path); }

    if (!fields.length) return badRequest(res, 'Nada que actualizar');

    const sql = `UPDATE referenciales SET ${fields.join(', ')} WHERE id = ?`;
    params.push(id);
    await pool.query(sql, params);

    const [rows] = await pool.query('SELECT * FROM referenciales WHERE id = ?', [id]);
    return ok(res, rows[0]);
  } catch (err) { return serverError(res, err); }
}

async function remove(req, res) {
  try {
    const id = Number(req.params.id);
    await pool.query('DELETE FROM referenciales WHERE id = ?', [id]);
    return ok(res, { id });
  } catch (err) { return serverError(res, err); }
}

module.exports = { list, getOne, create, update, remove };
