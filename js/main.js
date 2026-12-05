/* GymNow · main.js — menú, progreso, nieve, ventisca, polea del ejercicio, visor de producto, FAQ y formulario */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sustituir por la clave pública de Web3Forms del cliente (ver MANUAL.md → Formulario)
  const WEB3FORMS_KEY = '';
  const CORREO = 'gymnow@gmail.com';

  const anio = $('[data-anio]');
  if (anio) anio.textContent = new Date().getFullYear();

  // ───────────────────────────── Medidas (solo al cargar y al redimensionar, nunca por fotograma)
  const m = { vh: innerHeight, heroH: 0, tiemposTop: 0, tiemposLen: 1, ventTop: 0, ventLen: 1, docLen: 1, movil: false };

  const medir = () => {
    m.vh = innerHeight;
    const y = scrollY;
    const hero = $('#inicio');
    m.heroH = hero ? hero.offsetHeight : m.vh;
    const t = $('#tiempos');
    if (t) {
      m.tiemposTop = t.getBoundingClientRect().top + y;
      m.tiemposLen = Math.max(1, t.offsetHeight - m.vh);
    }
    const v = $('#ventisca');
    if (v) {
      m.ventTop = v.getBoundingClientRect().top + y;
      m.ventLen = Math.max(1, v.offsetHeight - m.vh);
    }
    // Fuera del PC las dos escenas pegajosas no se sirven: el CSS las quita
    m.movil = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
    m.docLen = Math.max(1, document.documentElement.scrollHeight - m.vh);
    tick();
  };

  // ───────────────────────────── Navegación
  const nav = $('#nav');
  const toggle = $('.nav__toggle');
  const cerrarMenu = () => {
    nav.classList.remove('is-abierta');
    toggle.setAttribute('aria-expanded', 'false');
    $('.nav__toggle-txt').textContent = 'Menú';
    document.body.style.overflow = '';
  };
  toggle.addEventListener('click', () => {
    const abierta = nav.classList.toggle('is-abierta');
    toggle.setAttribute('aria-expanded', String(abierta));
    $('.nav__toggle-txt').textContent = abierta ? 'Cerrar' : 'Menú';
    document.body.style.overflow = abierta ? 'hidden' : '';
    tick();
  });
  $$('#menu a').forEach(a => a.addEventListener('click', cerrarMenu));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('is-abierta')) { cerrarMenu(); toggle.focus(); }
  });

  // ───────────────────────────── Barra de progreso
  const progreso = $('.progreso i');
  const actualizarProgreso = y => { if (progreso) progreso.style.transform = `scaleX(${clamp(y / m.docLen)})`; };

  // ───────────────────────────── Nieve y escarcha del hero
  const escarcha = $('.escarcha');
  const canvas = $('.nieve');
  const temp = $('[data-temp]');
  let deshielo = 0;
  let nieveActiva = false;
  let copos = [];
  let ctx = null;

  const prepararNieve = () => {
    if (!canvas || reducido) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = w < 700 ? 60 : 140;
    // z = profundidad: lo lejano es más pequeño, más lento y más tenue
    copos = Array.from({ length: n }, () => {
      const z = Math.random();
      return {
        x: Math.random() * w, y: Math.random() * h, z,
        r: .35 + z * .9, vy: .12 + z * .45, a: .18 + z * .45,
        fase: Math.random() * 6.28, amp: .15 + Math.random() * .35
      };
    });
  };

  const pintarNieve = t => {
    if (!nieveActiva || !ctx) return;
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    ctx.clearRect(0, 0, w, h);
    const a = 1 - deshielo;
    if (a > .01) {
      const brisa = Math.sin(t * .00025) * .25;
      ctx.fillStyle = '#e8f4fa';
      for (const c of copos) {
        c.fase += .006 + c.z * .006;
        c.y += c.vy * (1 + deshielo * 2);
        c.x += Math.sin(c.fase) * c.amp + brisa * (.4 + c.z);
        if (c.y > h + 2) { c.y = -2; c.x = Math.random() * w; }
        if (c.x > w + 2) c.x = -2; else if (c.x < -2) c.x = w + 2;
        ctx.globalAlpha = c.a * a;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, 6.283);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(pintarNieve);
  };

  if (canvas && !reducido) {
    new IntersectionObserver(([e]) => {
      const antes = nieveActiva;
      nieveActiva = e.isIntersecting;
      if (nieveActiva && !antes) requestAnimationFrame(pintarNieve);
    }, { rootMargin: '100px' }).observe($('#inicio'));
  }

  const actualizarHero = y => {
    deshielo = clamp(y / (m.heroH * .75));
    if (escarcha) escarcha.style.opacity = String(clamp(1 - deshielo * 1.25));
    if (temp) temp.textContent = `${Math.round(lerp(-4, 21, deshielo))} °C`.replace('-', '−');
  };

  // ───────────────────────────── Frente a frente: la pila sube una vez con el scroll y se queda arriba
  const pila = $('.maquina__pila');
  // 300 px de subida sobre los 244 px del bloque en la foto original
  const SUBIDA = 122.95;
  const pasosEl = $$('.paso');
  const pasoN = $('[data-paso-n]');
  const pasoBarra = $('[data-paso-barra]');
  let pasoActual = -1;

  const actualizarTiempos = y => {
    if (!pasosEl.length) return;
    if (m.movil) return;
    const p = reducido ? 1 : clamp((y - m.tiemposTop) / m.tiemposLen);
    const n = pasosEl.length;
    const s = Math.min(n - 1, Math.floor(p * n));
    // Despacio: ocupa casi todo el recorrido y termina antes del final para quedarse arriba
    const sube = easeInOut(clamp(p / .85));
    if (pila) pila.style.transform = `translateY(${(-sube * SUBIDA).toFixed(2)}%)`;

    if (s !== pasoActual) {
      pasoActual = s;
      pasosEl.forEach((el, i) => el.classList.toggle('is-activo', i === s));
      if (pasoN) pasoN.textContent = `0${s + 1} / 0${n}`;
    }
    if (pasoBarra) pasoBarra.style.transform = `scaleX(${p})`;
  };

  // ───────────────────────────── Ventisca: la niebla es un fluido (Stam) sobre una rejilla; el viento del scroll la arrastra
  const vent = $('#ventisca');
  const VC = {
    canvas: $('.ventisca__nieve'), ctx: null, img: null, datos: null,
    visible: false, corriendo: false, activa: false,
    frente: 0, frenteAnt: 0, t: 0, ultimo: 0, resto: 0
  };

  // Rejilla fija: la niebla se pinta a esta resolución y el navegador la escala e interpola
  const FN = 128, FM = 72;
  const FW = FN + 2, FH = FM + 2, FSIZE = FW * FH;
  const fi = (i, j) => i + j * FW;
  const nuevo = () => new Float32Array(FSIZE);

  let fu = nuevo(), fv = nuevo(), fu0 = nuevo(), fv0 = nuevo();
  let fd = nuevo(), fd0 = nuevo();
  const fdiv = nuevo(), fp = nuevo();
  fd.fill(1);

  const AMORT = .984, IT_PROY = 6;
  // Paso fijo a 30 Hz: la niebla es lenta y el solver semi-lagrangiano es estable con pasos grandes
  const FIJO = 1 / 30;

  function borde(b, x) {
    for (let j = 1; j <= FM; j++) {
      x[fi(0, j)] = b === 1 ? -x[fi(1, j)] : x[fi(1, j)];
      x[fi(FN + 1, j)] = b === 1 ? -x[fi(FN, j)] : x[fi(FN, j)];
    }
    for (let i = 1; i <= FN; i++) {
      x[fi(i, 0)] = b === 2 ? -x[fi(i, 1)] : x[fi(i, 1)];
      x[fi(i, FM + 1)] = b === 2 ? -x[fi(i, FM)] : x[fi(i, FM)];
    }
    x[fi(0, 0)] = .5 * (x[fi(1, 0)] + x[fi(0, 1)]);
    x[fi(0, FM + 1)] = .5 * (x[fi(1, FM + 1)] + x[fi(0, FM)]);
    x[fi(FN + 1, 0)] = .5 * (x[fi(FN, 0)] + x[fi(FN + 1, 1)]);
    x[fi(FN + 1, FM + 1)] = .5 * (x[fi(FN, FM + 1)] + x[fi(FN + 1, FM)]);
  }

  function arrastrar(b, d, d0, uu, vv, dt) {
    const dtx = dt * FN, dty = dt * FM;
    for (let j = 1; j <= FM; j++) {
      for (let i = 1; i <= FN; i++) {
        const q = fi(i, j);
        let x = i - dtx * uu[q], y = j - dty * vv[q];
        if (x < .5) x = .5; else if (x > FN + .5) x = FN + .5;
        if (y < .5) y = .5; else if (y > FM + .5) y = FM + .5;
        const i0 = x | 0, j0 = y | 0;
        const s1 = x - i0, s0 = 1 - s1, t1 = y - j0, t0 = 1 - t1;
        const a = fi(i0, j0), c = a + FW;
        d[q] = s0 * (t0 * d0[a] + t1 * d0[c]) + s1 * (t0 * d0[a + 1] + t1 * d0[c + 1]);
      }
    }
    borde(b, d);
  }

  function proyectar(uu, vv) {
    const h = 1 / FN;
    for (let j = 1; j <= FM; j++) {
      for (let i = 1; i <= FN; i++) {
        const q = fi(i, j);
        fdiv[q] = -.5 * h * (uu[q + 1] - uu[q - 1] + vv[q + FW] - vv[q - FW]);
        fp[q] = 0;
      }
    }
    borde(0, fdiv); borde(0, fp);
    for (let k = 0; k < IT_PROY; k++) {
      for (let j = 1; j <= FM; j++) {
        for (let i = 1; i <= FN; i++) {
          const q = fi(i, j);
          fp[q] = (fdiv[q] + fp[q - 1] + fp[q + 1] + fp[q - FW] + fp[q + FW]) * .25;
        }
      }
      borde(0, fp);
    }
    const inv = .5 / h;
    for (let j = 1; j <= FM; j++) {
      for (let i = 1; i <= FN; i++) {
        const q = fi(i, j);
        uu[q] -= (fp[q + 1] - fp[q - 1]) * inv;
        vv[q] -= (fp[q + FW] - fp[q - FW]) * inv;
      }
    }
    borde(1, uu); borde(2, vv);
  }

  const objetivoVentisca = () => clamp((clamp((scrollY - m.ventTop) / m.ventLen) - .06) / .78);
  // Ruido suave barato: suma de senos desfasados
  const ruido = (a, b) => Math.sin(a * 1.7 + b) * .5 + Math.sin(a * 3.1 - b * 1.3) * .3 + Math.sin(a * 7.3 + b * 2.1) * .2;
  // Frente del viento en celdas: avanza con el scroll y ondula distinto en cada altura
  const frenteX = (j, f, t) => (-.22 + f * 1.52) * FN + ruido(j * .035, t * .35) * FN * .12 + ruido(j * .11, t * .9) * FN * .05 + ruido(j * .26, t * 1.9) * 4;

  // Tablas por fila y por columna: el ruido se evalúa O(N+M) en vez de por celda
  const tFx = new Float32Array(FH);
  const tA = new Float32Array(FW), tB = new Float32Array(FW), tD = new Float32Array(FW), tG = new Float32Array(FW);
  const tC = new Float32Array(FH), tS = new Float32Array(FH), tE = new Float32Array(FH), tR = new Float32Array(FH);
  const tTu = new Float32Array(FW), tTv = new Float32Array(FW);
  const tWu = new Float32Array(FH), tWv = new Float32Array(FH);
  // exp(-dx²/80) tabulada para la ráfaga del frente
  const RAF_MIN = -24, RAF_MAX = 14, tRaf = new Float32Array(RAF_MAX - RAF_MIN + 1);
  for (let k = 0; k < tRaf.length; k++) { const dx = k + RAF_MIN; tRaf[k] = Math.exp(-dx * dx / 80); }

  function tablas(f, t) {
    for (let j = 0; j < FH; j++) {
      tFx[j] = frenteX(j, f, t);
      const s = Math.sin(j * .17 + t * .23) * 1.6;
      tC[j] = Math.cos(s); tS[j] = Math.sin(s);
      tE[j] = Math.sin(j * .063 + t * .19) * .2;
      tR[j] = Math.sin(j * .41 + t * .7) * .6 + Math.sin(j * .13 - t * .5) * .4;
      tWu[j] = Math.cos(j * .13 - t * .41);
      tWv[j] = Math.sin(j * .11 + t * .63);
    }
    for (let i = 0; i < FW; i++) {
      const a = i * .11 - t * .55;
      tA[i] = Math.sin(a); tB[i] = Math.cos(a);
      tD[i] = Math.sin(i * .041 - t * .3) * .3;
      tG[i] = Math.sin(i * .05 + t * 1.3);
      tTu[i] = Math.sin(i * .09 + t * .55);
      tTv[i] = Math.cos(i * .07 - t * .47);
    }
  }

  // Puntero: chorro de aire que abre la niebla a mano
  const pt = { x: 0, y: 0, px: 0, py: 0, hay: false, dentro: false };

  function fuerzas(dt) {
    const viento = VC.viento, empuje = VC.empuje;
    for (let j = 1; j <= FM; j++) {
      const fx = tFx[j], wu = tWu[j] * .022, wv = tWv[j] * .016, rj = tR[j];
      const base = Math.round(fx);
      const i0 = Math.max(1, base + RAF_MIN), i1 = Math.min(FN, base + RAF_MAX);
      let q = fi(1, j);
      for (let i = 1; i <= FN; i++, q++) {
        fu[q] += (viento - fu[q]) * .030;
        fv[q] -= fv[q] * .012;
        fu[q] += tTu[i] * wu;
        fv[q] += tTv[i] * wv;
      }
      // ráfaga en el frente: es lo que deshilacha el borde
      for (let i = i0; i <= i1; i++) {
        const g = tRaf[i - base - RAF_MIN];
        const q2 = fi(i, j);
        fu[q2] += empuje * g * dt * 1.6;
        fv[q2] += (rj * tG[i]) * empuje * g * dt * .9;
      }
    }

    if (pt.hay) {
      const dx = pt.x - pt.px, dy = pt.y - pt.py;
      pt.px = pt.x; pt.py = pt.y;
      pt.hay = false;
      const v = Math.hypot(dx, dy);
      if (v > .0005) {
        const ci = pt.x * FN + .5, cj = pt.y * FM + .5, r = 10, r2 = r * r;
        const nx = dx / v, ny = dy / v;
        const fza = 28 + Math.min(v * 800, 70);
        for (let j = Math.max(1, cj - r | 0); j <= Math.min(FM, cj + r | 0); j++) {
          for (let i = Math.max(1, ci - r | 0); i <= Math.min(FN, ci + r | 0); i++) {
            const ddx = i - ci, ddy = j - cj, d2 = ddx * ddx + ddy * ddy;
            if (d2 > r2) continue;
            const g = Math.exp(-d2 / (r2 * .3)), q = fi(i, j), dl = Math.sqrt(d2) + .001;
            fu[q] += nx * fza * g * .0024 + (ddx / dl) * g * .024;
            fv[q] += ny * fza * g * .0024 + (ddy / dl) * g * .024;
            const nd = fd[q] - g * .12;
            fd[q] = nd < 0 ? 0 : nd;
          }
        }
      }
    }
  }

  // Densidad objetivo: 1 por delante del frente, 0 por detrás; la niebla relaja hacia ella y el viento hace el resto
  function relajar() {
    for (let j = 1; j <= FM; j++) {
      const fx = tFx[j], cj = tC[j], sj = tS[j], ej = tE[j];
      let q = fi(1, j);
      for (let i = 1; i <= FN; i++, q++) {
        let o = (i - fx) / 26 + .5;
        o = o < 0 ? 0 : o > 1 ? 1 : o;
        o = o * o * (3 - 2 * o);
        if (o > 0) {
          // la niebla en reposo no es plana: jirones lentos que derivan con el viento
          const n = (tA[i] * cj + tB[i] * sj) * .5 + tD[i] + ej;
          o *= .88 + .12 * (n * .5 + .5);
        }
        const d = fd[q] + (o - fd[q]) * (o > fd[q] ? .035 : .060);
        fd[q] = d < 0 ? 0 : d > 1 ? 1 : d;
      }
    }
    borde(0, fd);
  }

  function paso(dt, f) {
    VC.t += dt;
    tablas(f, VC.t);
    fuerzas(dt);

    [fu0, fu] = [fu, fu0];
    [fv0, fv] = [fv, fv0];
    arrastrar(1, fu, fu0, fu0, fv0, dt);
    arrastrar(2, fv, fv0, fu0, fv0, dt);
    proyectar(fu, fv);
    for (let q = 0; q < FSIZE; q++) { fu[q] *= AMORT; fv[q] *= AMORT; }

    [fd0, fd] = [fd, fd0];
    arrastrar(0, fd, fd0, fu, fv, dt);
    relajar();
  }

  const prepararVentisca = () => {
    if (!vent || !VC.canvas || reducido) return;
    // No basta el display propio: la sección entera puede estar fuera del documento visual
    VC.activa = VC.canvas.offsetWidth > 0 && VC.canvas.offsetHeight > 0;
    // En móvil la escena es estática: fuera el estado que dejó la animación
    if (!VC.activa) { vent.classList.remove('is-despejado'); return; }
    if (!VC.ctx) {
      VC.canvas.width = FN; VC.canvas.height = FM;
      VC.ctx = VC.canvas.getContext('2d');
      VC.img = VC.ctx.createImageData(FN, FM);
      VC.datos = VC.img.data;
      for (let k = 0; k < FN * FM; k++) {
        VC.datos[k * 4] = 228; VC.datos[k * 4 + 1] = 233; VC.datos[k * 4 + 2] = 238;
      }
    }
    // Si la sección está a la vista el frente no se recoloca: saltaría de golpe
    if (!VC.visible) VC.frente = VC.frenteAnt = objetivoVentisca();
    VC.ultimo = performance.now();
    VC.resto = 0;
    if (!VC.corriendo) { VC.corriendo = true; requestAnimationFrame(pintarVentisca); }
  };

  function pintarVentisca(ahora) {
    VC.corriendo = false;
    if (!VC.ctx || !VC.activa) return;

    let dt = (ahora - VC.ultimo) / 1000;
    VC.ultimo = ahora;
    if (!(dt > 0)) dt = FIJO;
    if (dt > .2) dt = .2;

    const objetivo = objetivoVentisca();
    VC.frente += (objetivo - VC.frente) * .07;
    const vel = Math.abs(VC.frente - VC.frenteAnt);
    VC.frenteAnt = VC.frente;
    const f = VC.frente;
    // Aire: corriente de fondo constante, más fuerte mientras el frente avanza
    VC.viento = .10 + Math.min(.55, vel * 34);
    VC.empuje = .55 + Math.min(2.2, vel * 120);

    VC.resto += dt;
    let n = 0;
    while (VC.resto >= FIJO && n < 2) { paso(FIJO, f); VC.resto -= FIJO; n++; }
    if (VC.resto > FIJO) VC.resto = 0;

    if (n) {
      const d = VC.datos;
      for (let j = 0; j < FM; j++) {
        for (let i = 0; i < FN; i++) {
          const v = fd[fi(i + 1, j + 1)];
          d[(i + j * FN) * 4 + 3] = (v * v * (3 - 2 * v) * 255) | 0;
        }
      }
      VC.ctx.putImageData(VC.img, 0, 0);
    }

    vent.classList.toggle('is-despejado', f > .93);
    if (VC.visible) { VC.corriendo = true; requestAnimationFrame(pintarVentisca); }
  }

  if (vent && !reducido) {
    const escena = $('.ventisca__escena');
    // El canvas desborda la escena 28 px por lado: el puntero se normaliza contra ese rectángulo, no contra la escena
    const PAD = 28;
    const puntero = e => {
      const r = escena.getBoundingClientRect();
      const x = (e.clientX - r.left + PAD) / (r.width + PAD * 2);
      const y = (e.clientY - r.top + PAD) / (r.height + PAD * 2);
      if (!pt.dentro || !VC.visible) { pt.px = x; pt.py = y; pt.dentro = true; }
      pt.x = x; pt.y = y; pt.hay = true;
    };
    const soltar = () => { pt.dentro = false; pt.hay = false; };
    escena.addEventListener('pointermove', puntero, { passive: true });
    escena.addEventListener('pointerdown', puntero, { passive: true });
    escena.addEventListener('pointerleave', soltar, { passive: true });
    escena.addEventListener('pointercancel', soltar, { passive: true });

    new IntersectionObserver(([e]) => {
      VC.visible = e.isIntersecting;
      if (!VC.visible) { pt.dentro = false; pt.hay = false; return; }
      if (!VC.corriendo && VC.activa) { VC.corriendo = true; VC.ultimo = performance.now(); VC.resto = 0; requestAnimationFrame(pintarVentisca); }
    }, { rootMargin: '100px' }).observe(vent);
  }

  // ───────────────────────────── Barra de compra móvil
  const barra = $('.barra-movil');
  let listaVisible = false;
  const lista = $('#lista');
  if (lista && barra) {
    new IntersectionObserver(([e]) => { listaVisible = e.isIntersecting; tick(); }).observe(lista);
  }

  // ───────────────────────────── Bucle de scroll: un solo rAF, escuchas pasivas
  let pendiente = false;
  function tick() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      const y = scrollY;
      nav.classList.toggle('is-solida', y > 20);
      actualizarHero(y);
      actualizarTiempos(y);
      if (barra) barra.classList.toggle('is-visible', !listaVisible && !nav.classList.contains('is-abierta'));
      actualizarProgreso(y);
    });
  }
  addEventListener('scroll', tick, { passive: true });
  let tRes;
  addEventListener('resize', () => { clearTimeout(tRes); tRes = setTimeout(() => { medir(); prepararNieve(); prepararVentisca(); }, 150); }, { passive: true });

  // ───────────────────────────── Visor de producto parte por parte
  const visorImgs = $$('.visor img');
  const visorCifra = $('[data-visor-cifra]');
  const marcas = $$('.visor__marcas i');
  const partes = $$('.parte');
  if (visorImgs.length) {
    const activar = i => {
      visorImgs.forEach((img, k) => img.classList.toggle('is-activa', k === i));
      marcas.forEach((mk, k) => mk.classList.toggle('is-activa', k === i));
      if (visorCifra) visorCifra.textContent = partes[i].dataset.cifra;
    };
    const io = new IntersectionObserver(ents => {
      ents.forEach(e => { if (e.isIntersecting) activar(+e.target.dataset.parte); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    partes.forEach(p => io.observe(p));
    // Las imágenes del visor no se cargan hasta acercarse a la sección
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return;
      visorImgs.forEach(img => { img.loading = 'eager'; });
      o.disconnect();
    }, { rootMargin: '600px' }).observe($('.partes'));
  }

  // ───────────────────────────── Enlace activo del menú
  const linksMenu = $$('#menu a[href^="#"]:not(.btn)');
  const ioMenu = new IntersectionObserver(ents => {
    ents.forEach(e => {
      if (!e.isIntersecting) return;
      linksMenu.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${e.target.id}`)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['marca', 'producto', 'ejercicios', 'faq'].forEach(id => { const s = document.getElementById(id); if (s) ioMenu.observe(s); });

  // ───────────────────────────── Revelado al entrar en pantalla
  // Filas de la ficha: cada una entra al llegar a pantalla; las que llegan juntas, escalonadas
  const filas = $$('.ficha__datos .tabla tr, .ficha__datos .incluye div');
  if (reducido || !('IntersectionObserver' in window)) {
    filas.forEach(f => f.classList.add('is-visto'));
  } else {
    const ioFilas = new IntersectionObserver(ents => {
      let k = 0;
      ents.forEach(e => {
        // También las que quedaron por encima tras saltar con un ancla
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
        e.target.style.transitionDelay = (k++ * 70) + 'ms';
        e.target.classList.add('is-visto');
        ioFilas.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    filas.forEach(f => ioFilas.observe(f));
  }

  const revelables = $$('.revela');
  if (reducido || !('IntersectionObserver' in window)) {
    revelables.forEach(el => el.classList.add('is-visto'));
  } else {
    const ioRev = new IntersectionObserver(ents => {
      ents.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visto'); ioRev.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    revelables.forEach(el => ioRev.observe(el));
    // Si se entra por un ancla, lo que queda por encima se marca como visto al parar el scroll
    let tRev;
    const repaso = () => {
      revelables.forEach(el => { if (!el.classList.contains('is-visto') && el.getBoundingClientRect().bottom < 0) el.classList.add('is-visto'); });
    };
    addEventListener('scroll', () => { clearTimeout(tRev); tRev = setTimeout(repaso, 160); }, { passive: true });
    addEventListener('load', repaso);
  }

  // ───────────────────────────── Contadores de las medidas
  const contadores = $$('[data-cuenta]');
  if (contadores.length && !reducido) {
    const ioC = new IntersectionObserver(ents => {
      ents.forEach(e => {
        if (!e.isIntersecting) return;
        ioC.unobserve(e.target);
        const fin = +e.target.dataset.cuenta;
        const t0 = performance.now();
        const paso = ahora => {
          const k = clamp((ahora - t0) / 1200);
          e.target.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(paso);
        };
        requestAnimationFrame(paso);
      });
    }, { threshold: .6 });
    contadores.forEach(c => ioC.observe(c));
  }

  // ───────────────────────────── FAQ con altura animada
  $$('.pregunta').forEach(d => {
    const sum = $('summary', d);
    const resp = $('.pregunta__resp', d);
    sum.addEventListener('click', e => {
      if (reducido) return;
      e.preventDefault();
      if (d.open) {
        const a = resp.animate([{ height: `${resp.offsetHeight}px` }, { height: '0px' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.1,1)' });
        a.onfinish = () => { d.open = false; };
      } else {
        d.open = true;
        resp.animate([{ height: '0px' }, { height: `${resp.offsetHeight}px` }], { duration: 380, easing: 'cubic-bezier(.2,.7,.1,1)' });
      }
    });
  });

  // ───────────────────────────── Formulario de lista de espera
  // Punto único de envío: cuando entre Firebase, solo cambia esta función
  const enviarListaEspera = async datos => {
    if (!WEB3FORMS_KEY) throw new Error('sin-clave');
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: `Lista de espera GymNow — ${datos.tipo} — ${datos.unidades} ud.`,
        from_name: 'Web GymNow',
        name: datos.nombre,
        email: datos.email,
        'Gimnasio o empresa': datos.centro || '—',
        'Teléfono': datos.telefono || '—',
        'Tipo de centro': datos.tipo,
        Unidades: datos.unidades,
        Mensaje: datos.mensaje || '—',
        botcheck: datos._honey
      })
    });
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.message || String(res.status));
  };

  const form = $('#formLista');
  if (form) {
    const btn = $('#formBtn');
    const estado = $('#formEstado');
    const txtBtn = btn.innerHTML;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        estado.textContent = 'Revisa los campos marcados.';
        estado.className = 'form__estado err';
        return;
      }
      const datos = Object.fromEntries(new FormData(form));
      if (datos._honey) return;
      btn.disabled = true;
      btn.textContent = 'Enviando…';
      estado.textContent = '';
      estado.className = 'form__estado';
      try {
        await enviarListaEspera(datos);
        form.classList.add('is-enviado');
        estado.textContent = 'Te has unido a la lista de espera.';
        $('.confirmacion', form).focus();
      } catch {
        btn.disabled = false;
        btn.innerHTML = txtBtn;
        estado.innerHTML = `No se pudo enviar. Inténtalo de nuevo o escríbenos a <a href="mailto:${CORREO}">${CORREO}</a>.`;
        estado.className = 'form__estado err';
      }
    });
  }

  // ───────────────────────────── Ventana de músculos trabajados por ejercicio
  // Cada zona es [centro x %, centro y %, ancho %, alto %] sobre la lámina; figura de frente a la izquierda, de espalda a la derecha
  const ZONAS = {
    pectoral:   [[20.8, 23.8, 9, 7], [28.6, 23.8, 9, 7]],
    deltoides:  [[13.4, 20.4, 8, 7], [36, 20.4, 8, 7]],
    deltoidesL: [[12.4, 20.2, 7.5, 6.5], [37, 20.2, 7.5, 6.5], [63.6, 20.4, 7.5, 6.5], [87, 20.4, 7.5, 6.5]],
    deltoidesP: [[64, 20.6, 8, 7], [86.6, 20.6, 8, 7]],
    biceps:     [[11.5, 29, 7, 8], [37.8, 29, 7, 8]],
    triceps:    [[62.2, 29.6, 7, 8.5], [89.1, 29.6, 7, 8.5]],
    antebrazo:  [[8.3, 40, 7, 10], [40.9, 40, 7, 10]],
    dorsal:     [[69, 31, 9, 10.5], [82, 31, 9, 10.5]],
    espalda:    [[75.3, 24, 14, 8]],
    trapecio:   [[75.3, 16, 12, 8]],
    core:       [[24.7, 35, 10, 13]],
    oblicuos:   [[18.4, 36, 5.5, 9.5], [31, 36, 5.5, 9.5]],
    gluteo:     [[70, 47.5, 9, 8.5], [80.6, 47.5, 9, 8.5]],
    isquios:    [[70, 60, 8.5, 12], [81.1, 60, 8.5, 12]],
    lumbar:     [[75.3, 40, 10, 7]]
  };

  const EJERCICIOS = {
    1:  { m: ['pectoral', 'deltoides'], d: 'Juntas las manos por delante del cuerpo. El pecho trabaja en todo el recorrido porque el cable no suelta tensión abajo.' },
    2:  { m: ['pectoral', 'deltoides', 'triceps'], d: 'Empuje horizontal de pie. Pecho y tríceps mandan, y el core aguanta para que no te vayas hacia atrás.' },
    3:  { m: ['dorsal', 'biceps', 'espalda'], d: 'Tiras de la barra hacia el pecho desde arriba. Abre la espalda a lo ancho; el bíceps acompaña.' },
    4:  { m: ['dorsal', 'espalda', 'trapecio', 'biceps'], d: 'Llevas los codos atrás pegados al cuerpo. Engrosa la espalda media y corrige la postura.' },
    5:  { m: ['deltoidesP', 'trapecio', 'espalda'], d: 'Tiras a la altura de la cara abriendo los codos. Hombro posterior y espalda alta, el contrapeso del press.' },
    6:  { m: ['deltoidesL'], d: 'Subes el brazo por el lateral. Aísla el deltoides lateral, que es el que da anchura al hombro.' },
    7:  { m: ['biceps', 'antebrazo'], d: 'Flexión de codo con la polea baja. Tensión constante desde el estiramiento hasta el cierre.' },
    8:  { m: ['triceps'], d: 'Extiendes el codo hacia abajo con la polea alta. Todo el trabajo se concentra en el tríceps.' },
    9:  { m: ['core', 'oblicuos'], d: 'Diagonal de arriba abajo girando el tronco. Oblicuos y core en rotación, como un lanzamiento.' },
    10: { m: ['core', 'oblicuos'], d: 'Sujetas el tiro delante del pecho sin dejar que te gire. Core puro: aguantar, no mover.' },
    11: { m: ['isquios', 'gluteo', 'lumbar'], d: 'Bisagra de cadera con la espalda recta. Isquios y glúteo tiran; la zona lumbar sostiene.' },
    12: { m: ['dorsal', 'biceps', 'core'], d: 'Peso corporal en la barra integrada. Dorsal y bíceps, con el core firme para no balancearte.' }
  };

  const dlgM = $('#musculos');
  if (dlgM) {
    const zonasM = $('.musculos__zonas', dlgM);
    const tituloM = $('#musculos-titulo');
    const descM = $('.musculos__desc', dlgM);

    const abrirM = tarjeta => {
      const dato = EJERCICIOS[tarjeta.dataset.ej];
      if (!dato) return;
      tituloM.textContent = $('h3', tarjeta).textContent;
      descM.textContent = dato.d;
      zonasM.innerHTML = '';
      dato.m.forEach(clave => (ZONAS[clave] || []).forEach(([x, y, w, h]) => {
        const i = document.createElement('i');
        i.style.cssText = `left:${x - w / 2}%;top:${y - h / 2}%;width:${w}%;height:${h}%`;
        zonasM.append(i);
      }));
      dlgM.showModal();
    };

    $$('.tarjeta__ver').forEach(b => b.addEventListener('click', () => abrirM(b.closest('.tarjeta'))));
    $('.musculos__x', dlgM).addEventListener('click', () => dlgM.close());
    // Clic fuera de la caja: el backdrop devuelve el propio dialog como objetivo
    dlgM.addEventListener('click', e => { if (e.target === dlgM) dlgM.close(); });
  }

  // ───────────────────────────── Arranque
  prepararNieve();
  medir();
  prepararVentisca();
  addEventListener('load', medir);
  // La niebla se mide con el texto ya en su tamaño final
  if (document.fonts) document.fonts.ready.then(() => { medir(); prepararVentisca(); });
})();
