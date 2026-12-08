/**
 * Lógica del cliente — Entre Cortes Parrilla Urbana
 * Menú móvil, filtros de catálogo, carrusel, cotizador persistente y formulario de contacto
 */
(function () {
  const STORAGE_KEY = 'entrecortes_cotizador_v1';

  // ==========================================
  // UTILIDADES DE COTIZADOR (localStorage)
  // ==========================================
  function leerCotizador() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function guardarCotizador(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    actualizarBadgeNavbar(items);
  }

  function actualizarBadgeNavbar(items = leerCotizador()) {
    const badge = document.getElementById('navCotizadorCount');
    if (!badge) return;
    const totalPiezas = items.reduce((acc, it) => acc + (parseInt(it.cantidad, 10) || 0), 0);
    badge.textContent = String(totalPiezas);
  }

  function mostrarToast(texto) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = texto;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function formatearMoneda(num) {
    return `$${Number(num || 0).toLocaleString('es-MX', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  // ==========================================
  // 1. MENÚ RESPONSIVO MÓVIL
  // ==========================================
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const abierto = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(abierto));
    });
  }

  // ==========================================
  // 2. FILTROS Y BÚSQUEDA EN CATÁLOGO
  // ==========================================
  const searchInput = document.getElementById('catalogSearchInput');
  const subcatButtons = document.querySelectorAll('.subcat-pill');
  const productCards = document.querySelectorAll('.product-card');
  const emptyMsg = document.getElementById('emptySearchMsg');
  const visibleCountEl = document.getElementById('visibleCount');

  let subcatActiva = 'todas';

  function filtrarCatalogo() {
    if (!productCards.length) return;
    const termino = (searchInput ? searchInput.value : '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

    let visibles = 0;
    productCards.forEach((card) => {
      const nombre = (card.dataset.nombre || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const subcat = card.dataset.subcat || '';

      const coincideSub = subcatActiva === 'todas' || subcat === subcatActiva;
      const coincideTexto = !termino || nombre.includes(termino) || subcat.toLowerCase().includes(termino);

      if (coincideSub && coincideTexto) {
        card.hidden = false;
        visibles++;
      } else {
        card.hidden = true;
      }
    });

    if (visibleCountEl) visibleCountEl.textContent = String(visibles);
    if (emptyMsg) emptyMsg.hidden = visibles > 0;
  }

  if (searchInput) {
    searchInput.addEventListener('input', filtrarCatalogo);
  }

  subcatButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      subcatButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      subcatActiva = btn.dataset.subcat || 'todas';
      filtrarCatalogo();
    });
  });

  // Botones "Agregar a cotización" en tarjetas de catálogo
  document.querySelectorAll('.btn-add-quote').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const nombre = btn.dataset.nombre;
      const categoria = btn.dataset.categoria;
      const renta = btn.dataset.renta !== '' ? Number(btn.dataset.renta) : null;
      const reposicion = btn.dataset.reposicion !== '' ? Number(btn.dataset.reposicion) : null;
      const imagen = btn.dataset.imagen;

      const items = leerCotizador();
      const existente = items.find((i) => i.id === id);
      if (existente) {
        existente.cantidad += 1;
      } else {
        items.push({ id, nombre, categoria, renta, reposicion, imagen, cantidad: 1 });
      }
      guardarCotizador(items);
      mostrarToast(`Agregado a cotización: ${nombre}`);
    });
  });

  // ==========================================
  // 3. CARRUSEL EDITORIAL (CRISTALERÍA)
  // ==========================================
  const slides = document.querySelectorAll('.carousel-slide');
  const dots = document.querySelectorAll('.carousel-dot');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');

  if (slides.length > 0) {
    let idxActual = 0;

    function irASlide(nuevoIdx) {
      idxActual = (nuevoIdx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === idxActual));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === idxActual));
    }

    if (prevBtn) prevBtn.addEventListener('click', () => irASlide(idxActual - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => irASlide(idxActual + 1));
    dots.forEach((d) => {
      d.addEventListener('click', () => irASlide(Number(d.dataset.index || 0)));
    });
  }

  // ==========================================
  // 4. PÁGINA COTIZADOR (/cotizador)
  // ==========================================
  const quoteList = document.getElementById('quoteList');
  const quoteEmpty = document.getElementById('quoteEmptyState');
  const quoteTotals = document.getElementById('quoteTotals');
  const totalRentaDisplay = document.getElementById('totalRentaDisplay');
  const totalReposicionDisplay = document.getElementById('totalReposicionDisplay');
  const clearQuoteBtn = document.getElementById('clearQuoteBtn');
  const quoteForm = document.getElementById('quoteForm');
  const quoteResultBox = document.getElementById('quoteResultBox');

  function renderizarCotizador() {
    if (!quoteList) return;
    const items = leerCotizador();
    quoteList.innerHTML = '';

    if (items.length === 0) {
      if (quoteEmpty) quoteEmpty.hidden = false;
      if (quoteTotals) quoteTotals.hidden = true;
      return;
    }

    if (quoteEmpty) quoteEmpty.hidden = true;
    if (quoteTotals) quoteTotals.hidden = false;

    let sumaRenta = 0;
    let sumaRep = 0;

    items.forEach((item, index) => {
      const cant = Math.max(1, parseInt(item.cantidad, 10) || 1);
      if (typeof item.renta === 'number') sumaRenta += item.renta * cant;
      if (typeof item.reposicion === 'number') sumaRep += item.reposicion * cant;

      const row = document.createElement('div');
      row.className = 'quote-row';
      row.innerHTML = `
        <img src="${item.imagen}" alt="${item.nombre}" />
        <div>
          <div class="quote-row-title">${item.nombre}</div>
          <div class="quote-row-meta">
            ${item.categoria} · Renta: ${typeof item.renta === 'number' ? '$' + item.renta : 'Por cotizar'}
          </div>
        </div>
        <div class="qty-control">
          <button type="button" data-action="dec" data-idx="${index}" aria-label="Restar">−</button>
          <input type="number" min="1" max="5000" value="${cant}" data-action="set" data-idx="${index}" aria-label="Cantidad" />
          <button type="button" data-action="inc" data-idx="${index}" aria-label="Sumar">+</button>
        </div>
        <button type="button" class="btn-remove-item" data-action="del" data-idx="${index}" aria-label="Quitar">&times;</button>
      `;
      quoteList.appendChild(row);
    });

    if (totalRentaDisplay) totalRentaDisplay.textContent = `${formatearMoneda(sumaRenta)} MXN`;
    if (totalReposicionDisplay) totalReposicionDisplay.textContent = `${formatearMoneda(sumaRep)} MXN`;
  }

  if (quoteList) {
    renderizarCotizador();

    quoteList.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const idx = Number(btn.dataset.idx);
      const action = btn.dataset.action;
      const items = leerCotizador();
      if (!items[idx]) return;

      if (action === 'inc') items[idx].cantidad += 1;
      else if (action === 'dec') items[idx].cantidad = Math.max(1, items[idx].cantidad - 1);
      else if (action === 'del') items.splice(idx, 1);

      guardarCotizador(items);
      renderizarCotizador();
    });

    quoteList.addEventListener('change', (e) => {
      const input = e.target.closest('input[data-action="set"]');
      if (!input) return;
      const idx = Number(input.dataset.idx);
      const items = leerCotizador();
      if (!items[idx]) return;
      items[idx].cantidad = Math.max(1, Math.min(5000, parseInt(input.value, 10) || 1));
      guardarCotizador(items);
      renderizarCotizador();
    });
  }

  if (clearQuoteBtn) {
    clearQuoteBtn.addEventListener('click', () => {
      guardarCotizador([]);
      renderizarCotizador();
      mostrarToast('Lista de cotización vaciada.');
    });
  }

  if (quoteForm) {
    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const items = leerCotizador();
      if (items.length === 0) {
        quoteResultBox.hidden = false;
        quoteResultBox.className = 'quote-result-box is-error';
        quoteResultBox.textContent = 'Agrega al menos un artículo del catálogo antes de enviar tu cotización.';
        return;
      }

      const payload = {
        nombre: quoteForm.nombre.value.trim(),
        telefono: quoteForm.telefono.value.trim(),
        email: quoteForm.email.value.trim(),
        fechaEvento: quoteForm.fechaEvento.value,
        invitados: quoteForm.invitados.value,
        tipoEvento: quoteForm.tipoEvento.value,
        notas: quoteForm.notas.value.trim(),
        items: items.map((i) => ({ id: i.id, cantidad: i.cantidad }))
      };

      try {
        const res = await fetch('/api/cotizaciones', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();

        quoteResultBox.hidden = false;
        if (!res.ok || !data.exito) {
          quoteResultBox.className = 'quote-result-box is-error';
          quoteResultBox.textContent = data.mensaje || 'No se pudo procesar tu cotización.';
          return;
        }

        quoteResultBox.className = 'quote-result-box';
        quoteResultBox.innerHTML = `
          <strong>¡Cotización ${data.folio} guardada!</strong><br />
          Total estimado en renta: <strong>${formatearMoneda(data.cotizacion.totalRenta)} MXN</strong>.<br />
          <a href="${data.whatsappUrl}" target="_blank" rel="noopener noreferrer">
            Abrir resumen listo en WhatsApp &rarr;
          </a>
        `;
      } catch (_) {
        quoteResultBox.hidden = false;
        quoteResultBox.className = 'quote-result-box is-error';
        quoteResultBox.textContent = 'Error de conexión con el servidor.';
      }
    });
  }

  // ==========================================
  // 5. FORMULARIO DE CONTACTO (/contacto)
  // ==========================================
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (contactStatus) {
        contactStatus.textContent = 'Enviando mensaje...';
        contactStatus.className = 'form-status';
      }

      const payload = {
        nombre: contactForm.nombre.value.trim(),
        telefono: contactForm.telefono.value.trim(),
        email: contactForm.email.value.trim(),
        servicio: contactForm.servicio.value,
        mensaje: contactForm.mensaje.value.trim()
      };

      try {
        const res = await fetch('/api/contacto', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok || !data.exito) {
          contactStatus.textContent = data.mensaje || 'Revisa los campos obligatorios.';
          contactStatus.className = 'form-status error';
          return;
        }
        contactStatus.textContent = data.mensaje;
        contactStatus.className = 'form-status ok';
        contactForm.reset();
      } catch (_) {
        contactStatus.textContent = 'No se pudo enviar el mensaje. Intenta de nuevo.';
        contactStatus.className = 'form-status error';
      }
    });
  }

  // Inicializar contador global en el navbar
  actualizarBadgeNavbar();
})();
