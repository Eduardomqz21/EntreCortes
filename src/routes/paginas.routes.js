/**
 * Rutas de páginas SSR y redirecciones 301 desde las antiguas URLs de Wix
 */
const express = require('express');
const router = express.Router();
const paginasCtrl = require('../controllers/paginas.controller');

// Rutas principales limpias
router.get('/', paginasCtrl.mostrarInicio);
router.get('/servicios', paginasCtrl.mostrarServicios);
router.get('/catalogo/:slug', paginasCtrl.mostrarCatalogoCategoria);
router.get('/contacto', paginasCtrl.mostrarContacto);
router.get('/cotizador', paginasCtrl.mostrarCotizador);

// Redirecciones 301 desde las rutas heredadas de Wix para conservar SEO y enlaces compartidos
const redireccionesWix = {
  '/services-1': '/servicios',
  '/services-9-1': '/catalogo/sillas',
  '/services-9': '/catalogo/mesas',
  '/s-projects-basic': '/catalogo/cubiertos',
  '/services-8': '/catalogo/platos',
  '/about-1': '/catalogo/cristaleria',
  '/about-1-1': '/catalogo/manteleria',
  '/services-8-1': '/catalogo/lounge',
  '/services-8-2': '/catalogo/kids'
};

Object.entries(redireccionesWix).forEach(([origenWix, destino]) => {
  router.get(origenWix, (_req, res) => res.redirect(301, destino));
});

module.exports = router;
