/**
 * Lógica del cliente — Entre Cortes Parrilla Urbana
 * Slideshows automáticos, scroll-reveal, lightbox, filtros, carrusel, cotizador y contacto
 */
(function () {
  const STORAGE_KEY = 'entrecortes_cotizador_v1';

  // Activar modo animaciones progresivas
  document.documentElement.classList.add('js-anim');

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

  function guardarCotizador(items, animar = false) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    actualizarBadgeNavbar(items, animar);
  }

  function actualizarBadgeNavbar(items = leerCotizador(), animar = false) {
    const badge = document.getElementById('navCotizadorCount');
    if (!badge) return;
    const totalPiezas = items.reduce((acc, it) => acc + (parseInt(it.cantidad, 10) || 0), 0);
    badge.textContent = String(totalPiezas);
    if (animar) {
      badge.classList.remove('is-popping');
      void badge.offsetWidth;
      badge.classList.add('is-popping');
    }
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
  // 1. HEADER SCROLL, PROGRESO Y VOLVER ARRIBA
  // ==========================================
  const siteHeader = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgressBar');
  const backToTopBtn = document.getElementById('backToTop');

  function actualizarEstadoScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', y > 24);
    if (backToTopBtn) backToTopBtn.classList.toggle('is-shown', y > 420);

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }
  }

  window.addEventListener('scroll', actualizarEstadoScroll, { passive: true });
  actualizarEstadoScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ==========================================
  // 2. MENÚ RESPONSIVO MÓVIL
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
  // 3. HERO SLIDESHOW AUTOMÁTICO (HOME)
  // ==========================================
  const heroSlider = document.getElementById('heroSlider');
  if (heroSlider) {
    const heroSlides = heroSlider.querySelectorAll('.hero-slide');
    const heroDots = heroSlider.querySelectorAll('.hero-dot');
    const intervalo = Number(heroSlider.dataset.autoplay) || 5500;

    if (heroSlides.length > 1) {
      let idxHero = 0;
      let timerHero = null;

      function activarHeroSlide(nuevoIdx) {
        idxHero = (nuevoIdx + heroSlides.length) % heroSlides.length;
        heroSlides.forEach((s, i) => {
          s.classList.remove('is-active');
          if (i === idxHero) {
            void s.offsetWidth; // Reiniciar animación Ken Burns
            s.classList.add('is-active');
          }
        });
        heroDots.forEach((d, i) => d.classList.toggle('is-active', i === idxHero));
      }

      function iniciarHeroAuto() {
        detenerHeroAuto();
        timerHero = setInterval(() => activarHeroSlide(idxHero + 1), intervalo);
      }

      function detenerHeroAuto() {
        if (timerHero) {
          clearInterval(timerHero);
          timerHero = null;
        }
      }

      heroDots.forEach((dot) => {
        dot.addEventListener('click', () => {
          activarHeroSlide(Number(dot.dataset.heroDot || 0));
          iniciarHeroAuto();
        });
      });

      heroSlider.addEventListener('mouseenter', detenerHeroAuto);
      heroSlider.addEventListener('mouseleave', iniciarHeroAuto);
      iniciarHeroAuto();
    }
  }

  // ==========================================
  // 4. AUTO-SLIDERS DE FOTOS Y VIDEOS EN SERVICIOS
  // ==========================================
  document.querySelectorAll('.auto-slider').forEach((slider, sliderOffset) => {
    const slidesMedia = slider.querySelectorAll('.auto-slide-media, .auto-slide-img, .auto-slide-video');
    const dots = slider.querySelectorAll('.auto-slider-dot');
    if (slidesMedia.length === 0) return;

    function reproducirVideoSeguro(el) {
      if (el.tagName !== 'VIDEO') return;
      el.muted = true;
      el.playsInline = true;
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }

    // Asegurar que el primer video arranque en silencio
    reproducirVideoSeguro(slidesMedia[0]);
    if (slidesMedia.length <= 1) return;

    const ms = Number(slider.dataset.sliderInterval) || 4200;
    let idx = 0;
    let timer = null;

    function mostrar(n) {
      const anterior = slidesMedia[idx];
      idx = (n + slidesMedia.length) % slidesMedia.length;
      const actual = slidesMedia[idx];

      slidesMedia.forEach((mediaEl, i) => {
        mediaEl.classList.remove('is-active');
        if (i === idx) {
          if (mediaEl.tagName === 'VIDEO') {
            if (mediaEl.readyState >= 1) {
              try { mediaEl.currentTime = 0; } catch (_) {}
            }
            reproducirVideoSeguro(mediaEl);
          }
          void mediaEl.offsetWidth;
          mediaEl.classList.add('is-active');
        }
      });

      // Pausar video saliente una vez que termina la transición de opacidad (1s)
      if (anterior && anterior !== actual && anterior.tagName === 'VIDEO') {
        setTimeout(() => {
          if (!anterior.classList.contains('is-active')) {
            anterior.pause();
          }
        }, 1050);
      }

      dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
    }

    function play() {
      stop();
      timer = setInterval(() => mostrar(idx + 1), ms);
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        mostrar(Number(dot.dataset.slideTo || 0));
        play();
      });
    });

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', play);

    // Desfase suave para que no cambien los 3 sliders al mismo segundo exacto
    setTimeout(play, sliderOffset * 900);
  });

  // ==========================================
  // 5. SCROLL REVEAL (IntersectionObserver)
  // ==========================================
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  if (revealEls.length > 0) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }
  }

  // ==========================================
  // 6. LIGHTBOX GLOBAL (GALERÍA Y PRODUCTOS)
  // ==========================================
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  if (lightboxModal && lightboxImg) {
    let grupoActual = [];
    let indiceActual = 0;

    function mostrarFotoLightbox(idx) {
      if (!grupoActual.length) return;
      indiceActual = (idx + grupoActual.length) % grupoActual.length;
      const item = grupoActual[indiceActual];
      lightboxImg.src = item.src;
      lightboxImg.alt = item.title;
      if (lightboxCaption) lightboxCaption.textContent = item.title;
      const hayMultiples = grupoActual.length > 1;
      if (lightboxPrev) lightboxPrev.hidden = !hayMultiples;
      if (lightboxNext) lightboxNext.hidden = !hayMultiples;
    }

    function abrirLightbox(triggerEl) {
      const contenedor = triggerEl.closest('[data-lightbox-group]');
      const mapa = new Map();
      if (contenedor) {
        contenedor.querySelectorAll('[data-lightbox-src]').forEach((el) => {
          const key = el.dataset.lightboxIndex || el.dataset.lightboxSrc;
          if (!mapa.has(key)) {
            mapa.set(key, {
              src: el.dataset.lightboxSrc,
              title: el.dataset.lightboxTitle || ''
            });
          }
        });
      }
      grupoActual = [...mapa.values()];
      const targetSrc = triggerEl.dataset.lightboxSrc;
      const foundIdx = grupoActual.findIndex((x) => x.src === targetSrc);
      mostrarFotoLightbox(foundIdx >= 0 ? foundIdx : 0);
      lightboxModal.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    function cerrarLightbox() {
      lightboxModal.hidden = true;
      document.body.style.overflow = '';
    }

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-lightbox-src]');
      if (trigger) abrirLightbox(trigger);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && document.activeElement?.matches('[data-lightbox-src]')) {
        abrirLightbox(document.activeElement);
        return;
      }
      if (lightboxModal.hidden) return;
      if (e.key === 'Escape') cerrarLightbox();
      if (e.key === 'ArrowLeft') mostrarFotoLightbox(indiceActual - 1);
      if (e.key === 'ArrowRight') mostrarFotoLightbox(indiceActual + 1);
    });

    if (lightboxClose) lightboxClose.addEventListener('click', cerrarLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => mostrarFotoLightbox(indiceActual - 1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => mostrarFotoLightbox(indiceActual + 1));
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) cerrarLightbox();
    });
  }

  // ==========================================
  // 7. FILTROS Y BÚSQUEDA EN CATÁLOGO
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
        card.classList.add('is-visible');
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

  // Botones "Agregar a cotización" con micro-animación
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
      guardarCotizador(items, true);
      mostrarToast(`Agregado a cotización: ${nombre}`);

      const textoOriginal = btn.textContent;
      btn.classList.add('is-added');
      btn.textContent = '✓ Agregado';
      setTimeout(() => {
        btn.classList.remove('is-added');
        btn.textContent = textoOriginal;
      }, 950);
    });
  });

  // ==========================================
  // 8. CARRUSEL EDITORIAL CON AUTO-PLAY (CRISTALERÍA)
  // ==========================================
  const editorialCarousel = document.getElementById('editorialCarousel');
  const slides = document.querySelectorAll('.carousel-slide');
  const dots = document.querySelectorAll('.carousel-dot');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const progressFill = document.getElementById('carouselProgressFill');

  if (slides.length > 0) {
    let idxActual = 0;
    let autoTimer = null;
    const msAuto = editorialCarousel ? Number(editorialCarousel.dataset.autoplay) || 5200 : 5200;

    function reiniciarBarra() {
      if (!progressFill) return;
      progressFill.classList.remove('is-running');
      void progressFill.offsetWidth;
      progressFill.classList.add('is-running');
    }

    function irASlide(nuevoIdx) {
      idxActual = (nuevoIdx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === idxActual));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === idxActual));
      reiniciarBarra();
    }

    function iniciarAuto() {
      detenerAuto();
      reiniciarBarra();
      autoTimer = setInterval(() => irASlide(idxActual + 1), msAuto);
    }

    function detenerAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
      if (progressFill) progressFill.classList.remove('is-running');
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { irASlide(idxActual - 1); iniciarAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { irASlide(idxActual + 1); iniciarAuto(); });
    dots.forEach((d) => {
      d.addEventListener('click', () => {
        irASlide(Number(d.dataset.index || 0));
        iniciarAuto();
      });
    });

    if (editorialCarousel) {
      editorialCarousel.addEventListener('mouseenter', detenerAuto);
      editorialCarousel.addEventListener('mouseleave', iniciarAuto);
    }
    iniciarAuto();
  }

  // ==========================================
  // 9. PÁGINA COTIZADOR (/cotizador)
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
  // 10. FORMULARIO DE CONTACTO (/contacto)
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
