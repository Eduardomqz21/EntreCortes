/**
 * Configuración centralizada de Entre Cortes Parrilla Urbana
 */
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');

module.exports = {
  PORT: Number(process.env.PORT || 3000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  ROOT_DIR,
  DATA_DIR,
  ARCHIVOS: {
    CATALOGO: path.join(DATA_DIR, 'catalogo.json'),
    SERVICIOS: path.join(DATA_DIR, 'servicios.json'),
    SITIO: path.join(DATA_DIR, 'sitio.json'),
    COTIZACIONES: path.join(DATA_DIR, 'cotizaciones.json')
  },
  CONTACTO_ENV: {
    whatsappNumero: process.env.WHATSAPP_NUMBER || '523318451723',
    email: process.env.CONTACTO_EMAIL || 'info@misitio.com',
    telefonoTexto: process.env.CONTACTO_TELEFONO || '+52 33 1845 1723',
    direccion: process.env.CONTACTO_DIRECCION || 'Calle Cipreces 1780, 45180 Zapopan, Jalisco'
  }
};
