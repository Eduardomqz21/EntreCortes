/**
 * Middlewares de seguridad HTTP, CORS y limitación de peticiones
 */
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const configurarHelmet = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      mediaSrc: ["'self'", 'data:', 'blob:'],
      connectSrc: ["'self'"]
    }
  },
  crossOriginEmbedderPolicy: false
});

const configurarCors = cors({
  origin: (origin, callback) => {
    const permitidos = process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim().replace(/\/$/, ''))
      : [];
    if (
      !origin ||
      permitidos.includes(origin) ||
      origin.startsWith('http://localhost') ||
      origin.startsWith('http://127.0.0.1')
    ) {
      return callback(null, true);
    }
    return callback(new Error('Origen no permitido por CORS'));
  },
  credentials: true,
  optionsSuccessStatus: 200
});

const limitadorEnvios = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    exito: false,
    mensaje: 'Demasiadas solicitudes desde esta dirección. Intenta nuevamente en unos minutos.'
  }
});

module.exports = {
  configurarHelmet,
  configurarCors,
  limitadorEnvios
};
