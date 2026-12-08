/**
 * Controlador API REST para cotizaciones de mobiliario y mensajes de contacto
 */
const {
  obtenerCotizacionesData,
  guardarCotizacionesData,
  buscarProductoPorId,
  obtenerSitio
} = require('../utils/almacenamiento.util');

function limpiarCadena(valor, maxLen = 300) {
  return String(valor || '').trim().slice(0, maxLen);
}

function crearCotizacion(req, res) {
  const { nombre, telefono, email, fechaEvento, invitados, tipoEvento, notas, items } = req.body || {};

  const nombreLimpio = limpiarCadena(nombre, 120);
  const telefonoLimpio = limpiarCadena(telefono, 40);

  if (!nombreLimpio || !telefonoLimpio) {
    return res.status(400).json({
      exito: false,
      mensaje: 'Por favor ingresa tu nombre y teléfono para generar la cotización.'
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      exito: false,
      mensaje: 'Agrega al menos un artículo del catálogo a tu cotización.'
    });
  }

  const detalle = [];
  let totalRenta = 0;
  let totalReposicion = 0;
  let tienePorCotizar = false;

  for (const entrada of items) {
    const cantidad = Math.max(1, Math.min(5000, parseInt(entrada.cantidad, 10) || 1));
    const producto = buscarProductoPorId(entrada.id);
    if (!producto) continue;

    const subtotalRenta = typeof producto.renta === 'number' ? producto.renta * cantidad : null;
    const subtotalReposicion = typeof producto.reposicion === 'number' ? producto.reposicion * cantidad : null;

    if (subtotalRenta !== null) totalRenta += subtotalRenta;
    else tienePorCotizar = true;

    if (subtotalReposicion !== null) totalReposicion += subtotalReposicion;

    detalle.push({
      id: producto.id,
      nombre: producto.nombre,
      categoria: producto.categoriaNombre,
      cantidad,
      rentaUnitaria: producto.renta,
      reposicionUnitaria: producto.reposicion,
      subtotalRenta
    });
  }

  if (detalle.length === 0) {
    return res.status(400).json({
      exito: false,
      mensaje: 'Ninguno de los artículos seleccionados fue válido.'
    });
  }

  const folio = `EC-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const registro = {
    folio,
    fechaRegistro: new Date().toISOString(),
    cliente: {
      nombre: nombreLimpio,
      telefono: telefonoLimpio,
      email: limpiarCadena(email, 120),
      fechaEvento: limpiarCadena(fechaEvento, 40),
      invitados: limpiarCadena(invitados, 20),
      tipoEvento: limpiarCadena(tipoEvento, 80),
      notas: limpiarCadena(notas, 500)
    },
    items: detalle,
    totalRenta: Number(totalRenta.toFixed(2)),
    totalReposicion: Number(totalReposicion.toFixed(2)),
    tienePorCotizar
  };

  const data = obtenerCotizacionesData();
  data.cotizaciones.unshift(registro);
  guardarCotizacionesData(data);

  const sitio = obtenerSitio();
  const waNum = (sitio.contacto && sitio.contacto.whatsappNumero) || '523318451723';
  const lineas = [
    `Hola Entre Cortes Parrilla Urbana, solicito cotización (Folio ${folio}):`,
    `Cliente: ${registro.cliente.nombre}`,
    `Tel: ${registro.cliente.telefono}`,
    registro.cliente.fechaEvento ? `Fecha del evento: ${registro.cliente.fechaEvento}` : null,
    registro.cliente.invitados ? `Invitados aprox.: ${registro.cliente.invitados}` : null,
    registro.cliente.tipoEvento ? `Tipo de evento: ${registro.cliente.tipoEvento}` : null,
    '',
    'Artículos solicitados:',
    ...detalle.map((d) =>
      `- ${d.cantidad}x ${d.nombre} (${d.subtotalRenta !== null ? `$${d.subtotalRenta.toFixed(2)}` : 'Por cotizar'})`
    ),
    '',
    `Total estimado en renta: $${registro.totalRenta.toFixed(2)} MXN${tienePorCotizar ? ' (+ artículos por cotizar)' : ''}`,
    registro.cliente.notas ? `Notas: ${registro.cliente.notas}` : null
  ].filter((l) => l !== null);

  const whatsappUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(lineas.join('\n'))}`;

  return res.status(201).json({
    exito: true,
    mensaje: 'Cotización registrada correctamente.',
    folio,
    cotizacion: registro,
    whatsappUrl
  });
}

function listarCotizaciones(_req, res) {
  const data = obtenerCotizacionesData();
  return res.json({
    exito: true,
    total: data.cotizaciones.length,
    cotizaciones: data.cotizaciones
  });
}

function registrarMensajeContacto(req, res) {
  const { nombre, email, telefono, servicio, mensaje } = req.body || {};

  const nombreLimpio = limpiarCadena(nombre, 120);
  const mensajeLimpio = limpiarCadena(mensaje, 1000);

  if (!nombreLimpio || !mensajeLimpio) {
    return res.status(400).json({
      exito: false,
      mensaje: 'Por favor proporciona tu nombre y un mensaje.'
    });
  }

  const nuevoMensaje = {
    id: `MSG-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    fecha: new Date().toISOString(),
    nombre: nombreLimpio,
    email: limpiarCadena(email, 120),
    telefono: limpiarCadena(telefono, 40),
    servicio: limpiarCadena(servicio, 80),
    mensaje: mensajeLimpio
  };

  const data = obtenerCotizacionesData();
  data.mensajes.unshift(nuevoMensaje);
  guardarCotizacionesData(data);

  return res.status(201).json({
    exito: true,
    mensaje: '¡Gracias! Tu mensaje ha sido recibido por el equipo de Entre Cortes Parrilla Urbana.',
    registro: nuevoMensaje
  });
}

module.exports = {
  crearCotizacion,
  listarCotizaciones,
  registrarMensajeContacto
};
