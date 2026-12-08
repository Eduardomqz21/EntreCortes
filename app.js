/**
 * Servidor Principal - Entre Cortes Parrilla Urbana
 * Arquitectura modular en Node.js + Express + EJS
 */
require('dotenv').config();

const path = require('path');
const express = require('express');
const compression = require('compression');

const { PORT, NODE_ENV, CONTACTO_ENV } = require('./src/config/sitio.config');
const { obtenerSitio, obtenerCatalogo } = require('./src/utils/almacenamiento.util');
const { configurarHelmet, configurarCors } = require('./src/middlewares/seguridad.middleware');
const { manejarNoEncontrado, manejarErrorInterno } = require('./src/middlewares/errores.middleware');

const rutasPaginas = require('./src/routes/paginas.routes');
const rutasCatalogo = require('./src/routes/catalogo.routes');
const rutasCotizacion = require('./src/routes/cotizacion.routes');

const app = express();

// ==========================================
// SEGURIDAD Y PERFORMANCE
// ==========================================
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(configurarHelmet);
app.use(compression());
app.use(configurarCors);

// Parseo de JSON y formularios
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// ==========================================
// ARCHIVOS ESTÁTICOS Y MOTOR DE VISTAS EJS
// ==========================================
const ASSET_VERSION = '20261208-3';

app.use(
  express.static(path.join(__dirname, 'public'), {
    setHeaders: (res, filePath) => {
      if (filePath.match(/\.(png|jpg|jpeg|webp|svg|ico|mp4|webm)$/)) {
        res.setHeader('Cache-Control', 'public, max-age=604800');
      } else {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      }
    }
  })
);

app.set('views', path.join(__dirname, 'templates'));
app.set('view engine', 'ejs');

// Variables globales disponibles en todas las vistas EJS
app.use((req, res, next) => {
  const sitio = obtenerSitio();
  const contacto = {
    ...(sitio.contacto || {}),
    whatsappNumero: process.env.WHATSAPP_NUMBER || sitio.contacto?.whatsappNumero || CONTACTO_ENV.whatsappNumero,
    email: process.env.CONTACTO_EMAIL || sitio.contacto?.email || CONTACTO_ENV.email,
    telefonoTexto: process.env.CONTACTO_TELEFONO || sitio.contacto?.telefonoTexto || CONTACTO_ENV.telefonoTexto,
    direccion: process.env.CONTACTO_DIRECCION || sitio.contacto?.direccion || CONTACTO_ENV.direccion
  };

  res.locals.sitio = { ...sitio, contacto };
  res.locals.rutaActual = req.path;
  res.locals.assetVersion = ASSET_VERSION;
  res.locals.navLinks = [
    { texto: 'INICIO', href: '/' },
    { texto: 'SERVICIOS', href: '/servicios' },
    { texto: 'SILLAS', href: '/catalogo/sillas' },
    { texto: 'MESAS', href: '/catalogo/mesas' },
    { texto: 'CUBIERTOS', href: '/catalogo/cubiertos' },
    { texto: 'PLATO', href: '/catalogo/platos' },
    { texto: 'CRISTALERIA', href: '/catalogo/cristaleria' },
    { texto: 'CONTACTO', href: '/contacto' }
  ];
  next();
});

// ==========================================
// RUTAS DE SALUD, API REST Y PÁGINAS
// ==========================================
app.get('/salud', (_req, res) => {
  const { categorias } = obtenerCatalogo();
  res.status(200).json({
    estado: 'ok',
    servicio: 'Entre Cortes Parrilla Urbana',
    entorno: NODE_ENV,
    categorias: categorias.length,
    productos: categorias.reduce((sum, c) => sum + c.productos.length, 0)
  });
});

app.use('/api', rutasCatalogo);
app.use('/api', rutasCotizacion);
app.use('/', rutasPaginas);

// Manejo centralizado de errores
app.use(manejarNoEncontrado);
app.use(manejarErrorInterno);

// Inicio del servidor
if (require.main === module) {
  app.listen(PORT, () => {
    console.log('==========================================================');
    console.log('  Entre Cortes Parrilla Urbana — Servidor Node.js activo');
    console.log(`  URL Local : http://localhost:${PORT}`);
    console.log(`  Salud API : http://localhost:${PORT}/salud`);
    console.log(`  Catálogo  : http://localhost:${PORT}/api/catalogo`);
    console.log('==========================================================');
  });
}

module.exports = app;
