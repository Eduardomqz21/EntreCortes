/**
 * Rutas API REST para cotizaciones y contacto
 */
const express = require('express');
const router = express.Router();
const cotizacionCtrl = require('../controllers/cotizacion.controller');
const { limitadorEnvios } = require('../middlewares/seguridad.middleware');

router.get('/cotizaciones', cotizacionCtrl.listarCotizaciones);
router.post('/cotizaciones', limitadorEnvios, cotizacionCtrl.crearCotizacion);
router.post('/contacto', limitadorEnvios, cotizacionCtrl.registrarMensajeContacto);

module.exports = router;
