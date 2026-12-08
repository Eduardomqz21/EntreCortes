/**
 * Controlador API REST del catálogo de mobiliario y servicios de catering
 */
const {
  obtenerCatalogo,
  obtenerServicios,
  obtenerSitio
} = require('../utils/almacenamiento.util');

function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function listarCatalogo(req, res) {
  const { categorias } = obtenerCatalogo();
  const consulta = normalizarTexto(req.query.q);
  const filtroCat = normalizarTexto(req.query.categoria);

  if (!consulta && !filtroCat) {
    return res.json({
      exito: true,
      totalCategorias: categorias.length,
      totalProductos: categorias.reduce((sum, c) => sum + c.productos.length, 0),
      categorias
    });
  }

  const resultados = [];
  for (const cat of categorias) {
    if (filtroCat && cat.slug !== filtroCat) continue;
    for (const prod of cat.productos) {
      const textoBuscable = normalizarTexto(`${prod.nombre} ${prod.subcategoria || ''} ${cat.nombre}`);
      if (!consulta || textoBuscable.includes(consulta)) {
        resultados.push({
          ...prod,
          categoriaSlug: cat.slug,
          categoriaNombre: cat.nombre
        });
      }
    }
  }

  return res.json({
    exito: true,
    consulta: req.query.q || '',
    total: resultados.length,
    productos: resultados
  });
}

function obtenerCategoriaPorSlug(req, res) {
  const slug = normalizarTexto(req.params.slug);
  const { categorias } = obtenerCatalogo();
  const categoria = categorias.find((c) => c.slug === slug);

  if (!categoria) {
    return res.status(404).json({
      exito: false,
      mensaje: `No se encontró la categoría '${req.params.slug}'.`
    });
  }

  return res.json({
    exito: true,
    categoria
  });
}

function listarServicios(_req, res) {
  const servicios = obtenerServicios();
  return res.json({
    exito: true,
    servicios
  });
}

function obtenerInfoSitio(_req, res) {
  const sitio = obtenerSitio();
  return res.json({
    exito: true,
    sitio
  });
}

module.exports = {
  listarCatalogo,
  obtenerCategoriaPorSlug,
  listarServicios,
  obtenerInfoSitio
};
