/**
 * Middlewares centralizados para manejo de errores 404 y 500
 */
function manejarNoEncontrado(req, res) {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({
      exito: false,
      mensaje: 'Recurso no encontrado en la API.'
    });
  }
  return res.status(404).render('404', {
    tituloPagina: 'Página no encontrada',
    rutaActual: req.path
  });
}

function manejarErrorInterno(err, req, res, _next) {
  console.error('[Error del Servidor]', err.stack || err.message);
  if (req.path.startsWith('/api/') || req.headers.accept?.includes('application/json')) {
    return res.status(500).json({
      exito: false,
      mensaje: 'Ocurrió un error interno en el servidor.'
    });
  }
  return res.status(500).render('404', {
    tituloPagina: 'Error interno',
    rutaActual: req.path,
    esErrorServidor: true
  });
}

module.exports = {
  manejarNoEncontrado,
  manejarErrorInterno
};
