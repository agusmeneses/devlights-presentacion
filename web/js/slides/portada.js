/* 1 · Portada: arcos, logos, título y la mini arquitectura que se arma con flujo de datos */
P.slide({
  selector: '#s-portada',
  titulo: 'Portada · Olist Analytics Cloud Platform',
  notas: [
    { texto: 'Hola a todos, somos el Grupo 10 y les presentamos Olist Analytics Cloud Platform.' },
  ],
  construir(el) {
    const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
    const h1 = $('.titulo');
    h1.innerHTML = [...'Olist'].map(c => `<span class="ch">${c}</span>`).join('') + '<span class="ch acento">.</span>';
    const tKick = $$('.kicker span').flatMap(P.tipear);
    const tPie = P.tipear($('.pie .nombres'));

    const svg = $('#p-diagrama'), defs = svg.querySelector('defs');
    const trazos = $$('.pd-f').map((p, k) => ({ o: +p.dataset.o, q: P.mascaraTrazo(p, defs, 'pm' + k) }));
    // flujo de datos permanente sobre las flechas (puntos que viajan)
    const flujos = $$('.pd-f').map(p => {
      const f = p.cloneNode(); f.removeAttribute('marker-end'); f.removeAttribute('mask'); f.removeAttribute('stroke-dasharray');
      f.setAttribute('class', 'pd-flujo'); f.setAttribute('stroke', p.getAttribute('stroke') === '#ed5700' ? '#fff' : '#ed5700');
      f.setAttribute('stroke-width', '3.4'); f.setAttribute('stroke-opacity', '1');
      f.style.cssText = 'stroke-dasharray:.1 12;stroke-linecap:round;animation:flujo-p .7s linear infinite;opacity:0';
      p.after(f); return f;
    });
    const st = document.createElement('style');
    st.textContent = '@keyframes flujo-p{to{stroke-dashoffset:-24.2}}';
    document.head.appendChild(st);

    const { tl, corte, cortes } = P.timeline();
    gsap.defaults({ ease: 'expo.out', duration: 1.1 });

    // --- arcos, rótulos y logos
    tl.from($$('.arcos .arco'), { attr: { r: 0 }, duration: 1.7, stagger: 0.12, ease: 'power3.out' }, 0)
      .from(tKick, { opacity: 0, duration: 0.01, stagger: 0.018 }, 0.4)
      .fromTo($('.logo-dl'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power3.inOut' }, 0.35)
      .from($('.logos .x'), { opacity: 0, scale: 0.4, duration: 0.6, ease: 'back.out(3)' }, 0.95)
      .from($('.logo-aws'), { opacity: 0, y: 14, duration: 0.9 }, 1.0)
    // --- título
      .from($$('.titulo .ch'), { yPercent: 105, skewY: 8, duration: 1.25, stagger: 0.07, ease: 'power4.out' }, 0.5)
      .from($('.bajada .linea > span'), { yPercent: 110, duration: 1.1 }, 1.0)
      .from($('.regla'), { scaleX: 0, duration: 1.3, ease: 'power4.inOut' }, 0.8)
      .from(tPie, { opacity: 0, duration: 0.01, stagger: 0.006 }, 1.3);

    // --- la arquitectura se arma
    const D = 0.9;
    tl.from($('.pd-frontera-l'), { scaleY: 0, transformOrigin: '50% 0%', duration: 0.9, ease: 'power2.inOut' }, D)
      .from($$('.pd-frontera text'), { opacity: 0, y: -8, stagger: 0.1, duration: 0.6 }, D + 0.3)
      .fromTo($('.pd-olist'), { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, D + 0.1)
      .fromTo($('.pd-sg rect'), { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, D + 0.6)
      .from($('.pd-sg text'), { opacity: 0, duration: 0.6 }, D + 1.6)
      .from($('.pd-ec2'), { scaleY: 0.02, transformOrigin: '50% 100%', opacity: 0, duration: 0.9, ease: 'expo.out' }, D + 0.95)
      .from($$('.pd-monitor rect'), { scaleY: 0, transformOrigin: '50% 0%', duration: 0.5, stagger: 0.08, ease: 'power3.out' }, D + 0.85)
      .from($('.pd-ec2-t'), { opacity: 0, y: 10, duration: 0.6 }, D + 1.3)
      .fromTo($('.pd-medallion'), { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' }, D + 1.25)
      .fromTo($('.pd-portal'), { strokeDasharray: '1 1', strokeDashoffset: 1, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 0.22, duration: 0.9, ease: 'power2.inOut' }, D + 2.6);
    for (let o = 0; o <= 10; o++) {
      const at = D + 0.2 + o * 0.27;
      const nodos = $$(`.pd-n[data-o="${o}"]`);
      if (nodos.length) tl.from(nodos, { opacity: 0, scale: 0.6, transformOrigin: '50% 50%', duration: 0.75, ease: 'back.out(1.8)' }, at);
      const b = $$(`.pd-n[data-o="${o}"] .pd-badge`);
      if (b.length) tl.from(b, { scale: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(3)' }, at + 0.25);
      trazos.filter(t => t.o === o).forEach(t => tl.fromTo(t.q, { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 0.45, ease: 'power2.inOut' }, at - 0.12));
    }
    tl.fromTo($('.pd-halo'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 1.2, ease: 'elastic.out(1,.6)' }, D + 2.2)
      .to(flujos, { opacity: 0.95, duration: 0.6, stagger: 0.03 }, D + 3.2);
    corte();

    // --- ambiente: Gold respira y un pulso recorre el pipeline
    const halo = gsap.to($('.pd-halo'), { scale: 1.18, opacity: 0.75, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true, transformOrigin: '50% 50%' });
    const pulso = $('.pd-pulso');
    const rutas = $$('.pd-ruta');
    const viaje = gsap.timeline({ repeat: -1, paused: true, repeatDelay: 0.6 });
    rutas.forEach((r, k) => {
      viaje.set(pulso, { opacity: 1 })
        .to(pulso, { duration: [2, 1.6, 1.8][k], ease: 'none', motionPath: { path: r, align: r, alignOrigin: [0.5, 0.5] } })
        .to(pulso, { opacity: 0, duration: 0.15 });
    });
    tl.call(() => { halo.play(); viaje.play(0); }, null, cortes[1] - 0.4);

    const base = P.porTimeline(tl, cortes);
    const ambiente = on => {
      if (on) { halo.play(); viaje.play(0); }
      else { halo.pause(); viaje.pause(0); gsap.set(pulso, { opacity: 0 }); }
    };
    return {
      cantidad: base.cantidad,
      ir(k, o = {}) { if (o.instantaneo) ambiente(k >= 1); return base.ir(k, o); },
      salir() { ambiente(false); },
    };
  },
});
