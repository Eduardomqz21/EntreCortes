# Entre Cortes Parrilla Urbana — App Web en Node.js

Aplicación web y API REST desarrollada en **Node.js + Express + EJS** basada en el sitio de **Entre Cortes Parrilla Urbana** (catering a la parrilla, banquetes y renta de mobiliario/cristalería en Zapopan, Jalisco), siguiendo la arquitectura modular utilizada en tus proyectos anteriores (`RedGatos`, `Tauro_Web`, `PuntoDeVenta` y `AquaChapala`).

## Estructura del Proyecto

```text
entre-cortes-parrilla/
├── app.js                         # Servidor principal Express, seguridad y vistas
├── package.json                   # Dependencias y scripts (CommonJS)
├── .env.example                   # Variables de entorno recomendadas
├── data/                          # Base de datos JSON local
│   ├── catalogo.json              # 8 categorías y 169 artículos reales con precios
│   ├── servicios.json             # Parrilladas, Banquete y Servicios Adicionales
│   ├── sitio.json                 # Marca, contacto, redes sociales y galería
│   └── cotizaciones.json          # Registro persistente de cotizaciones y mensajes
├── src/
│   ├── config/
│   │   └── sitio.config.js        # Configuración de rutas y variables de entorno
│   ├── controllers/
│   │   ├── paginas.controller.js  # Controlador de vistas EJS
│   │   ├── catalogo.controller.js # API REST del catálogo y servicios
│   │   └── cotizacion.controller.js # API REST de cotizaciones y contacto
│   ├── middlewares/
│   │   ├── seguridad.middleware.js # Helmet, CORS y Rate Limit
│   │   └── errores.middleware.js   # Manejo centralizado 404 / 500
│   ├── routes/
│   │   ├── paginas.routes.js      # Rutas públicas + redirecciones 301 de Wix
│   │   ├── catalogo.routes.js     # /api/catalogo, /api/servicios, /api/sitio
│   │   └── cotizacion.routes.js   # /api/cotizaciones, /api/contacto
│   └── utils/
│       └── almacenamiento.util.js # Lectura y escritura segura de archivos JSON
├── templates/                     # Plantillas EJS
│   ├── partials/
│   │   ├── header.ejs
│   │   └── footer.ejs
│   ├── index.ejs                  # Inicio (Hero, 8 categorías, galería)
│   ├── servicios.ejs              # Servicios de catering con enlaces WhatsApp
│   ├── catalogo.ejs               # Vista dinámica para las 8 categorías
│   ├── contacto.ejs               # Información de contacto + formulario
│   ├── cotizador.ejs              # Cotizador interactivo con envío a WhatsApp
│   └── 404.ejs
└── public/
    ├── css/styles.css             # Diseño fiel a la identidad visual de la marca
    ├── js/app.js                  # Filtros, búsqueda, carrusel y cotizador
    └── img/                       # Imágenes descargadas localmente (0 dependencia de Wix)
```

## Instalación y Ejecución

```bash
npm install
npm start
```

Abre en tu navegador: `http://localhost:3000`

## Endpoints de la API REST

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/salud` | Estado del servidor y conteo de catálogo |
| `GET` | `/api/catalogo` | Catálogo completo o búsqueda (`?q=silla&categoria=sillas`) |
| `GET` | `/api/catalogo/:slug` | Productos de una categoría específica |
| `GET` | `/api/servicios` | Lista de servicios de catering |
| `GET` | `/api/sitio` | Información general de marca y contacto |
| `GET` | `/api/cotizaciones` | Lista de cotizaciones registradas |
| `POST` | `/api/cotizaciones` | Registra una cotización y genera enlace de WhatsApp |
| `POST` | `/api/contacto` | Guarda un mensaje del formulario de contacto |
