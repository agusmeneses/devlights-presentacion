/* 6 · Cierre */
P.slide({
  selector: '#s-gracias',
  titulo: 'Gracias',
  notas: [
    { texto: 'De parte de todo el Grupo 10 (Ornella, Fernanda, Agustín, Estefano y Gonzalo), muchas gracias. Quedamos abiertos a preguntas.' },
  ],
  construir(el) {
    const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
    const h = $('.titulo');
    h.innerHTML = [...'Gracias'].map(c => `<span class="ch">${c}</span>`).join('') + '<span class="ch acento">.</span>';
    const { tl, corte, cortes } = P.timeline();
    tl.from($$('.arcos .arco'), { attr: { r: 0 }, duration: 1.7, stagger: 0.12, ease: 'power3.out' }, 0)
      .from($$('.titulo .ch'), { yPercent: 105, skewY: 8, duration: 1.25, stagger: 0.06, ease: 'power4.out' }, 0.2)
      .from($('.preg'), { opacity: 0, x: -30, duration: 0.9 }, 0.9)
      .from($$('.equipo li'), { opacity: 0, y: 26, duration: 0.8, stagger: 0.1, ease: 'expo.out' }, 1.0)
      .from($$('.logos > *'), { opacity: 0, y: 16, duration: 0.8, stagger: 0.1 }, 1.4)
      .from($('.enlace'), { opacity: 0, duration: 0.8 }, 1.7);
    corte();
    return P.porTimeline(tl, cortes);
  },
});
