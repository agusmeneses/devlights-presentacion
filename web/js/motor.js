/* =====================================================================
   Motor de la presentación
   - Cada diapositiva se registra con P.slide({...}) y tiene N pasos.
   - Avanzar: si hay una animación en curso, la completa; si no, va al paso
     siguiente; al final de la diapositiva, transiciona a la próxima.
   - La URL guarda dónde estás (#3.2 = diapositiva 3, paso 2).
   ===================================================================== */
(function () {
  const P = (window.P = window.P || {});
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  P.$ = $; P.$$ = $$;

  const marco = $('#marco'), stage = $('#stage');
  P.escala = 1;
  /* Velocidad global: todas las animaciones GSAP corren 1.4× más rápido */
  P.VELOCIDAD = 1.4;
  gsap.globalTimeline.timeScale(P.VELOCIDAD);
  function ajustar() {
    const w = marco.clientWidth, h = marco.clientHeight;
    if (!w || !h) return;
    const s = Math.min(w / 1920, h / 1080);
    P.escala = s;
    stage.style.transform = `translate(${(w - 1920 * s) / 2}px,${(h - 1080 * s) / 2}px) scale(${s})`;
  }
  new ResizeObserver(ajustar).observe(marco);
  addEventListener('resize', ajustar);
  setInterval(ajustar, 500);
  ajustar();

  /* ---------------- utilidades compartidas ---------------- */
  const fmt = (v, d) => v.toLocaleString('es-AR', { minimumFractionDigits: d, maximumFractionDigits: d });
  P.contar = (el, hasta, { d = 0, pre = '', suf = '', dur = 1.4, ease = 'power3.out' } = {}) => {
    const o = { v: 0 };
    return gsap.to(o, { v: hasta, duration: dur, ease, onUpdate: () => (el.textContent = pre + fmt(o.v, d) + suf) });
  };
  P.letras = el => {
    const t = el.textContent;
    el.innerHTML = [...t].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    return $$('.ch', el);
  };
  P.tipear = el => {
    const t = el.textContent;
    el.innerHTML = [...t].map(c => c === ' ' ? ' ' : `<span class="t">${c}</span>`).join('');
    return $$('.t', el);
  };
  /* Flechas SVG que se dibujan con máscara, así la punta aparece recién al llegar */
  P.mascaraTrazo = (path, defs, id) => {
    const NS = 'http://www.w3.org/2000/svg';
    const m = document.createElementNS(NS, 'mask');
    m.id = id; m.setAttribute('maskUnits', 'userSpaceOnUse');
    const q = document.createElementNS(NS, 'path');
    q.setAttribute('d', path.getAttribute('d'));
    const attrs = { fill: 'none', stroke: '#fff', 'stroke-width': 28, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': 0 };
    Object.entries(attrs).forEach(([a, v]) => q.setAttribute(a, v));
    if (path.getAttribute('transform')) q.setAttribute('transform', path.getAttribute('transform'));
    m.appendChild(q); defs.appendChild(m);
    path.setAttribute('mask', `url(#${id})`);
    return q;
  };
  /* Convierte una timeline con cortes en una diapositiva de pasos */
  P.porTimeline = (tl, cortes) => ({
    cantidad: cortes.length - 1,
    ir(k, { instantaneo } = {}) {
      if (instantaneo) { tl.pause(); tl.seek(cortes[k], false); return null; }
      return tl.tweenTo(cortes[k], { ease: 'none' });
    },
  });
  /* Ayuda para armar timelines por pasos */
  P.timeline = () => {
    const tl = gsap.timeline({ paused: true });
    const cortes = [0];
    return { tl, corte: () => cortes.push(tl.duration()), cortes };
  };

  /* ---------------- registro de diapositivas ---------------- */
  const slides = [];
  P.slide = def => slides.push(def);

  let actual = 0, paso = 0, anim = null, transicion = null, iniciado = false;
  const animando = () => (anim && anim.isActive()) || (transicion && transicion.isActive());

  function completar() {
    if (transicion && transicion.isActive()) transicion.progress(1);
    if (anim && anim.isActive()) anim.progress(1);
  }

  function mostrar(i) {
    slides.forEach((s, k) => s.el.classList.toggle('activa', k === i));
  }

  function irPaso(k, opts = {}) {
    const s = slides[actual];
    paso = Math.max(1, Math.min(k, s.ctl.cantidad));
    anim && anim.kill && anim.isActive() && anim.progress(1);
    anim = s.ctl.ir(paso, opts) || null;
    actualizarUI();
  }

  /* ---------------- transiciones entre diapositivas ---------------- */
  const cortina = $('#cortina');
  function transicionArcos(alCubrir) {
    const cs = $$('circle', cortina);
    gsap.set(cs, { attr: { r: 0 } });
    gsap.set(cortina, { autoAlpha: 1 });
    return gsap.timeline()
      .to(cs, { attr: { r: 2300 }, duration: 1.15, stagger: 0.11, ease: 'power3.inOut' })
      .add(alCubrir)
      .set(cortina, { autoAlpha: 0 });
  }
  function transicionEmpuje(desde, hasta, dir, alCambiar) {
    return gsap.timeline()
      .to(desde, { y: -70 * dir, autoAlpha: 0, filter: 'blur(6px)', duration: 0.55, ease: 'power3.in' })
      .add(() => { gsap.set(desde, { clearProps: 'all' }); alCambiar(); })
      .fromTo(hasta, { y: 90 * dir, autoAlpha: 0, filter: 'blur(6px)' }, { y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 0.8, ease: 'expo.out', clearProps: 'transform,filter,opacity,visibility' });
  }

  function irSlide(i, { pasoDestino = 1, dir = 1, instantaneo = false } = {}) {
    if (i < 0 || i >= slides.length) return;
    const desde = slides[actual], hasta = slides[i];
    const preparar = () => {
      if (desde !== hasta && desde.ctl.salir) desde.ctl.salir();
      actual = i;
      mostrar(i);
      if (hasta.ctl.entrar) hasta.ctl.entrar();
      const destino = pasoDestino === 'ultimo' ? hasta.ctl.cantidad : pasoDestino;
      // la diapositiva arranca en su estado vacío (paso 0) y anima hasta el destino
      hasta.ctl.ir(0, { instantaneo: true });
      if (dir < 0 || instantaneo) { hasta.ctl.ir(destino, { instantaneo: true }); paso = destino; anim = null; actualizarUI(); }
      else irPaso(destino);
    };
    if (instantaneo || desde === hasta) { preparar(); return; }
    const tipo = dir > 0 ? hasta.transicion : desde.transicion;
    if (tipo === 'arcos') transicion = transicionArcos(preparar);
    else transicion = transicionEmpuje(desde.el, hasta.el, dir, preparar);
  }

  function siguiente() {
    iniciarReloj();
    if (animando()) { completar(); return; }
    const s = slides[actual];
    if (paso < s.ctl.cantidad) irPaso(paso + 1);
    else irSlide(actual + 1, { dir: 1 });
  }
  function anterior() {
    if (animando()) { completar(); }
    const s = slides[actual];
    if (paso > 1) { anim = null; s.ctl.ir(paso - 1, { instantaneo: true, atras: true }); paso--; actualizarUI(); }
    else if (actual > 0) irSlide(actual - 1, { pasoDestino: 'ultimo', dir: -1 });
  }
  P.siguiente = siguiente; P.anterior = anterior;

  /* ---------------- UI: progreso, hash, notas ---------------- */
  const barra = $('#progreso i');
  function totalPasos() { return slides.reduce((a, s) => a + s.ctl.cantidad, 0); }
  function pasosAntes(i) { return slides.slice(0, i).reduce((a, s) => a + s.ctl.cantidad, 0); }
  function actualizarUI() {
    const prog = (pasosAntes(actual) + paso) / totalPasos();
    gsap.to(barra, { scaleX: prog, duration: 0.8, ease: 'power3.out' });
    history.replaceState(null, '', `#${actual + 1}.${paso}`);
    pintarNotas();
  }

  let t0 = null;
  function iniciarReloj() { if (!iniciado) { iniciado = true; t0 = Date.now(); } }
  const reloj = $('#notas .reloj');
  setInterval(() => {
    if (!reloj) return;
    const s = t0 ? Math.floor((Date.now() - t0) / 1000) : 0;
    reloj.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    reloj.classList.toggle('tarde', s > 4 * 60 + 45);
  }, 250);

  function pintarNotas() {
    const s = slides[actual];
    const n = (s.notas && s.notas[paso - 1]) || {};
    $('#notas .donde').textContent = `Diapositiva ${actual + 1}/${slides.length} · paso ${paso}/${s.ctl.cantidad}`;
    $('#notas h4').textContent = s.titulo || '';
    const q = $('#notas .quien');
    q.textContent = n.quien || ''; q.style.display = n.quien ? '' : 'none';
    $('#notas .texto').textContent = n.texto || '';
    let sig = '';
    if (paso < s.ctl.cantidad) sig = (s.notas && s.notas[paso] && s.notas[paso].resumen) || 'Siguiente paso';
    else if (slides[actual + 1]) sig = slides[actual + 1].titulo;
    $('#notas .sig').textContent = sig ? `Siguiente → ${sig}` : 'Fin';
  }

  /* ---------------- controles ---------------- */
  function pantalla() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
  }
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', ' ', 'Enter', 'PageDown'].includes(k)) { e.preventDefault(); siguiente(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); anterior(); }
    else if (k === 'Home') { e.preventDefault(); irSlide(0, { instantaneo: true }); }
    else if (k === 'End') { e.preventDefault(); irSlide(slides.length - 1, { pasoDestino: 'ultimo', instantaneo: true }); }
    else if (k === 'f' || k === 'F') pantalla();
    else if (k === 'n' || k === 'N') document.body.classList.toggle('con-notas');
    else if (k === 'b' || k === 'B' || k === '.') document.body.classList.toggle('en-negro');
    else if (k === 'h' || k === 'H' || k === '?') document.body.classList.toggle('con-ayuda');
    else if (k === 'Escape') document.body.classList.remove('con-ayuda', 'con-notas', 'en-negro');
    else if (k === 'r' || k === 'R') { t0 = Date.now(); iniciado = true; }
    else if (/^[1-9]$/.test(k)) { const i = +k - 1; if (slides[i]) irSlide(i, { instantaneo: true }); }
  });
  marco.addEventListener('click', e => { if (e.button === 0) siguiente(); });
  marco.addEventListener('contextmenu', e => { e.preventDefault(); anterior(); });
  // swipe en pantallas táctiles
  let tx = null;
  marco.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  marco.addEventListener('touchend', e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) (dx < 0 ? siguiente : anterior)();
  });
  // el cursor se esconde solo después de 2,5 s quieto
  let tc;
  addEventListener('mousemove', () => {
    document.body.classList.remove('sin-cursor');
    clearTimeout(tc); tc = setTimeout(() => document.body.classList.add('sin-cursor'), 2500);
  });

  /* ---------------- arranque ---------------- */
  P.arrancar = () => {
    slides.forEach(s => { s.el = $(s.selector); s.transicion = s.el.dataset.transicion || 'empuje'; s.ctl = s.construir(s.el); });
    const m = /^#(\d+)(?:\.(\d+))?$/.exec(location.hash);
    if (navigator.webdriver && !m) {
      // capturas automáticas: muestra la portada completa
      irSlide(0, { instantaneo: true });
      return;
    }
    if (m) {
      const i = Math.min(+m[1] - 1, slides.length - 1);
      const p = Math.min(+(m[2] || 1), slides[i].ctl.cantidad);
      actual = i; mostrar(i);
      if (slides[i].ctl.entrar) slides[i].ctl.entrar();
      slides[i].ctl.ir(0, { instantaneo: true });
      slides[i].ctl.ir(p, { instantaneo: true }); paso = p; actualizarUI();
    } else {
      actual = 0; mostrar(0);
      slides[0].ctl.ir(0, { instantaneo: true });
      irPaso(1);
    }
  };
})();
