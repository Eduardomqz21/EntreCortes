/**
 * Utilidad de lectura y persistencia JSON en la carpeta data/
 */
const fs = require('fs');
const path = require('path');
const { ARCHIVOS } = require('../config/sitio.config');

function leerJSON(rutaArchivo, valorPorDefecto = {}) {
  try {
    if (!fs.existsSync(rutaArchivo)) {
      return valorPorDefecto;
    }
    const contenido = fs.readFileSync(rutaArchivo, 'utf8');
    return JSON.parse(contenido);
  } catch (error) {
    console.error(`[Almacenamiento] Error al leer ${rutaArchivo}:`, error.message);
    return valorPorDefecto;
  }
}

function guardarJSON(rutaArchivo, datos) {
  fs.mkdirSync(path.dirname(rutaArchivo), { recursive: true });
  const temporal = `${rutaArchivo}.tmp`;
  fs.writeFileSync(temporal, JSON.stringify(datos, null, 2), 'utf8');
  fs.renameSync(temporal, rutaArchivo);
}

function obtenerCatalogo() {
  return leerJSON(ARCHIVOS.CATALOGO, { categorias: [] });
}

function obtenerServicios() {
  return leerJSON(ARCHIVOS.SERVICIOS, { secciones: [] });
}

function obtenerSitio() {
  return leerJSON(ARCHIVOS.SITIO, {});
}

function obtenerCotizacionesData() {
  return leerJSON(ARCHIVOS.COTIZACIONES, { cotizaciones: [], mensajes: [] });
}

function guardarCotizacionesData(data) {
  guardarJSON(ARCHIVOS.COTIZACIONES, data);
}

function buscarProductoPorId(productoId) {
  const { categorias } = obtenerCatalogo();
  for (const cat of categorias) {
    const encontrado = cat.productos.find((p) => p.id === productoId);
    if (encontrado) {
      return { ...encontrado, categoriaSlug: cat.slug, categoriaNombre: cat.nombre };
    }
  }
  return null;
}

module.exports = {
  leerJSON,
  guardarJSON,
  obtenerCatalogo,
  obtenerServicios,
  obtenerSitio,
  obtenerCotizacionesData,
  guardarCotizacionesData,
  buscarProductoPorId
};
