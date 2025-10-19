const { body } = require('express-validator');

const createRules = [
  // inmueble_id es OPCIONAL: si viene, que sea int>=1; si no, el backend lo creará
  body('inmueble_id')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage('inmueble_id debe ser entero >=1'),

  body('link_fuente').isURL().withMessage('link_fuente debe ser URL válida'),
  body('valor_total').isFloat({ gt: 0 }).withMessage('valor_total > 0'),
  body('area_terreno_m2').isFloat({ gt: 0 }).withMessage('area_terreno_m2 > 0'),
  body('area_construccion_m2').isFloat({ min: 0 }).withMessage('area_construccion_m2 >= 0'),
  body('valor_construccion').isFloat({ min: 0 }).withMessage('valor_construccion >= 0'),
];

module.exports = { createRules };
