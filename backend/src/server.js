const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir imágenes subidas
const uploadPublicPath = path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadPublicPath));

// Healthcheck
app.get('/api/health', (_, res) => res.json({ ok: true, ts: Date.now() }));

// Rutas
app.use('/api/referenciales', require('./routes/referenciales.routes'));
app.use('/api/inmuebles', require('./routes/inmuebles.routes'));

app.get('/api/health', (_, res) => res.json({ ok: true, ts: Date.now() }));
app.use('/api/referenciales', require('./routes/referenciales.routes'));
+ app.use('/api/inmuebles', require('./routes/inmuebles.routes'));


app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});
