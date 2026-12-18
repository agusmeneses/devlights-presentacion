/* 3 · El problema: pedidos por mes (2017 crece, 2018 se frena) y la misión */
P.slide({
  selector: '#s-problema',
  titulo: 'El problema y la misión',
  notas: [
    { texto: 'En 2017 crecieron con fuerza, con el pico de Black Friday; pero en 2018 se frenaron, sin visibilidad real sobre retención ni reclamos.', resumen: 'La misión' },
    { texto: 'Nuestra misión fue desacoplar la analítica de su base operativa en Supabase para responder qué los estaba frenando y dónde actuar.' },
  ],
  construir(el) {
    const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
    // Pedidos por mes (order_purchase_timestamp), ene-2017 a ago-2018. Fuente: ecommerce.orders
    const datos = [800, 1780, 2682, 2404, 3700, 3245, 4026, 4331, 4285, 4631, 7544, 5673, 7269, 6728, 7211, 6939, 6873, 6167, 6292, 6512];
    const meses = 'EFMAMJJASONDEFMAMJJA';
    const X0 = 200, X1 = 1780, Y0 = 900, Y1 = 400, MAX = 8000;
    const x = i => X0 + (i * (X1 - X0)) / (datos.length - 1);
    const y = v => Y0 - (v / MAX) * (Y0 - Y1);
    const pts = datos.map((v, i) => [x(i), y(v)]);
    const linea = 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L');
    const area = `${linea} L${X1} ${Y0} L${X0} ${Y0} Z`;
    const svg = $('.grafico');
    const grilla = [0, 2000, 4000, 6000, 8000].map(v => `<line x1="${X0 - 20}" x2="${X1 + 20}" y1="${y(v)}" y2="${y(v)}" stroke="#231b16" stroke-opacity="${v ? 0.12 : 0.6}" stroke-width="${v ? 1.5 : 2}"/><text x="${X0 - 34}" y="${y(v) + 5}" text-anchor="end" font-family="JetBrains Mono" font-size="15" fill="#5c4a3f">${v.toLocaleString('es-AR')}</text>`).join('');
    const ejes = [...meses].map((m, i) => `<text x="${x(i)}" y="${Y0 + 36}" text-anchor="middle" font-family="JetBrains Mono" font-size="15" fill="#5c4a3f">${m}</text>`).join('');
    const bf = pts[10], x18 = (x(11) + x(12)) / 2;
    svg.innerHTML = `
      <defs><linearGradient id="pr-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ed5700" stop-opacity=".22"/><stop offset="1" stop-color="#ed5700" stop-opacity="0"/></linearGradient>
      <clipPath id="pr-clip"><rect id="pr-clip-r" x="${X0 - 30}" y="300" width="0" height="700"/></clipPath></defs>
      <g class="pr-grilla">${grilla}${ejes}
        <text x="${(x(0) + x(11)) / 2}" y="${Y0 + 74}" text-anchor="middle" font-family="JetBrains Mono" font-size="17" letter-spacing="3" fill="#231b16">2017</text>
        <text x="${(x(12) + x(19)) / 2}" y="${Y0 + 74}" text-anchor="middle" font-family="JetBrains Mono" font-size="17" letter-spacing="3" fill="#231b16">2018</text>
        <line x1="${x18}" x2="${x18}" y1="${Y0 + 52}" y2="${Y0 + 80}" stroke="#231b16" stroke-width="2"/>
      </g>
      <g class="pr-meseta"><rect x="${x18}" y="${Y1 - 30}" width="${X1 + 20 - x18}" height="${Y0 - Y1 + 30}" fill="#e1a16a" fill-opacity=".2"/>
        <text x="${x18 + 22}" y="${Y1 - 2}" font-family="JetBrains Mono" font-size="16" letter-spacing="1.5" fill="#8a4a1c">2018 · MESETA ≈ 6.750 PEDIDOS/MES</text></g>
      <g clip-path="url(#pr-clip)"><path d="${area}" fill="url(#pr-area)"/><path class="pr-linea" d="${linea}" fill="none" stroke="#231b16" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></g>
      <circle class="pr-punta" r="10" fill="#ed5700" stroke="#f3e6d6" stroke-width="4" cx="${pts[0][0]}" cy="${pts[0][1]}"/>
      <g class="pr-bf"><line x1="${bf[0]}" x2="${bf[0]}" y1="${bf[1] - 18}" y2="${bf[1] - 96}" stroke="#ed5700" stroke-width="2.5"/>
        <circle cx="${bf[0]}" cy="${bf[1]}" r="13" fill="#ed5700" stroke="#f3e6d6" stroke-width="4"/>
        <text x="${bf[0]}" y="${bf[1] - 146}" text-anchor="middle" font-family="JetBrains Mono" font-size="16" letter-spacing="1.5" fill="#c14700">BLACK FRIDAY 2017</text>
        <text class="pr-bf-n" x="${bf[0]}" y="${bf[1] - 104}" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="30" fill="#231b16">7.544 pedidos</text></g>`;

    const { tl, corte, cortes } = P.timeline();
    P.cabecera(el)(tl);
    tl.from($('h2 .linea > span'), { yPercent: 110, duration: 1.2, ease: 'expo.out' }, 0.25)
      .from($('.pr-grilla'), { opacity: 0, duration: 0.8 }, 0.5)
      .to('#pr-clip-r', { attr: { width: X1 - X0 + 60 }, duration: 2.6, ease: 'power2.inOut' }, 0.7)
      .to($('.pr-punta'), { duration: 2.6, ease: 'power2.inOut', motionPath: { path: $('.pr-linea'), align: $('.pr-linea'), alignOrigin: [0.5, 0.5] } }, 0.7)
      .from($('.pr-bf'), { opacity: 0, y: 20, duration: 0.8, ease: 'back.out(2)' }, 2.1)
      .from($('.pr-meseta'), { opacity: 0, duration: 0.9 }, 2.7)
      .from($('.pr-meseta rect'), { scaleX: 0, transformOrigin: '0% 50%', duration: 1, ease: 'power3.inOut' }, 2.7);
    corte();

    // Paso 2 · la misión
    tl.to([$('.grafico')], { opacity: 0.13, filter: 'blur(3px)', duration: 0.9, ease: 'power2.out' })
      .to($('h2'), { opacity: 0.25, duration: 0.6 }, '<')
      .from($('.mision .k'), { opacity: 0, x: -20, duration: 0.6 }, '<0.2')
      .from($$('.mision h3 .linea > span'), { yPercent: 110, duration: 1.1, stagger: 0.12 }, '<0.1')
      .from($$('.mision .chip'), { opacity: 0, y: 24, scale: 0.9, stagger: 0.12, duration: 0.8, ease: 'back.out(2)' }, '<0.5');
    corte();
    return P.porTimeline(tl, cortes);
  },
});
