/**
 * Rutas API REST del catálogo, servicios e información del sitio
 */
const express = require('express');
const router = express.Router();
const catalogoCtrl = require('../controllers/catalogo.controller');

router.get('/catalogo', catalogoCtrl.listarCatalogo);
router.get('/catalogo/:slug', catalogoCtrl.obtenerCategoriaPorSlug);
router.get('/servicios', catalogoCtrl.listarServicios);
router.get('/sitio', catalogoCtrl.obtenerInfoSitio);

module.exports = router;
