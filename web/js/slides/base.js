/* 2 · La base OLTP: cifras grandes y las 11 tablas que salen de Supabase */
P.cabecera = el => {
  const t = [...el.querySelectorAll('.cabecera span')].flatMap(P.tipear);
  return tl => tl
    .from(el.querySelector('.regla.top'), { scaleX: 0, duration: 1.2, ease: 'power4.inOut' }, 0)
    .from(t, { opacity: 0, duration: 0.01, stagger: 0.012 }, 0.25);
};

P.slide({
  selector: '#s-base',
  titulo: 'La base OLTP de Olist',
  notas: [
    { texto: 'Olist es un marketplace brasileño que entre 2016 y 2018 movió casi 100 mil pedidos y 15,8 millones de reales.', resumen: 'Las 11 tablas en Supabase' },
    { texto: 'Todo vive en una base operativa (OLTP) en Supabase: 11 tablas y más de 1,5 millones de registros.' },
  ],
  construir(el) {
    const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
    const { tl, corte, cortes } = P.timeline();
    P.cabecera(el)(tl);
    tl.from($$('h2 .linea > span'), { yPercent: 110, duration: 1.15, stagger: 0.12, ease: 'expo.out' }, 0.3)
      .from($$('.arcos .arco'), { attr: { r: 0 }, duration: 1.6, stagger: 0.1, ease: 'power3.out' }, 0.2);
    $$('.kpi').forEach((k, i) => {
      const n = k.querySelector('.k-num');
      tl.from(k, { '--x': 0, borderTopColor: 'rgba(35,27,22,0)', duration: 0.5 }, 0.7 + i * 0.15)
        .from(k.querySelector('b'), { yPercent: 40, opacity: 0, duration: 1, ease: 'expo.out' }, 0.75 + i * 0.15)
        .add(P.contar(n, +n.dataset.v, { d: +(n.dataset.d || 0), dur: 1.6 }), 0.75 + i * 0.15)
        .from(k.querySelector('.mono'), { opacity: 0, y: 10, duration: 0.6 }, 1.0 + i * 0.15);
    });
    corte();

    // Paso 2 · las tablas salen del logo de Supabase
    const logo = $('.supa img');
    tl.from($('.supa'), { x: -40, opacity: 0, duration: 0.8, ease: 'expo.out' })
      .from(logo, { scale: 0.3, rotate: -40, duration: 1, ease: 'back.out(2)' }, '<');
    const tablas = $$('.tabla');
    tl.add(() => {}, '>-0.5');
    tablas.forEach((t, i) => {
      tl.from(t, {
        x: () => logo.getBoundingClientRect().left / P.escala - t.getBoundingClientRect().left / P.escala,
        y: () => logo.getBoundingClientRect().top / P.escala - t.getBoundingClientRect().top / P.escala,
        scale: 0.2, opacity: 0, rotate: gsap.utils.random(-14, 14),
        duration: 1, ease: 'expo.out',
      }, `<${i ? 0.055 : 0}`);
    });
    corte();
    return P.porTimeline(tl, cortes);
  },
});
