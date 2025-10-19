const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createRules } = require('../validators/referenciales.validator');
const { list, getOne, create, update, remove } = require('../controllers/referenciales.controller');

const router = express.Router();

// Asegurar que la carpeta de subida exista
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Configuración Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `ref-${unique}${ext}`);
  }
});
const upload = multer({ storage });

// Rutas
router.get('/', list);
router.get('/:id', getOne);
router.post('/', upload.single('foto'), createRules, create);
router.put('/:id', upload.single('foto'), update);
router.delete('/:id', remove);

module.exports = router;
