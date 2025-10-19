const { pool } = require('../db');
const { ok, serverError } = require('../utils/responses');

async function list(req, res) {
  try {
    // Los más recientes primero
    const [rows] = await pool.query('SELECT * FROM inmuebles ORDER BY id DESC');
    return ok(res, rows);
  } catch (err) { return serverError(res, err); }
}

module.exports = { list };
