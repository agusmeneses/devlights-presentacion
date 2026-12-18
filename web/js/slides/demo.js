/* 5 · Demo en vivo: pasamos al sistema real */
P.slide({
  selector: '#s-demo',
  titulo: 'Ahora, en vivo',
  notas: [
    { texto: 'Pasamos a la demo en vivo: dashboard-g10-olist.dev.ar. Bloque 3: el dashboard en Metabase y las conclusiones. Bloque 4: el asistente IA con Amazon Bedrock (Nova 2 Lite); pregunta de ejemplo: "¿Cuáles son las 5 categorías con más ventas válidas?". Al terminar, volvé a esta pestaña y avanzá a la diapositiva de cierre.' },
  ],
  construir(el) {
    const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
    // barras del mini dashboard
    const alturas = [40, 62, 88, 74, 120, 104, 136, 150, 146, 158, 196, 176, 190, 182, 188, 178];
    $('.barras').innerHTML = alturas.map((h, i) => `<rect x="${52 + i * 28}" y="${430 - h}" width="18" height="${h}" rx="4" fill="${i === 10 ? '#ed5700' : '#e1a16a'}"/>`).join('');
    const url = $('.url-t'), texto = url.textContent;
    const { tl, corte, cortes } = P.timeline();
    P.cabecera(el)(tl);
    tl.from($$('.arcos .arco'), { attr: { r: 0 }, duration: 1.6, stagger: 0.1, ease: 'power3.out' }, 0.1)
      .from($('.k'), { opacity: 0, x: -20, duration: 0.6 }, 0.3)
      .from($$('.titulo .linea > span'), { yPercent: 110, skewY: 6, duration: 1.25, stagger: 0.14, ease: 'power4.out' }, 0.35)
      .fromTo($('.navegador'), { opacity: 0, y: 60, rotateX: 18, transformPerspective: 1400, transformOrigin: '50% 100%' }, { opacity: 1, y: 0, rotateX: 0, duration: 1.3, ease: 'expo.out' }, 0.55)
      .fromTo({ p: 0 }, { p: 0 }, { p: 1, duration: 1.2, ease: 'none', onUpdate() { url.textContent = texto.slice(0, Math.round(this.targets()[0].p * texto.length)); } }, 1.1)
      .from($$('.pg > rect'), { opacity: 0, duration: 0.5, stagger: 0.06 }, 2.2)
      .from($$('.kp'), { opacity: 0, y: 16, duration: 0.6, stagger: 0.1, ease: 'back.out(2)' }, 2.3)
      .from($$('.barras rect'), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.7, stagger: 0.035, ease: 'power3.out' }, 2.5)
      .from($$('.chat rect'), { opacity: 0, x: 20, duration: 0.5, stagger: 0.18, ease: 'back.out(2)' }, 2.8)
      .from($('.qr'), { opacity: 0, y: 26, duration: 0.9 }, 1.4)
      .from($$('.siguen div'), { opacity: 0, x: -24, duration: 0.8, stagger: 0.12 }, 1.7);
    corte();
    return P.porTimeline(tl, cortes);
  },
});
