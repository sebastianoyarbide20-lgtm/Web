/* ==========================================================================
   ALIAR ROSARIO — Interactividad del prototipo
   JavaScript sin dependencias ni compilación (solo Lucide por CDN para íconos).
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. CONFIGURACIÓN — lo único que hace falta editar antes de publicar
     ------------------------------------------------------------------------ */
  const CONFIG = {
    // WhatsApp del coordinador en Rosario, con código de país.
    // WhatsApp Business del proyecto, con código de país (se usa en wa.me/5493417181147).
    whatsapp: '+54 9 341 718 1147',

    // Correo de contacto del proyecto (se muestra en el pie y en las preguntas frecuentes).
    email: 'aliar.proyecto@gmail.com',

    // Endpoint que recibe las postulaciones (Worker de Cloudflare: las guarda y avisa por correo).
    // Vacío = envío simulado (no se guarda ningún dato).
    formEndpoint: '/api/postular',

    // Opcional: link de agenda (Calendly, Google Calendar, Cal.com...).
    // Vacío = el botón "Agendar" pide el turno por WhatsApp con los datos ya cargados.
    agendaUrl: '',

    // Cierre de inscripción (AAAA-MM-DD, hora de Argentina) para el contador de días.
    cierreInscripcion: '2026-12-10',

    // ID del Píxel de Meta (Administrador de eventos de Meta → Orígenes de datos).
    // Vacío = el píxel no se carga. Solo números, por ejemplo '123456789012345'.
    metaPixelId: '',
  };

  /* ------------------------------------------------------------------------
     2. UTILIDADES
     ------------------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduceMotion = () => motionQuery.matches;
  const scrollBehavior = () => (reduceMotion() ? 'auto' : 'smooth');
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const money = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

  document.documentElement.classList.add('js');

  // Íconos Lucide: reemplaza <i data-lucide="..."> por SVG (también en contenido dinámico).
  const toPascal = (name) => name.replace(/(\w)(\w*)(_|-|\s*)/g, (m, a, b) => a.toUpperCase() + b.toLowerCase());
  function renderIcons(root = document) {
    const lib = window.lucide;
    if (!lib || !lib.icons || !lib.createElement) return;
    root.querySelectorAll('i[data-lucide]').forEach((el) => {
      const name = el.getAttribute('data-lucide');
      const node = lib.icons[toPascal(name)];
      if (!node) return;
      const svg = lib.createElement(node);
      svg.setAttribute('class', ['lucide', `lucide-${name}`, el.getAttribute('class') || ''].join(' ').trim());
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      el.replaceWith(svg);
    });
  }

  // Aviso breve en pantalla
  let toastTimer;
  function showToast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 4200);
  }

  /* ------------------------------------------------------------------------
     3. WHATSAPP
     ------------------------------------------------------------------------ */
  const WA_DIGITS = CONFIG.whatsapp.replace(/\D/g, '');
  const WA_READY = !/x/i.test(CONFIG.whatsapp) && WA_DIGITS.length >= 10 && WA_DIGITS.length <= 15;
  const waLink = (text) => `https://wa.me/${WA_DIGITS}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

  function setWhatsApp(anchor, text) {
    if (!anchor) return;
    anchor.href = waLink(text);
    anchor.target = '_blank';
    anchor.rel = 'noopener';
    anchor.setAttribute('data-wa-link', '');
  }

  /* ------------------------------------------------------------------------
     MEDICIÓN: origen de la visita (UTM) y Píxel de Meta
     ------------------------------------------------------------------------ */
  const ORIGEN_KEY = 'aliar_origen';
  const UTM = {
    utm_source: 'origen_fuente', utm_medium: 'origen_medio', utm_campaign: 'origen_campania',
    utm_content: 'origen_anuncio', utm_term: 'origen_termino', fbclid: 'origen_fbclid', gclid: 'origen_gclid',
  };

  // Guarda de dónde vino la visita. Si llega desde un anuncio (con UTM o fbclid),
  // ese origen reemplaza al anterior; una visita directa no borra un origen ya guardado.
  function initOrigen() {
    let params;
    try { params = new URLSearchParams(window.location.search); } catch (error) { return; }
    const nuevo = {};
    Object.entries(UTM).forEach(([param, campo]) => {
      const v = params.get(param);
      if (v) nuevo[campo] = v.slice(0, 150);
    });
    let guardado = null;
    try { guardado = JSON.parse(localStorage.getItem(ORIGEN_KEY) || 'null'); } catch (error) { guardado = null; }
    if (Object.keys(nuevo).length || !guardado) {
      let referente = '';
      try { referente = document.referrer && new URL(document.referrer).host !== location.host ? document.referrer.slice(0, 200) : ''; } catch (error) { referente = ''; }
      const origen = { ...nuevo, origen_referente: referente, origen_pagina: (location.pathname + location.search).slice(0, 200), origen_fecha: new Date().toISOString() };
      try { localStorage.setItem(ORIGEN_KEY, JSON.stringify(origen)); } catch (error) { /* modo privado: se usa solo en esta visita */ }
      window.__aliarOrigen = origen;
    } else {
      window.__aliarOrigen = guardado;
    }
  }
  const origenVisita = () => window.__aliarOrigen || {};

  function initPixel() {
    const id = String(CONFIG.metaPixelId || '').trim();
    if (!/^\d{6,20}$/.test(id) || window.fbq) return;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', id);
    window.fbq('track', 'PageView');
  }
  function medir(evento, datos) {
    try { if (typeof window.fbq === 'function') window.fbq('track', evento, datos || {}); } catch (error) { /* sin medición */ }
  }

  function initWhatsApp() {
    // Cada clic en un botón de WhatsApp cuenta como «Contacto» en Meta.
    document.addEventListener('click', (event) => {
      if (event.target.closest('a[href^="https://wa.me/"]')) medir('Contact', { content_name: 'WhatsApp' });
    });
    $$('[data-wa]').forEach((a) => setWhatsApp(a, a.dataset.wa));
    $$('[data-wa-display]').forEach((el) => { el.textContent = CONFIG.whatsapp; });
    // Mientras el número no esté configurado, evitamos abrir un chat roto.
    document.addEventListener('click', (event) => {
      const link = event.target.closest('[data-wa-link]');
      if (!link || WA_READY) return;
      event.preventDefault();
      showToast('Prototipo: cargá el número de WhatsApp del coordinador en script.js (CONFIG.whatsapp) para activar este botón.');
    });
  }

  /* ------------------------------------------------------------------------
     4. ENCABEZADO, MENÚ MÓVIL Y SECCIÓN ACTIVA
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = $('#site-header');
    const announce = $('#announce');
    const navbar = $('#navbar');
    if (!header || !navbar) return;
    const desktop = window.matchMedia('(min-width: 768px)');
    // En computadora (≥1024) la barra de anuncio se va al hacer scroll y cada
    // sección ocupa justo el alto visible debajo del menú.
    const pantalla = window.matchMedia('(min-width: 1024px)');
    const rootStyle = document.documentElement.style;

    // Mide la barra de anuncio y el menú para el "sticky" y el desplazamiento a anclas.
    const measure = () => {
      const a = announce ? announce.offsetHeight : 0;
      const n = navbar.offsetHeight;
      rootStyle.setProperty('--announce-h', `${a}px`);
      rootStyle.setProperty('--nav-h', `${n}px`);
      rootStyle.setProperty('--scroll-pad', `${pantalla.matches ? n : (desktop.matches ? a + n : n) + 16}px`);
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(announce || navbar);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initMobileMenu() {
    const toggle = $('.navbar__toggle');
    const menu = $('#menu-movil');
    if (!toggle || !menu) return;
    const label = $('[data-toggle-label]', toggle);
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Cerrar menú' : 'Abrir menú';
      menu.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', () => setOpen(!isOpen()));
    menu.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener('click', (event) => {
      if (isOpen() && !event.target.closest('#navbar')) setOpen(false);
    });
    const wide = window.matchMedia('(min-width: 1100px)');
    const onWide = (event) => { if (event.matches) setOpen(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
  }

  function initScrollSpy() {
    const links = $$('[data-nav-link]');
    const targets = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
    let ticking = false;
    const spy = () => {
      ticking = false;
      const line = window.innerHeight * 0.3;
      let active = -1;
      let smallest = Infinity;
      targets.forEach((target, i) => {
        if (!target) return;
        const r = target.getBoundingClientRect();
        // Gana la sección más específica que cruza la línea (p. ej. "Ver prototipo" dentro de "Cómo funciona")
        if (r.top <= line && r.bottom > line && r.height < smallest) { active = i; smallest = r.height; }
      });
      links.forEach((a, i) => {
        a.classList.toggle('is-active', i === active);
        if (i === active) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(spy); }
    }, { passive: true });
    spy();
  }

  /* ------------------------------------------------------------------------
     5. APARICIÓN SUAVE AL HACER SCROLL
     ------------------------------------------------------------------------ */
  function initReveal() {
    const items = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || reduceMotion()) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    $$('[data-reveal-group]').forEach((group) => {
      $$(':scope > [data-reveal]', group).forEach((el, i) => {
        el.style.setProperty('--reveal-delay', `${Math.min(i, 6) * 80}ms`);
      });
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    items.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. PROTOTIPO NAVEGABLE (4 farmacias, carrito compartido, recetas, campañas)
     ------------------------------------------------------------------------ */
  // Datos de ejemplo: productos de venta libre que NO son medicamentos.
  // Catálogo de ejemplo: solo productos de venta libre (ningún medicamento).
  // antes = precio de lista; si existe, la tarjeta muestra el % de descuento.
  const PRODUCTOS = {
    solenna: { nombre: 'Solenna Kids leche protectora FPS 50+', detalle: '250 ml · piel sensible', precio: 55994, antes: 93323, emoji: '☀️', img: 'solenna', cat: 'solar' },
    protector: { nombre: 'Brisa Sur Sport protector FPS 50', detalle: 'Resistente al agua', precio: 20308, antes: 29012, emoji: '☀️', img: 'brisa-sur-sport', cat: 'solar' },
    postsolar: { nombre: 'Gel post solar con aloe', detalle: 'Gel · 250 ml', precio: 9800, antes: 12900, emoji: '🌴', cat: 'solar' },
    repelente: { nombre: 'NoPica Extra repelente', detalle: 'Aerosol · 170 g · 8 h', precio: 9868, antes: 13158, emoji: '🦟', img: 'nopica-extra', cat: 'solar' },
    labial: { nombre: 'Protector labial FPS 30', detalle: 'Barra · 4 g', precio: 4600, emoji: '💋', cat: 'solar' },
    crema: { nombre: 'Velum crema hidratante intensiva', detalle: '236 ml', precio: 28538, antes: 47563, emoji: '💧', img: 'velum', fondo: '#fff', cat: 'piel' },
    serum: { nombre: 'Sérum antioxidante', detalle: 'Dermocosmética · 30 ml', precio: 26400, antes: 32900, emoji: '✨', cat: 'piel' },
    micelar: { nombre: 'Aquaterma bruma facial hidratante', detalle: 'Bruma · uso diario', precio: 24500, antes: 35000, emoji: '🧖', img: 'aquaterma', cat: 'piel' },
    manos: { nombre: 'Crema de manos', detalle: 'Karité · 75 ml', precio: 6800, antes: 7900, emoji: '👐', cat: 'piel' },
    panales: { nombre: 'Pañales talle G', detalle: 'Pack × 36', precio: 21700, antes: 25500, emoji: '👶', cat: 'bebe' },
    toallitas: { nombre: 'Toallitas húmedas', detalle: 'Pack × 80', precio: 3900, antes: 4900, emoji: '🧻', cat: 'bebe' },
    cola: { nombre: 'Crema para la cola', detalle: 'Bebés · 90 g', precio: 7300, emoji: '🧸', cat: 'bebe' },
    mamadera: { nombre: 'Mamadera anticólicos', detalle: '260 ml', precio: 12600, antes: 14800, emoji: '🍼', cat: 'bebe' },
    shampoo: { nombre: 'Shampoo neutro', detalle: 'Uso frecuente · 400 ml', precio: 7900, emoji: '🛁', cat: 'higiene' },
    gel: { nombre: 'Alcohol en gel', detalle: 'Frasco · 250 ml', precio: 4200, antes: 5600, emoji: '🧴', cat: 'higiene' },
    desodorante: { nombre: 'Desodorante sin alcohol', detalle: 'Roll-on · 50 ml', precio: 5900, emoji: '🌸', cat: 'higiene' },
    jabon: { nombre: 'Jabón de glicerina', detalle: 'Pack × 3', precio: 3600, antes: 4500, emoji: '🧼', cat: 'higiene' },
    cepillo: { nombre: 'Cepillo dental suave', detalle: 'Pack × 2', precio: 5300, emoji: '🦷', cat: 'bucal' },
    pasta: { nombre: 'Pasta dental blanqueadora', detalle: '90 g', precio: 4800, antes: 5900, emoji: '😁', cat: 'bucal' },
    hilo: { nombre: 'Hilo dental', detalle: '50 m', precio: 3400, emoji: '🧵', cat: 'bucal' },
    enjuague: { nombre: 'Enjuague bucal', detalle: 'Sin alcohol · 500 ml', precio: 8900, antes: 10900, emoji: '💚', cat: 'bucal' },
    curitas: { nombre: 'Curitas surtidas', detalle: 'Caja × 20', precio: 2900, emoji: '🩹', cat: 'botiquin' },
    termometro: { nombre: 'Termómetro digital', detalle: 'Punta flexible', precio: 9600, antes: 11900, emoji: '🌡️', cat: 'botiquin' },
    tensiometro: { nombre: 'Tensiómetro de brazo', detalle: 'Digital automático', precio: 54900, antes: 64900, emoji: '🩺', cat: 'botiquin' },
    barbijos: { nombre: 'Barbijos descartables', detalle: 'Caja × 10', precio: 3200, emoji: '😷', cat: 'botiquin' },
  };
  const CATEGORIAS = [
    { id: 'todo', nombre: 'Para vos', emoji: '🔥' },
    { id: 'solar', nombre: 'Sol y verano', emoji: '☀️' },
    { id: 'piel', nombre: 'Piel', emoji: '💧' },
    { id: 'bebe', nombre: 'Bebés', emoji: '👶' },
    { id: 'higiene', nombre: 'Higiene', emoji: '🧴' },
    { id: 'bucal', nombre: 'Bucal', emoji: '🦷' },
    { id: 'botiquin', nombre: 'Botiquín', emoji: '🩹' },
  ];
  const ENVIO_GRATIS = 30000; // envío sin cargo desde este total

  // Farmacias ficticias: cada una con su color, su estilo y su vidriera.
  const FARMACIAS = [
    {
      id: 'parque', nombre: 'Farmacia Del Parque', mono: 'DP', barrio: 'Centro', distancia: '450 m', km: 0.45, cierre: 21,
      estado: 'Abierta hasta las 21 h', lema: 'Atención de siempre, ahora también online.',
      color: '#15803D', tint: '#ECFDF3', estilo: 'solid', slug: 'farmacia-del-parque', cercana: true,
      productos: ['protector', 'crema', 'panales', 'gel'],
    },
    {
      id: 'alameda', nombre: 'Farmacia Alameda', mono: 'AL', barrio: 'Pichincha', distancia: '1,2 km', km: 1.2, cierre: 20,
      estado: 'Abierta hasta las 20 h', lema: 'Dermocosmética y cuidado diario.',
      color: '#6D28D9', tint: '#F5F3FF', estilo: 'soft', slug: 'farmacia-alameda',
      productos: ['serum', 'crema', 'shampoo', 'manos'],
    },
    {
      id: 'nogal', nombre: 'Farmacia El Nogal', mono: 'EN', barrio: 'Echesortu', distancia: '2,1 km', km: 2.1, cierre: 23,
      estado: 'Abierta hasta las 23 h', lema: 'La farmacia de la familia, en el barrio de siempre.',
      color: '#BE123C', tint: '#FFF1F2', estilo: 'split', slug: 'farmacia-el-nogal',
      productos: ['panales', 'cepillo', 'gel', 'protector'],
    },
    {
      id: 'aromos', nombre: 'Farmacia Los Aromos', mono: 'LA', barrio: 'Fisherton', distancia: '7,4 km', km: 7.4, cierre: 32,
      estado: 'De turno esta noche', lema: 'De turno para todo el oeste.',
      color: '#1D4ED8', tint: '#EFF6FF', estilo: 'gradient', slug: 'farmacia-los-aromos',
      productos: ['protector', 'shampoo', 'cepillo', 'serum'],
    },
  ];
  const COSTO_ENVIO = 2500;

  function initDemo() {
    const root = $('#prototipo');
    if (!root) return;

    const byId = Object.fromEntries(FARMACIAS.map((f) => [f.id, f]));
    const tablist = $('[role="tablist"]', root);
    const tabs = $$('[role="tab"]', root);
    const tabByKey = Object.fromEntries(tabs.map((t) => [t.dataset.tab, t]));
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const urlEl = $('[data-demo-url]', root);
    const storeEl = $('[data-store]', root);
    const cartEl = $('[data-cart]', root);
    const countEl = $('[data-cart-count]', root);
    const cartBtn = $('[data-cart-open]', root);
    const appToast = $('[data-app-toast]', root);
    const chips = $$('[data-farmacia]', root);

    let actual = FARMACIAS[0];
    let vistaCarrito = 'carrito'; // 'carrito' | 'listo'
    let ultimoPedido = [];
    let numeroPedido = 2041;
    let ultimosPuntos = 0;
    let appToastTimer;
    const carrito = new Map(); // "farmacia:producto" -> cantidad
    const entrega = new Map(); // farmacia -> 'retiro' | 'envio'

    const sembrarCarrito = () => {
      carrito.clear();
      entrega.clear();
      carrito.set('parque:protector', 1);
      carrito.set('alameda:labial', 1);
      entrega.set('parque', 'retiro');
      entrega.set('alameda', 'envio');
    };
    const unidades = () => Array.from(carrito.values()).reduce((a, b) => a + b, 0);
    const grupos = () => FARMACIAS
      .map((f) => ({
        f,
        items: Array.from(carrito.entries())
          .filter(([key]) => key.startsWith(`${f.id}:`))
          .map(([key, qty]) => ({ key, id: key.split(':')[1], qty })),
      }))
      .filter((g) => g.items.length);

    const setUrl = (key) => {
      const rutas = { tienda: actual.slug, carrito: 'carrito', recetas: 'recetas', campanas: 'campanas' };
      if (urlEl) urlEl.textContent = `aliarrosario.com.ar/${rutas[key]}`;
    };

    // Devuelve el foco a un control equivalente después de volver a dibujar
    const focusAfterRender = (selector, fallback) => {
      const el = (selector && $(selector, root)) || (fallback && $(fallback, root));
      if (el) el.focus({ preventScroll: true });
    };

    /* Pestañas ------------------------------------------------------------ */
    function selectTab(tab, moveFocus) {
      if (appToast) appToast.classList.remove('is-visible');
      tabs.forEach((t, i) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      if (moveFocus) tab.focus({ preventScroll: true });
      if (tablist && tablist.scrollWidth > tablist.clientWidth) {
        tablist.scrollTo({ left: tab.offsetLeft - 16, behavior: scrollBehavior() });
      }
      const key = tab.dataset.tab;
      const scroller = $('.app__panels', root);
      if (scroller) scroller.scrollTop = 0;
      setUrl(key);
      if (key === 'carrito') renderCart();
      if (key === 'recetas' && !chatPlayed) playChat();
    }

    tabs.forEach((tab) => tab.addEventListener('click', () => selectTab(tab, false)));
    tablist.addEventListener('keydown', (event) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const keys = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(event.key in keys)) return;
      event.preventDefault();
      const next = (keys[event.key] + tabs.length) % tabs.length;
      selectTab(tabs[next], true);
    });

    /* Tienda: descubrimiento, recompensas y ofertas del día ---------------- */
    // Las mecánicas son honestas: el reloj de ofertas cuenta hasta el cierre real
    // de la farmacia, los puntos y el envío gratis salen del carrito y solo hay
    // productos de venta libre. Stock y «vecinos que lo compraron» son de ejemplo.
    const panelsEl = $('.app__panels', root);
    const rewardsEl = $('[data-rewards]', root);
    const appEl = $('.app', root);
    const LOTE = 8;
    let categoria = 'todo';
    let feedPares = [];
    let feedPos = 0;
    let feedObserver = null;
    let flashTimer = null;
    let regaloAbierto = false;
    let cupon = false;
    let puntos = 1250;
    let agregadosHoy = 0;
    let misionCumplida = false;

    const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    const entre = (seed, min, max) => min + (hash(seed) % (max - min + 1));
    const descuento = (p) => (p.antes ? Math.round((1 - p.precio / p.antes) * 100) : 0);
    const meta = (f, id) => {
      const s = f.id + id;
      return {
        stock: entre(s + 's', 2, 26),
        vendidos: entre(s + 'v', 4, 46),
        rating: (43 + entre(s + 'r', 0, 6)) / 10,
        opiniones: entre(s + 'o', 12, 480),
      };
    };
    const coma = (n) => n.toFixed(1).replace('.', ',');
    // Foto del producto genérico si existe; si no, su emoji.
    const visual = (p, clase) => (p.img
      ? `<img class="${clase} ${clase}--foto" src="./assets/productos/${p.img}.webp" alt="" loading="lazy" decoding="async">`
      : `<span class="${clase}">${p.emoji}</span>`);
    const miles = (n) => n.toLocaleString('es-AR');

    function totales() {
      let subtotal = 0; let ahorro = 0; let desCupon = 0;
      carrito.forEach((qty, key) => {
        const p = PRODUCTOS[key.split(':')[1]];
        if (!p) return;
        subtotal += p.precio * qty;
        if (p.antes) ahorro += (p.antes - p.precio) * qty;
        if (cupon && p.cat === 'solar') desCupon += Math.round(p.precio * qty * 0.1);
      });
      const neto = subtotal - desCupon;
      return { subtotal, desCupon, ahorro: ahorro + desCupon, neto, puntos: Math.round(neto / 100), gratis: neto >= ENVIO_GRATIS };
    }

    function renderRewards() {
      if (!rewardsEl) return;
      const t = totales();
      const falta = Math.max(0, ENVIO_GRATIS - t.neto);
      const pct = Math.min(1, t.neto / ENVIO_GRATIS);
      rewardsEl.innerHTML = `
        <div class="rewards__row">
          <span class="rewards__chip rewards__chip--coin"><span aria-hidden="true">🪙</span><b>${miles(puntos)}</b> puntos${t.puntos ? ` <em>+${miles(t.puntos)}</em>` : ''}</span>
          <span class="rewards__chip rewards__chip--streak"><span aria-hidden="true">🔥</span>Racha de 3 semanas</span>
          ${cupon ? '<span class="rewards__chip rewards__chip--coupon"><span aria-hidden="true">🎟️</span>Cupón activo</span>' : ''}
        </div>
        <div class="rewards__ship" role="status">
          <span class="rewards__ship-text">${t.gratis ? '🎉 <b>¡Tenés envío gratis!</b> en todo el pedido' : `🛵 Te faltan <b>${money.format(falta)}</b> para envío gratis`}</span>
          <span class="rewards__bar" aria-hidden="true"><i style="transform:scaleX(${pct.toFixed(3)})"></i></span>
        </div>`;
    }

    function segundosHastaCierre(f) {
      let h = 0; let m = 0; let s = 0;
      try {
        const partes = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
        const v = (t) => Number(partes.find((x) => x.type === t).value);
        h = v('hour'); m = v('minute'); s = v('second');
      } catch (error) { const d = new Date(); h = d.getHours(); m = d.getMinutes(); s = d.getSeconds(); }
      let resto = f.cierre * 3600 - (h * 3600 + m * 60 + s);
      if (resto > 86400) resto -= 86400;
      return resto;
    }
    const reloj = (seg) => [Math.floor(seg / 3600), Math.floor((seg % 3600) / 60), seg % 60].map((n) => String(n).padStart(2, '0')).join(':');

    function tickFlash() {
      const el = $('[data-flash-clock]', storeEl);
      if (!el) return;
      const seg = segundosHastaCierre(actual);
      el.textContent = seg > 0 ? reloj(seg) : 'cerrada';
    }

    function tarjeta(f, id, i) {
      const p = PRODUCTOS[id];
      const m = meta(f, id);
      const off = descuento(p);
      const cerca = f.km <= 3;
      return `
        <article class="deal" style="--c:${f.color};--t:${p.fondo || f.tint};--i:${i % LOTE}" aria-label="${p.nombre}, ${money.format(p.precio)}, de ${f.nombre}">
          <div class="deal__img" aria-hidden="true">
            ${visual(p, 'deal__emoji')}
            ${off ? `<span class="deal__off">-${off}%</span>` : ''}
            ${m.stock <= 5 ? `<span class="deal__low">⏳ Quedan ${m.stock}</span>` : ''}
          </div>
          <p class="deal__name">${p.nombre}</p>
          <p class="deal__rate"><span aria-hidden="true">⭐</span> ${coma(m.rating)} <span>(${m.opiniones})</span> · <span aria-hidden="true">🔥</span> ${m.vendidos} hoy</p>
          <p class="deal__price">${money.format(p.precio)}${p.antes ? ` <s>${money.format(p.antes)}</s>` : ''}</p>
          <p class="deal__ship">${cerca ? '🛵 Llega hoy' : '🏪 Retiralo hoy'}</p>
          <p class="deal__from"><i aria-hidden="true"></i>${f.nombre.replace('Farmacia ', '')} · ${f.distancia}</p>
          <button type="button" class="deal__add" data-add="${id}" data-f="${f.id}" aria-label="Agregar ${p.nombre} de ${f.nombre}">Agregar <span aria-hidden="true">+</span></button>
        </article>`;
    }

    function armarFeed() {
      const ids = Object.keys(PRODUCTOS).filter((id) => categoria === 'todo' || PRODUCTOS[id].cat === categoria);
      const orden = (f) => ids.map((id) => [f, id]).sort((a, b) => hash(f.id + a[1]) - hash(f.id + b[1]));
      const otras = FARMACIAS.filter((f) => f !== actual).sort((a, b) => a.km - b.km);
      const resto = otras.flatMap(orden).sort((a, b) => hash(a[0].id + a[1] + 'x') - hash(b[0].id + b[1] + 'x'));
      const propios = orden(actual).sort((x, y) => Number(Boolean(PRODUCTOS[y[1]].img)) - Number(Boolean(PRODUCTOS[x[1]].img)));
      feedPares = propios.concat(resto);
      feedPos = 0;
    }

    function cargarLote(inmediato) {
      const feed = $('[data-feed]', storeEl);
      const sentinel = $('[data-feed-end]', storeEl);
      if (!feed || !sentinel || feed.dataset.cargando === '1') return;
      if (feedPos >= feedPares.length) return;
      feed.dataset.cargando = '1';
      feed.setAttribute('aria-busy', 'true');
      const skeletons = inmediato ? '' : Array.from({ length: 4 }, () => '<div class="deal deal--skeleton" aria-hidden="true"><span></span><span></span><span></span></div>').join('');
      if (skeletons) feed.insertAdjacentHTML('beforeend', skeletons);
      const poner = () => {
        $$('.deal--skeleton', feed).forEach((s) => s.remove());
        const lote = feedPares.slice(feedPos, feedPos + LOTE);
        feed.insertAdjacentHTML('beforeend', lote.map(([f, id], i) => tarjeta(f, id, feedPos + i)).join(''));
        feedPos += lote.length;
        feed.dataset.cargando = '';
        feed.setAttribute('aria-busy', 'false');
        if (feedPos >= feedPares.length) {
          sentinel.innerHTML = '<p class="feed-end"><span aria-hidden="true">🎉</span> <b>¡Viste todo lo de tu barrio por hoy!</b><br>Mañana a las 8 h hay ofertas nuevas.</p>';
          if (feedObserver) feedObserver.disconnect();
        }
      };
      if (inmediato || reduceMotion()) poner(); else setTimeout(poner, 650);
    }

    function iniciarFeed() {
      if (feedObserver) feedObserver.disconnect();
      armarFeed();
      const feed = $('[data-feed]', storeEl);
      const sentinel = $('[data-feed-end]', storeEl);
      if (!feed || !sentinel) return;
      feed.innerHTML = '';
      sentinel.innerHTML = '<span class="feed-more">Deslizá para descubrir más <span aria-hidden="true">👇</span></span>';
      cargarLote(true);
      if (!('IntersectionObserver' in window)) {
        while (feedPos < feedPares.length) cargarLote(true);
        return;
      }
      const scrollable = panelsEl && getComputedStyle(panelsEl).overflowY !== 'visible';
      feedObserver = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) cargarLote(false);
      }, { root: scrollable ? panelsEl : null, rootMargin: '0px 0px 160px 0px' });
      feedObserver.observe(sentinel);
    }

    function renderStore() {
      const f = actual;
      storeEl.style.setProperty('--c', f.color);
      storeEl.style.setProperty('--t', f.tint);
      storeEl.dataset.estilo = f.estilo;
      const flash = Object.keys(PRODUCTOS).filter((id) => PRODUCTOS[id].img)
        .sort((x, y) => descuento(PRODUCTOS[y]) - descuento(PRODUCTOS[x]));
      storeEl.innerHTML = `
        <button type="button" class="promo" data-promo="solar" aria-label="Protectores y repelentes hasta 40% off. Ver ofertas de Sol y verano">
          <picture>
            <source media="(min-width: 1024px)" srcset="./assets/banner-protectores-ancho.webp" width="1600" height="330">
            <img src="./assets/banner-protectores.webp" width="640" height="200" alt="" decoding="async">
          </picture>
        </button>

        <div class="store__info">
          <span class="store__status"><span class="status-dot" aria-hidden="true"></span><b>${f.nombre}</b> · ${f.estado}</span>
          <span class="store__tagline">“${f.lema}”</span>
        </div>


        <div class="perks">
          <button type="button" class="perk perk--gift${regaloAbierto ? ' is-open' : ''}" data-gift ${regaloAbierto ? 'aria-disabled="true"' : ''}>
            <span class="perk__emoji" aria-hidden="true">${regaloAbierto ? '🎟️' : '🎁'}</span>
            <span class="perk__text">${regaloAbierto
              ? '<b>10% OFF en Sol y verano ☀️</b><small>Cupón activo: se aplica en el carrito</small>'
              : '<b>Tu regalo del día</b><small>Tocá para abrirlo</small>'}</span>
          </button>
          <div class="perk perk--mission${misionCumplida ? ' is-done' : ''}">
            <span class="perk__emoji" aria-hidden="true">${misionCumplida ? '🏆' : '🎯'}</span>
            <span class="perk__text"><b>${misionCumplida ? '¡Misión cumplida!' : 'Misión: sumá 3 productos'}</b>
              <small>${misionCumplida ? 'Ganaste 🪙 300 puntos' : `🪙 +300 puntos · ${Math.min(agregadosHoy, 3)}/3`}</small></span>
            <span class="perk__dots" aria-hidden="true">${[0, 1, 2].map((i) => `<i class="${i < agregadosHoy ? 'on' : ''}"></i>`).join('')}</span>
          </div>
        </div>

        <section class="flash" aria-label="Ofertas relámpago">
          <div class="flash__head">
            <p class="flash__title"><span aria-hidden="true">⚡</span> Ofertas relámpago</p>
            <p class="flash__clock">Terminan al cierre en <b data-flash-clock>--:--:--</b></p>
          </div>
          <div class="flash__row">
            ${flash.map((id) => {
              const p = PRODUCTOS[id];
              const vendido = entre(f.id + id + 'f', 52, 94);
              return `
                <article class="flash-card" aria-label="${p.nombre}, ${money.format(p.precio)}">
                  <span class="flash-card__emoji" aria-hidden="true"${p.fondo ? ` style="background:${p.fondo}"` : ''}>${visual(p, 'flash-card__visual')}</span>
                  <span class="flash-card__off">-${descuento(p)}%</span>
                  <p class="flash-card__price">${money.format(p.precio)}</p>
                  <p class="flash-card__name">${p.nombre}</p>
                  <span class="flash-card__bar" aria-hidden="true"><i style="transform:scaleX(${(vendido / 100).toFixed(2)})"></i></span>
                  <p class="flash-card__sold">🔥 ${vendido}% vendido</p>
                  <button type="button" class="deal__add" data-add="${id}" data-f="${f.id}" aria-label="Agregar ${p.nombre}">Agregar <span aria-hidden="true">+</span></button>
                </article>`;
            }).join('')}
          </div>
        </section>

        <div class="cats" role="group" aria-label="Categorías">
          ${CATEGORIAS.map((c) => `<button type="button" class="cat" data-cat="${c.id}" aria-pressed="${c.id === categoria}"><span aria-hidden="true">${c.emoji}</span>${c.nombre}</button>`).join('')}
        </div>

        <p class="feed__title"><span aria-hidden="true">✨</span> Descubrí más en tu barrio</p>
        <div class="feed" data-feed role="feed" aria-label="Productos de las farmacias de la red" aria-busy="false"></div>
        <div class="feed__end" data-feed-end></div>`;
      renderIcons(storeEl);
      renderRewards();
      clearInterval(flashTimer);
      tickFlash();
      flashTimer = setInterval(tickFlash, 1000);
      iniciarFeed();
    }

    chips.forEach((chip) => chip.addEventListener('click', () => {
      actual = byId[chip.dataset.farmacia];
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      renderStore();
      setUrl('tienda');
      if (panelsEl) panelsEl.scrollTo({ top: 0, behavior: scrollBehavior() });
    }));

    function showAppToast(texto, conCarrito = true) {
      if (!appToast) return;
      const text = document.createElement('span');
      text.textContent = texto || 'Agregado al carrito';
      const nodos = [text];
      if (conCarrito) {
        const go = document.createElement('button');
        go.type = 'button';
        go.textContent = 'Ver carrito';
        go.addEventListener('click', () => {
          appToast.classList.remove('is-visible');
          selectTab(tabByKey.carrito, true);
        });
        nodos.push(go);
      }
      appToast.replaceChildren(...nodos);
      appToast.classList.add('is-visible');
      clearTimeout(appToastTimer);
      appToastTimer = setTimeout(() => appToast.classList.remove('is-visible'), 2800);
    }

    // Lluvia corta de emojis para las micro-recompensas (solo transform/opacity).
    function festejar(emojis) {
      if (!appEl || reduceMotion()) return;
      const capa = document.createElement('div');
      capa.className = 'app__burst';
      capa.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 14; i += 1) {
        const e = document.createElement('span');
        e.textContent = emojis[i % emojis.length];
        e.style.setProperty('--x', `${(i % 7) * 34 - 102 + entre(String(i) + Date.now(), -12, 12)}px`);
        e.style.setProperty('--d', `${i * 35}ms`);
        e.style.setProperty('--r', `${entre(String(i * 7) + Date.now(), -40, 40)}deg`);
        capa.appendChild(e);
      }
      appEl.appendChild(capa);
      setTimeout(() => capa.remove(), 1400);
    }

    function updateCount(bump) {
      const n = unidades();
      countEl.textContent = String(n);
      countEl.hidden = n === 0;
      cartBtn.setAttribute('aria-label', `Ver carrito: ${plural(n, 'producto', 'productos')}`);
      if (bump && !reduceMotion()) {
        countEl.classList.remove('is-bump');
        void countEl.offsetWidth; // reinicia la animación
        countEl.classList.add('is-bump');
      }
      renderRewards();
    }

    storeEl.addEventListener('click', (event) => {
      const cat = event.target.closest('[data-cat]');
      if (cat) {
        categoria = cat.dataset.cat;
        $$('[data-cat]', storeEl).forEach((c) => c.setAttribute('aria-pressed', String(c === cat)));
        iniciarFeed();
        return;
      }
      const promo = event.target.closest('[data-promo]');
      if (promo) {
        categoria = promo.dataset.promo;
        $$('[data-cat]', storeEl).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === categoria)));
        iniciarFeed();
        // Lleva a las ofertas de la categoría, debajo de la barra de recompensas.
        const destino = $('.feed__title', storeEl);
        if (destino && panelsEl) {
          const tope = rewardsEl ? rewardsEl.getBoundingClientRect().height : 0;
          const y = panelsEl.scrollTop + destino.getBoundingClientRect().top - panelsEl.getBoundingClientRect().top - tope - 8;
          panelsEl.scrollTo({ top: Math.max(0, y), behavior: scrollBehavior() });
        }
        showAppToast('☀️ Ofertas de Sol y verano', false);
        return;
      }
      const gift = event.target.closest('[data-gift]');
      if (gift) {
        if (regaloAbierto) return;
        gift.classList.add('is-shaking');
        setTimeout(() => {
          regaloAbierto = true;
          cupon = true;
          gift.classList.remove('is-shaking');
          gift.classList.add('is-open');
          gift.setAttribute('aria-disabled', 'true');
          $('.perk__emoji', gift).textContent = '🎟️';
          $('.perk__text', gift).innerHTML = '<b>10% OFF en Sol y verano ☀️</b><small>Cupón activo: se aplica en el carrito</small>';
          festejar(['🎉', '☀️', '✨', '🎟️']);
          showAppToast('🎁 ¡Ganaste 10% OFF en Sol y verano!', false);
          renderRewards();
        }, reduceMotion() ? 0 : 550);
        return;
      }
      const btn = event.target.closest('[data-add]');
      if (!btn) return;
      const f = byId[btn.dataset.f] || actual;
      const p = PRODUCTOS[btn.dataset.add];
      const key = `${f.id}:${btn.dataset.add}`;
      if (vistaCarrito === 'listo') { vistaCarrito = 'carrito'; }
      const antesGratis = totales().gratis;
      carrito.set(key, (carrito.get(key) || 0) + 1);
      if (!entrega.has(f.id)) entrega.set(f.id, f.km <= 3 ? 'envio' : 'retiro');
      updateCount(true);

      // Micro-recompensa: los puntos que suma el producto salen flotando.
      const card = btn.closest('.deal, .flash-card');
      if (card && !reduceMotion()) {
        const pop = document.createElement('span');
        pop.className = 'reward-pop';
        pop.setAttribute('aria-hidden', 'true');
        pop.textContent = `+${Math.round(p.precio / 100)} 🪙`;
        card.appendChild(pop);
        setTimeout(() => pop.remove(), 1000);
      }
      btn.classList.add('is-added');
      btn.innerHTML = 'Agregado <span aria-hidden="true">✓</span>';
      clearTimeout(btn._resetTimer);
      btn._resetTimer = setTimeout(() => {
        btn.classList.remove('is-added');
        btn.innerHTML = 'Agregar <span aria-hidden="true">+</span>';
      }, 1300);

      agregadosHoy += 1;
      if (!misionCumplida && agregadosHoy >= 3) {
        misionCumplida = true;
        puntos += 300;
        festejar(['🏆', '🪙', '🎉', '✨']);
        showAppToast('🏆 ¡Misión cumplida! Ganaste 300 puntos');
      } else if (!antesGratis && totales().gratis) {
        festejar(['🛵', '🎉', '💚']);
        showAppToast('🛵 ¡Desbloqueaste el envío gratis!');
      } else {
        showAppToast(`Agregado · sumás ${Math.round(p.precio / 100)} 🪙`);
      }
      const mision = $('.perk--mission', storeEl);
      if (mision) {
        mision.classList.toggle('is-done', misionCumplida);
        $('.perk__emoji', mision).textContent = misionCumplida ? '🏆' : '🎯';
        $('.perk__text', mision).innerHTML = `<b>${misionCumplida ? '¡Misión cumplida!' : 'Misión: sumá 3 productos'}</b><small>${misionCumplida ? 'Ganaste 🪙 300 puntos' : `🪙 +300 puntos · ${Math.min(agregadosHoy, 3)}/3`}</small>`;
        $$('.perk__dots i', mision).forEach((d, i) => d.classList.toggle('on', i < agregadosHoy));
      }
      renderRewards();
    });

    cartBtn.addEventListener('click', () => selectTab(tabByKey.carrito, false));

    /* Carrito unificado --------------------------------------------------- */
    function renderCart() {
      if (vistaCarrito === 'listo') { renderPedidoListo(); return; }
      const lista = grupos();
      if (!lista.length) {
        cartEl.innerHTML = `
          <div class="cart-empty">
            <span class="cart-empty__icon" aria-hidden="true">🛒</span>
            <p class="cart__title">Tu carrito está vacío</p>
            <p>Agregá productos desde cualquier farmacia de la red y sumá puntos 🪙</p>
            <button type="button" class="app-btn app-btn--ghost" data-go-store><i data-lucide="store"></i>Ver farmacias</button>
          </div>`;
        renderIcons(cartEl);
        return;
      }
      const t = totales();
      let envios = 0;
      const gruposHtml = lista.map(({ f, items }) => {
        const modo = entrega.get(f.id) || 'retiro';
        if (modo === 'envio' && !t.gratis) envios += COSTO_ENVIO;
        const itemsHtml = items.map(({ key, id, qty }) => {
          const p = PRODUCTOS[id];
          return `
            <li class="cart-item">
              <span class="cart-item__icon cart-item__icon--emoji" aria-hidden="true">${visual(p, 'cart-item__visual')}</span>
              <span class="cart-item__name">${p.nombre}${cupon && p.cat === 'solar' ? ' <small class="cart-item__tag">🎟️ -10%</small>' : ''}</span>
              <span class="cart-item__price">${money.format(p.precio * qty)}</span>
              <span class="qty">
                <button type="button" data-qty="${key}" data-delta="-1" aria-label="Quitar uno: ${p.nombre}"><i data-lucide="minus"></i></button>
                <output aria-label="Cantidad de ${p.nombre}">${qty}</output>
                <button type="button" data-qty="${key}" data-delta="1" aria-label="Sumar uno: ${p.nombre}"><i data-lucide="plus"></i></button>
              </span>
            </li>`;
        }).join('');
        return `
          <div class="cart-group" role="group" style="--c:${f.color};--t:${f.tint}" aria-label="Pedido para ${f.nombre}">
            <div class="cart-group__head">
              <span class="cart-group__mono" aria-hidden="true">${f.mono}</span>
              <div>
                <p class="cart-group__name">${f.nombre}</p>
                <p class="cart-group__meta">${f.barrio} · lo prepara tu farmacia de barrio</p>
              </div>
            </div>
            <ul class="cart-items" role="list">${itemsHtml}</ul>
            <fieldset class="delivery">
              <legend class="visually-hidden">Entrega del pedido de ${f.nombre}</legend>
              <label>
                <input type="radio" name="entrega-${f.id}" value="retiro" data-entrega="${f.id}" ${modo === 'retiro' ? 'checked' : ''}>
                <span>🏪 Retiro en mostrador</span>
              </label>
              <label>
                <input type="radio" name="entrega-${f.id}" value="envio" data-entrega="${f.id}" ${modo === 'envio' ? 'checked' : ''}>
                <span>🛵 Envío en el día${t.gratis ? ' · gratis' : ''}</span>
              </label>
            </fieldset>
          </div>`;
      }).join('');

      const n = unidades();
      cartEl.innerHTML = `
        <div class="cart__head">
          <p class="cart__title">Tu carrito</p>
          <p class="cart__sub">${plural(n, 'producto', 'productos')} de ${plural(lista.length, 'farmacia', 'farmacias')} · un solo pedido</p>
        </div>
        <div class="cart__layout">
          <div class="cart__groups">${gruposHtml}</div>
          <div class="cart__summary">
            <div><span>Subtotal</span><span>${money.format(t.subtotal)}</span></div>
            ${t.desCupon ? `<div class="cart__discount"><span>🎟️ Cupón del día</span><span>-${money.format(t.desCupon)}</span></div>` : ''}
            <div><span>Envíos</span><span>${envios ? money.format(envios) : 'Sin cargo 🎉'}</span></div>
            <div class="cart__total"><span>Total</span><span>${money.format(t.neto + envios)}</span></div>
            ${t.ahorro ? `<p class="cart__save">🎉 Ahorrás ${money.format(t.ahorro)} en este pedido</p>` : ''}
            <p class="cart__points">🪙 Sumás <b>${miles(t.puntos)} puntos</b> al confirmar</p>
            <button type="button" class="app-btn" data-confirm><i data-lucide="check"></i>Confirmar pedido</button>
            <p class="cart__hint">${t.gratis ? '🛵 Tu pedido tiene envío gratis.' : `🛵 Sumá ${money.format(ENVIO_GRATIS - t.neto)} más y el envío es gratis.`} Cada farmacia recibe su parte, lista para preparar.</p>
          </div>
        </div>`;
      renderIcons(cartEl);
    }

    function renderPedidoListo() {
      cartEl.innerHTML = `
        <div class="cart-done">
          <span class="cart-done__icon cart-done__icon--emoji" aria-hidden="true">🎉</span>
          <p class="cart-done__title" tabindex="-1">¡Pedido enviado!</p>
          <p>Ganaste <b>🪙 ${miles(ultimosPuntos)} puntos</b>. Ya tenés ${miles(puntos)} para tu próxima compra.</p>
          <ul class="cart-done__list" role="list">
            ${ultimoPedido.map(({ f, nro, modo }) => `
              <li style="--c:${f.color}">
                <span class="cart-group__mono" aria-hidden="true">${f.mono}</span>
                <span><b>${f.nombre}</b>Pedido #${nro} · ${modo === 'envio' ? '🛵 Envío en el día' : '🏪 Retiro en mostrador'}</span>
              </li>`).join('')}
          </ul>
          <button type="button" class="app-btn app-btn--ghost" data-reset><i data-lucide="rotate-ccw"></i>Volver a empezar</button>
        </div>`;
      renderIcons(cartEl);
    }

    cartEl.addEventListener('click', (event) => {
      const qtyBtn = event.target.closest('[data-qty]');
      if (qtyBtn) {
        const key = qtyBtn.dataset.qty;
        const delta = Number(qtyBtn.dataset.delta);
        const next = (carrito.get(key) || 0) + delta;
        if (next <= 0) carrito.delete(key);
        else carrito.set(key, next);
        updateCount(false);
        renderCart();
        focusAfterRender(`[data-qty="${key}"][data-delta="${delta}"]`, '[data-confirm], [data-go-store]');
        return;
      }
      if (event.target.closest('[data-confirm]')) {
        ultimoPedido = grupos().map(({ f }) => ({ f, nro: numeroPedido++, modo: entrega.get(f.id) || 'retiro' }));
        ultimosPuntos = totales().puntos;
        puntos += ultimosPuntos;
        festejar(['🎉', '🪙', '💚', '✨']);
        carrito.clear();
        vistaCarrito = 'listo';
        updateCount(false);
        renderCart();
        focusAfterRender('.cart-done__title');
        return;
      }
      if (event.target.closest('[data-go-store]')) {
        selectTab(tabByKey.tienda, true);
        return;
      }
      if (event.target.closest('[data-reset]')) {
        sembrarCarrito();
        vistaCarrito = 'carrito';
        updateCount(false);
        renderCart();
        selectTab(tabByKey.tienda, true);
      }
    });

    cartEl.addEventListener('change', (event) => {
      const radio = event.target.closest('[data-entrega]');
      if (!radio) return;
      entrega.set(radio.dataset.entrega, radio.value);
      renderCart();
      focusAfterRender(`[data-entrega="${radio.dataset.entrega}"][value="${radio.value}"]`);
    });

    /* Recetas: conversación animada -------------------------------------- */
    const chatBody = $('[data-chat]', root);
    const steps = chatBody ? $$('[data-step]', chatBody) : [];
    const typing = chatBody ? $('[data-typing]', chatBody) : null;
    let chatPlayed = false;
    let chatTimers = [];
    steps.forEach((s) => s.classList.add('is-pending'));

    function playChat() {
      chatPlayed = true;
      chatTimers.forEach(clearTimeout);
      chatTimers = [];
      steps.forEach((s) => s.classList.add('is-pending'));
      if (typing) typing.hidden = true;
      if (reduceMotion()) {
        steps.forEach((s) => s.classList.remove('is-pending'));
        return;
      }
      const show = (i) => steps[i] && steps[i].classList.remove('is-pending');
      const typingOn = () => { if (typing) typing.hidden = false; };
      const typingOff = () => { if (typing) typing.hidden = true; };
      const plan = [
        [250, () => show(0)],
        [900, typingOn],
        [2100, () => { typingOff(); show(1); }],
        [2700, typingOn],
        [3800, () => { typingOff(); show(2); }],
        [5000, () => show(3)],
        [5800, () => show(4)],
      ];
      plan.forEach(([ms, fn]) => chatTimers.push(setTimeout(fn, ms)));
    }
    const rxBtn = $('[data-rx-send]', root);
    if (rxBtn) rxBtn.addEventListener('click', playChat);

    /* Estado inicial ------------------------------------------------------ */
    sembrarCarrito();
    renderStore();
    updateCount(false);
    renderCart();
  }

  /* ------------------------------------------------------------------------
     7. BARRIOS: mapa sincronizado + preselección en el formulario
     ------------------------------------------------------------------------ */
  function elegirBarrio(nombre) {
    const form = $('#postulacion-form');
    const select = $('#f-barrio');
    if (form && select && !form.hidden) {
      select.value = nombre;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      const field = select.closest('.field');
      field.classList.remove('is-highlight');
      void field.offsetWidth;
      field.classList.add('is-highlight');
    }
    const destino = $('#form-postular') || $('#postular');
    if (destino) destino.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    showToast(nombre === 'Otro barrio de Rosario'
      ? 'Te sumamos a la lista prioritaria: completá tus datos.'
      : `Elegiste ${nombre}. Completá tus datos para postularte.`);
  }

  function initBarrios() {
    const map = $('.map');
    const tiles = $$('[data-barrio]');
    const highlight = (name, on) => {
      if (!map) return;
      const pin = $$('.map__pin', map).find((p) => p.dataset.pin === name);
      map.classList.toggle('has-active', on && Boolean(pin));
      if (pin) pin.classList.toggle('is-active', on);
    };
    tiles.forEach((tile) => {
      const name = tile.dataset.barrio;
      tile.addEventListener('mouseenter', () => highlight(name, true));
      tile.addEventListener('mouseleave', () => highlight(name, false));
      tile.addEventListener('focus', () => highlight(name, true));
      tile.addEventListener('blur', () => highlight(name, false));
      tile.addEventListener('click', () => elegirBarrio(name));
    });
    if (!map) return;
    $$('.map__pin', map).forEach((pin) => {
      const name = pin.dataset.pin;
      const tile = tiles.find((t) => t.dataset.barrio === name);
      pin.addEventListener('mouseenter', () => { highlight(name, true); if (tile) tile.classList.add('is-linked'); });
      pin.addEventListener('mouseleave', () => { highlight(name, false); if (tile) tile.classList.remove('is-linked'); });
      pin.addEventListener('click', () => elegirBarrio(name));
    });
  }

  /* ------------------------------------------------------------------------
     8. FORMULARIO: validación visual + pantalla de confirmación
     ------------------------------------------------------------------------ */
  function initForm() {
    const form = $('#postulacion-form');
    if (!form) return;
    const success = $('#form-success');
    const alertEl = $('#form-alert');
    const submitBtn = $('.form__submit', form);
    const submitLabel = $('.btn__label', submitBtn);
    const summaryList = $('#summary-list');
    const btnAgendar = $('#btn-agendar');
    const btnWaAhora = $('#btn-wa-ahora');
    const btnVolver = $('#btn-volver');
    const textoBoton = submitLabel.textContent;

    const reglas = {
      nombre: (v) => {
        const t = v.trim();
        if (!t) return 'Contanos tu nombre y apellido.';
        if (t.replace(/[^\p{L}]/gu, '').length < 3) return 'Revisá el nombre: parece incompleto.';
        if (!/\s/.test(t)) return 'Sumá también tu apellido.';
        return '';
      },
      farmacia: (v) => (v.trim().length >= 2 ? '' : 'Ingresá el nombre de la farmacia.'),
      barrio: (v) => (v ? '' : 'Elegí el barrio de tu farmacia.'),
      whatsapp: (v) => {
        const digitos = v.replace(/\D/g, '');
        if (!digitos) return 'Ingresá un WhatsApp para poder contactarte.';
        if (digitos.length < 10 || digitos.length > 15) return 'Revisá el número: incluí el código de área (ej. 341 5XXXXXX).';
        return '';
      },
    };

    const campo = (name) => form.elements[name];
    const caja = (name) => $(`[data-field="${name}"]`, form);

    function pintar(name, mensaje) {
      const box = caja(name);
      const invalido = Boolean(mensaje);
      box.classList.toggle('is-invalid', invalido);
      box.classList.toggle('is-valid', !invalido);
      campo(name).setAttribute('aria-invalid', String(invalido));
      $('.field__error', box).textContent = mensaje;
    }
    const validar = (name) => {
      const mensaje = reglas[name](campo(name).value);
      pintar(name, mensaje);
      return !mensaje;
    };
    const revisarAlerta = () => {
      if (alertEl.classList.contains('is-visible') && !$('.field.is-invalid', form)) mostrarAlerta('');
    };

    Object.keys(reglas).forEach((name) => {
      const input = campo(name);
      const box = caja(name);
      input.addEventListener('blur', () => {
        if (input.value.trim() || box.dataset.touched) { box.dataset.touched = '1'; validar(name); }
      });
      input.addEventListener('input', () => {
        const mensaje = reglas[name](input.value);
        if (!mensaje) pintar(name, '');                                  // válido: check verde al instante
        else if (box.classList.contains('is-invalid')) pintar(name, mensaje); // sigue mal: actualiza el mensaje
        else box.classList.remove('is-valid');                           // escribiendo: estado neutro
        revisarAlerta();
      });
      input.addEventListener('change', () => { box.dataset.touched = '1'; validar(name); revisarAlerta(); });
    });

    function setLoading(on) {
      submitBtn.classList.toggle('is-loading', on);
      submitBtn.disabled = on;
      submitBtn.setAttribute('aria-busy', String(on));
      submitLabel.textContent = on ? 'Enviando…' : textoBoton;
    }

    function mostrarAlerta(texto) {
      alertEl.textContent = texto;
      alertEl.classList.toggle('is-visible', Boolean(texto));
    }

    function mostrarExito() {
      const envio = form.querySelector('input[name="envios"]:checked');
      const datos = {
        nombre: campo('nombre').value.trim(),
        farmacia: campo('farmacia').value.trim(),
        barrio: campo('barrio').value,
        whatsapp: campo('whatsapp').value.trim(),
        envios: envio ? envio.value : 'Sin especificar',
        sistema: campo('sistema').value.trim() || 'Sin especificar',
      };
      const filas = [
        ['Nombre', datos.nombre],
        ['Farmacia', datos.farmacia],
        ['Barrio', datos.barrio],
        ['WhatsApp', datos.whatsapp],
        ['Envíos a domicilio', datos.envios],
        ['Sistema de gestión', datos.sistema],
      ];
      summaryList.replaceChildren(...filas.map(([etiqueta, valor]) => {
        const fila = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = etiqueta;
        dd.textContent = valor;
        fila.append(dt, dd);
        return fila;
      }));

      const presentacion = `Hola, soy ${datos.nombre} de ${datos.farmacia} (${datos.barrio}).`;
      if (CONFIG.agendaUrl) {
        btnAgendar.href = CONFIG.agendaUrl;
        btnAgendar.target = '_blank';
        btnAgendar.rel = 'noopener';
        btnAgendar.removeAttribute('data-wa-link');
      } else {
        setWhatsApp(btnAgendar, `${presentacion} Me postulé como Farmacia Fundadora de ALIAR ROSARIO y quiero agendar una visita o videollamada de 15 minutos.`);
      }
      setWhatsApp(btnWaAhora, `${presentacion} Acabo de postular mi farmacia en ALIAR ROSARIO.`);

      form.hidden = true;
      success.hidden = false;
      renderIcons(success);
      $('#form-card').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
      $('#success-title').focus({ preventScroll: true });
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const invalidos = Object.keys(reglas).filter((name) => {
        caja(name).dataset.touched = '1';
        return !validar(name);
      });
      if (invalidos.length) {
        mostrarAlerta(invalidos.length === 1
          ? 'Revisá el campo marcado para continuar.'
          : `Revisá los ${invalidos.length} campos marcados para continuar.`);
        campo(invalidos[0]).focus();
        return;
      }
      mostrarAlerta('');
      if (form.elements._honey && form.elements._honey.value) return; // bot detectado

      setLoading(true);
      try {
        if (CONFIG.formEndpoint) {
          const cuerpo = new FormData(form);
          Object.entries(origenVisita()).forEach(([k, v]) => { if (v) cuerpo.append(k, v); });
          const respuesta = await fetch(CONFIG.formEndpoint, {
            method: 'POST',
            body: cuerpo,
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(15000), // nunca queda cargando para siempre
          });
          if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
          const datos = await respuesta.json().catch(() => ({}));
          if (datos.ok === false) throw new Error(datos.error || 'Envío rechazado');
        } else {
          await wait(reduceMotion() ? 200 : 1100); // envío simulado
        }
        medir('Lead', { content_name: 'Postulación Farmacia Fundadora' });
        mostrarExito();
      } catch (error) {
        mostrarAlerta(`No pudimos enviar tu postulación. Probá de nuevo en unos segundos o escribinos a ${CONFIG.email}.`);
      } finally {
        setLoading(false);
      }
    });

    btnVolver.addEventListener('click', () => {
      success.hidden = true;
      form.hidden = false;
      campo('nombre').focus();
    });
  }

  /* ------------------------------------------------------------------------
     9. CTA FIJA EN CELULARES + CONTADOR DE DÍAS
     ------------------------------------------------------------------------ */
  function initStickyCta() {
    const bar = $('#sticky-cta');
    const hero = $('#hero-actions');
    const destino = $('#postular');
    if (!bar || !hero || !('IntersectionObserver' in window)) return;
    let pasoElHero = false;
    let formularioVisible = false;
    const update = () => {
      const visible = pasoElHero && !formularioVisible;
      bar.classList.toggle('is-visible', visible);
      document.body.classList.toggle('has-sticky', visible);
      document.body.classList.toggle('past-hero', pasoElHero); // muestra el botón flotante de WhatsApp
    };
    new IntersectionObserver(([entry]) => {
      pasoElHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      update();
    }).observe(hero);
    if (destino) {
      new IntersectionObserver(([entry]) => {
        formularioVisible = entry.isIntersecting;
        update();
      }, { rootMargin: '0px 0px -25% 0px' }).observe(destino);
    }
  }

  function initCountdown() {
    const el = $('[data-countdown]');
    if (!el) return;
    let partes;
    try {
      partes = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit', day: '2-digit',
      }).formatToParts(new Date());
    } catch (error) {
      return;
    }
    const parte = (tipo) => Number(partes.find((p) => p.type === tipo).value);
    const hoy = Date.UTC(parte('year'), parte('month') - 1, parte('day'));
    const [y, m, d] = CONFIG.cierreInscripcion.split('-').map(Number);
    const dias = Math.round((Date.UTC(y, m - 1, d) - hoy) / 86400000);
    if (dias < 0 || Number.isNaN(dias)) return;
    el.textContent = dias === 0 ? 'Último día' : `${dias === 1 ? 'Queda' : 'Quedan'} ${plural(dias, 'día', 'días')}`;
    el.hidden = false;
  }

  /* ------------------------------------------------------------------------
     10. INICIO
     ------------------------------------------------------------------------ */
  function init() {
    initOrigen();
    initPixel();
    renderIcons();
    initHeader();
    initMobileMenu();
    initScrollSpy();
    initReveal();
    initWhatsApp();
    initDemo();
    initBarrios();
    initForm();
    initStickyCta();
    initCountdown();
    initSignupDesktop();
    initFitScreens();
  }

  /* En computadora, cada sección debe entrar en una pantalla. Si su contenido
     es más alto que el espacio visible, se achica con zoom lo justo para entrar.
     En celular y tablet no hace nada. */
  function initFitScreens() {
    if (!window.matchMedia || !('zoom' in document.documentElement.style)) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const uno = (sel, raiz) => (raiz || document).querySelector(sel);
    const grupos = () => Array.from(document.querySelectorAll('main > section.section')).map((s) => {
      const c = uno(':scope > .container', s);
      if (s.id === 'como-funciona') {
        return [
          { marco: s, partes: [uno('.section-head', c), uno('.demo', c)].filter(Boolean) },
          { marco: uno('.pillars-screen', c), partes: [uno('.pillars', c)].filter(Boolean) },
        ];
      }
      return [{ marco: s, partes: [c].filter(Boolean) }];
    }).flat().filter((g) => g.marco && g.partes.length);

    const ajustar = () => {
      const lista = grupos();
      lista.forEach((g) => g.partes.forEach((el) => { el.style.zoom = ''; el.style.width = ''; el.style.maxWidth = ''; }));
      if (!mq.matches) return;
      const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 86;
      const disponible = window.innerHeight - navH;
      lista.forEach((g) => {
        const cs = getComputedStyle(g.marco);
        const espacio = disponible - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        const arriba = g.partes[0].getBoundingClientRect().top;
        const abajo = g.partes[g.partes.length - 1].getBoundingClientRect().bottom;
        const alto = abajo - arriba;
        if (alto > espacio && espacio > 200) {
          // Se achica sin perder ancho: el bloque conserva el mismo ancho en pantalla.
          const anchos = g.partes.map((el) => el.getBoundingClientRect().width);
          const aplicar = (z) => g.partes.forEach((el, i) => {
            el.style.zoom = String(z);
            el.style.maxWidth = 'none';
            el.style.width = `${anchos[i] / z}px`;
          });
          const medir = () => g.partes[g.partes.length - 1].getBoundingClientRect().bottom - g.partes[0].getBoundingClientRect().top;
          let z = Math.max(0.6, Math.floor((espacio / alto) * 1000) / 1000);
          aplicar(z);
          // Al ganar ancho el texto ocupa menos renglones: se aprovecha ese espacio.
          for (let i = 0; i < 3; i += 1) {
            const prox = Math.min(1, Math.floor(z * (espacio / medir()) * 1000) / 1000);
            if (prox <= z + 0.005) break;
            aplicar(prox);
            if (medir() > espacio) { aplicar(z); break; }
            z = prox;
          }
        }
      });
    };
    let t;
    const programar = () => { clearTimeout(t); t = setTimeout(ajustar, 120); };
    ajustar();
    window.addEventListener('resize', programar, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustar);
    window.addEventListener('load', ajustar);
  }

  /* En computadora, «Fechas clave» y WhatsApp van en la columna izquierda,
     debajo del título, para que no quede vacía. En celular no cambia nada. */
  function initSignupDesktop() {
    const intro = $('.signup__intro');
    const col = $('#form-postular');
    const reminder = $('#form-postular .reminder');
    const waAlt = $('#form-postular .wa-alt');
    if (!intro || !col || !reminder || !waAlt || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const ubicar = () => {
      if (mq.matches) {
        intro.append(reminder, waAlt);
      } else if (reminder.parentElement !== col) {
        col.append(reminder, waAlt);
        reminder.open = false;
      }
    };
    ubicar();
    if (mq.addEventListener) mq.addEventListener('change', ubicar);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
