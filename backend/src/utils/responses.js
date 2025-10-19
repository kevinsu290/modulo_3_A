const ok = (res, data) => res.status(200).json({ ok: true, data });
const created = (res, data) => res.status(201).json({ ok: true, data });
const badRequest = (res, msg) => res.status(400).json({ ok: false, msg });
const serverError = (res, err) => {
  console.error(err);
  return res.status(500).json({ ok: false, msg: 'Error interno del servidor' });
};

module.exports = { ok, created, badRequest, serverError };
