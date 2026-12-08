/**
 * Controlador de vistas SSR (EJS) para las páginas públicas de Entre Cortes Parrilla Urbana
 */
const {
  obtenerCatalogo,
  obtenerServicios,
  obtenerSitio
} = require('../utils/almacenamiento.util');

function mostrarInicio(_req, res) {
  const { categorias } = obtenerCatalogo();
  const sitio = obtenerSitio();

  return res.render('index', {
    tituloPagina: 'INICIO',
    rutaActual: '/',
    categorias,
    galeria: sitio.galeria || []
  });
}

function mostrarServicios(_req, res) {
  const servicios = obtenerServicios();
  return res.render('servicios', {
    tituloPagina: 'SERVICIOS',
    rutaActual: '/servicios',
    servicios
  });
}

function mostrarCatalogoCategoria(req, res, next) {
  const { slug } = req.params;
  const { categorias } = obtenerCatalogo();
  const categoria = categorias.find((c) => c.slug === slug.toLowerCase());

  if (!categoria) {
    return next();
  }

  return res.render('catalogo', {
    tituloPagina: categoria.nombre,
    rutaActual: `/catalogo/${categoria.slug}`,
    categoria,
    categorias
  });
}

function mostrarContacto(_req, res) {
  return res.render('contacto', {
    tituloPagina: 'CONTACTO',
    rutaActual: '/contacto'
  });
}

function mostrarCotizador(_req, res) {
  const { categorias } = obtenerCatalogo();
  return res.render('cotizador', {
    tituloPagina: 'COTIZADOR',
    rutaActual: '/cotizador',
    categorias
  });
}

module.exports = {
  mostrarInicio,
  mostrarServicios,
  mostrarCatalogoCategoria,
  mostrarContacto,
  mostrarCotizador
};
