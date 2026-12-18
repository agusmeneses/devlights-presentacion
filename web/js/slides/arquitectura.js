/* =====================================================================
   4 · Arquitectura y ETL
   Una cámara recorre el diagrama oficial (propuesta-b-completo.svg) y
   encuadra, paso a paso, la parte de la que se está hablando. Lo que no
   está en foco se apaga; por las flechas activas viajan los datos.
   Al llegar a Gold, la cámara "entra" en la capa y aparece la constelación.
   ===================================================================== */
(function () {
  const ESCALA_NODOS = 'translate(17.97 22.15) scale(0.9196)'; // la misma que usan las capas del SVG oficial

  // ---------- Pasos (qué se encuadra, qué se enciende y qué se dice) ----------
  const PASOS = [
    null,
    { n: '00', titulo: 'Plataforma\nend-to-end', texto: 'Del OLTP en Supabase a tableros e IA, todo en AWS.', chips: ['Supabase → AWS', 'us-east-2'],
      marco: 'todo', foco: null, flujos: 'todos',
      notas: { quien: 'Estefano', texto: 'Implementamos una plataforma end-to-end en AWS.', resumen: 'Extracción' } },
    { n: '01', titulo: 'Extracción', texto: 'EventBridge programa una Lambda en Python que extrae los datos y los guarda en S3.', chips: ['Solo lectura', 'Comprimidos'],
      marco: ['caja-olist', 'nodo-supabase', 'nodo-lambda', 'nodo-eventbridge', 'nodo-s3'],
      foco: ['nodo-supabase', 'caja-olist', 'nodo-olist', 'nodo-lambda', 'nodo-eventbridge', 'nodo-s3', 'flecha-supabase-lambda', 'flecha-eventbridge-lambda', 'flecha-lambda-s3'],
      flujos: ['flecha-supabase-lambda', 'flecha-eventbridge-lambda', 'flecha-lambda-s3'],
      notas: { quien: 'Estefano', texto: 'Desde Supabase, EventBridge deja programada una AWS Lambda en Python (en pausa, porque es un dataset histórico) que extrae los datos con un usuario de solo lectura y los guarda comprimidos en un Data Lake en Amazon S3.', resumen: 'Orquestación' } },
    { n: '02', titulo: 'Orquestación', texto: 'Systems Manager ejecuta el orquestador en la EC2 y SNS avisa el resultado.', chips: ['Sin SSH', 'Aviso por email'],
      marco: ['nodo-lambda', 'nodo-ssm', 'nodo-sns', 'nodo-orchestrator'],
      foco: ['nodo-lambda', 'nodo-ssm', 'nodo-sns', 'nodo-orchestrator', 'nodo-ec2', 'caja-ec2', 'flecha-lambda-ssm', 'flecha-ssm-orchestrator', 'flecha-ec2-sns'],
      flujos: ['flecha-lambda-ssm', 'flecha-ssm-orchestrator', 'flecha-ec2-sns'],
      notas: { quien: 'Estefano', texto: 'A través de Systems Manager se ejecuta el orquestador en la EC2, que avisa el resultado por SNS.', resumen: 'Medallion: Bronze' } },
    { n: '03', titulo: 'ETL Medallion', texto: 'Python sobre PostgreSQL en Docker Compose. Bronze guarda los datos crudos.', chips: ['Bronze · crudo'],
      marco: ['caja-medallion', 'nodo-orchestrator', 'nodo-ec2'],
      foco: ['caja-ec2', 'nodo-ec2', 'caja-medallion', 'nodo-orchestrator', 'nodo-load', 'nodo-bronze', 'flecha-paso-0-1', 'flecha-paso-1-2'],
      flujos: ['flecha-paso-0-1', 'flecha-paso-1-2'], brillo: 'bronze',
      notas: { quien: 'Estefano', texto: 'En la EC2, con Docker Compose, corre nuestro ETL en Python sobre Postgres, siguiendo la arquitectura Medallion: se traen los datos crudos y se almacenan en Bronze…', resumen: 'Silver' } },
    { n: '03', titulo: 'ETL Medallion', texto: 'Silver: los datos se limpian y se guardan listos para modelar.', chips: ['Bronze · crudo', 'Silver · limpio'],
      marco: ['caja-medallion', 'nodo-orchestrator', 'nodo-ec2'],
      foco: ['caja-ec2', 'nodo-ec2', 'caja-medallion', 'nodo-orchestrator', 'nodo-load', 'nodo-bronze', 'nodo-cleaning', 'nodo-silver', 'flecha-paso-0-1', 'flecha-paso-1-2', 'flecha-paso-2-3'],
      flujos: ['flecha-paso-1-2', 'flecha-paso-2-3'], brillo: 'silver',
      notas: { quien: 'Estefano', texto: '…estos se limpian y se guardan en Silver…', resumen: 'Gold' } },
    { n: '03', titulo: 'ETL Medallion', texto: 'Gold: los datos transformados, listos para la analítica.', chips: ['Bronze · crudo', 'Silver · limpio', 'Gold · analítica'],
      marco: ['nodo-cleaning', 'nodo-silver', 'nodo-transform', 'nodo-gold'],
      foco: ['caja-ec2', 'nodo-ec2', 'caja-medallion', 'nodo-load', 'nodo-bronze', 'nodo-cleaning', 'nodo-silver', 'nodo-transform', 'nodo-gold', 'flecha-paso-0-1', 'flecha-paso-1-2', 'flecha-paso-2-3', 'flecha-paso-3-gold'],
      flujos: ['flecha-paso-2-3', 'flecha-paso-3-gold'], brillo: 'gold',
      notas: { quien: 'Estefano', texto: '…y por último se transforman, listos para analítica, en Gold.', resumen: 'Entramos en Gold: el esquema OLTP' } },
    { capa: 'oltp', notas: { quien: 'Estefano', texto: 'Entramos en Gold. Partimos del esquema operativo de Olist: 11 tablas pensadas para operar, no para analizar.', resumen: 'Se transforma en la constelación' } },
    { capa: 'gold', notas: { quien: 'Estefano', texto: 'En Gold construimos un modelo en constelación Kimball de 2 hechos (hecho_pedidos y hecho_items_pedido) y 6 dimensiones planas.', resumen: 'Los enriquecimientos' } },
    { capa: 'enr', notas: { quien: 'Estefano', texto: 'Y lo enriquecimos con campos listos para responder preguntas: si el cliente es recurrente, si su primera compra llegó tarde, los días de demora, si el pedido es multi-vendedor…', resumen: 'Consumo: Metabase, Streamlit y Bedrock' } },
    { n: '04', titulo: 'Consumo', texto: 'Metabase y el portal Streamlit con Amazon Bedrock, detrás de Caddy con HTTPS.', chips: ['CloudWatch monitorea'],
      marco: ['nodo-gold', 'caja-portal', 'nodo-caddy', 'nodo-users', 'nodo-bedrock', 'nodo-cloudwatch'],
      foco: ['nodo-gold', 'caja-portal', 'nodo-metabase', 'nodo-portal', 'nodo-caddy', 'nodo-users', 'nodo-bedrock', 'nodo-cloudwatch', 'flecha-gold-portal', 'flecha-portal-caddy', 'flecha-caddy-users', 'flecha-portal-bedrock', 'flecha-bedrock-cloudwatch', 'security-group'],
      flujos: ['flecha-gold-portal', 'flecha-portal-caddy', 'flecha-caddy-users', 'flecha-portal-bedrock', 'flecha-bedrock-cloudwatch'],
      notas: { quien: 'Estefano', texto: 'Sobre eso servimos Metabase y nuestro portal Streamlit con Amazon Bedrock, monitoreados en CloudWatch.', resumen: 'Sostenible' } },
    { n: '05', titulo: 'Sostenible', texto: 'Carga incremental con CDC y snapshots en S3 que se borran a los 7 días.', chips: ['CDC incremental', 'S3 · 7 días', 'Capa gratuita'],
      marco: ['caja-olist', 'nodo-lambda', 'nodo-s3', 'nodo-orchestrator'],
      foco: ['caja-olist', 'nodo-olist', 'nodo-supabase', 'nodo-lambda', 'nodo-s3', 'nodo-orchestrator', 'flecha-supabase-lambda', 'flecha-lambda-s3', 'flecha-s3-ec2', 'flecha-ec2-s3'],
      flujos: ['flecha-supabase-lambda', 'flecha-lambda-s3', 'flecha-s3-ec2', 'flecha-ec2-s3'], extras: 'sostenible',
      notas: { quien: 'Agustín', texto: 'Para hacerlo sostenible, implementamos extracción y carga incremental mediante Change Data Capture, y un ciclo de vida en S3 que elimina los snapshots a los 7 días, para mantenernos dentro de los límites gratuitos.', resumen: 'CI/CD' } },
    { n: '06', titulo: 'CI/CD', texto: 'Cada push corre pytest, se autentica en AWS con OIDC y despliega en la EC2 vía SSM.', chips: ['pytest', 'OIDC · sin claves fijas', 'SSM'],
      marco: ['capa-deployment', 'caja-portal'],
      foco: ['capa-deployment', 'flecha-actions-ec2', 'caja-portal', 'caja-ec2', 'monitor'],
      flujos: ['flecha-dev-github', 'flecha-github-actions', 'flecha-actions-ec2'], extras: 'cicd',
      notas: { quien: 'Estefano', texto: 'Todo el código pasa por CI/CD en GitHub Actions: corre pytest, se autentica en AWS con OIDC sin claves fijas y despliega en la EC2 vía SSM.' } },
  ];

  // ---------- Tablas para la constelación ----------
  const OLTP = [
    { id: 'orders', n: '99.441', c: ['order_id', 'customer_id', 'order_status', 'order_purchase_timestamp'], x: 330, y: 300, va: 'hecho_pedidos' },
    { id: 'order_items', n: '112.650', c: ['order_id', 'order_item_id', 'product_id', 'seller_id', 'price'], x: 760, y: 300, va: 'hecho_items_pedido' },
    { id: 'order_payments', n: '103.886', c: ['order_id', 'payment_type', 'payment_installments', 'payment_value'], x: 1180, y: 300, va: 'dim_metodo_pago' },
    { id: 'order_reviews', n: '105.759', c: ['review_id', 'order_id', 'review_score', 'review_comment_message'], x: 1600, y: 300, va: 'hecho_pedidos' },
    { id: 'customers', n: '99.441', c: ['customer_id', 'customer_unique_id', 'customer_city', 'customer_state'], x: 330, y: 600, va: 'dim_cliente' },
    { id: 'geolocation', n: '1.000.163', c: ['geolocation_zip_code_prefix', 'geolocation_lat', 'geolocation_lng', 'geolocation_state'], x: 790, y: 600, va: 'dim_cliente' },
    { id: 'products', n: '32.951', c: ['product_id', 'product_category_name', 'product_weight_g', 'product_photos_qty'], x: 1210, y: 600, va: 'dim_producto' },
    { id: 'sellers', n: '3.095', c: ['seller_id', 'seller_zip_code_prefix', 'seller_city', 'seller_state'], x: 1610, y: 600, va: 'dim_vendedor' },
    { id: 'product_category_name_translations', n: '71', c: ['product_category_name', 'product_category_name_english'], x: 470, y: 880, va: 'dim_producto' },
    { id: 'marketing_qualified_leads', n: '8.000', c: ['mql_id', 'first_contact_date', 'origin'], x: 1010, y: 880, va: null },
    { id: 'closed_deals', n: '842', c: ['mql_id', 'seller_id', 'business_segment'], x: 1480, y: 880, va: null },
  ];
  const E = s => ({ t: s, e: 1 });
  const GOLD = [
    { id: 'hecho_pedidos', tipo: 'hecho', x: 600, y: 600, c: ['id_pedido', '+ 4 claves foráneas', 'valor_productos · total_flete', 'puntaje_resena_promedio', E('es_resena_negativa'), E('dias_transito_correo'), E('dias_demora'), E('es_entrega_tardia'), E('es_multivendedor'), E('es_primer_pedido')] },
    { id: 'hecho_items_pedido', tipo: 'hecho', x: 1320, y: 600, c: ['id_pedido · id_item_pedido', '+ 5 claves foráneas', 'precio · valor_flete', 'valor_total_item', E('ratio_flete'), E('despacho_en_termino')] },
    { id: 'dim_cliente', tipo: 'dim', x: 960, y: 262, c: ['id_cliente_unico · region', 'primera_compra_fecha', E('es_cliente_recurrente'), E('elegible_recompra'), E('primera_compra_fue_tardia'), E('uso_voucher_primera_compra'), E('categoria_primera_compra')] },
    { id: 'dim_estado_pedido', tipo: 'dim', x: 960, y: 600, c: ['estado_pedido', 'es_entregado', E('es_venta_valida')] },
    { id: 'dim_fecha', tipo: 'dim', x: 960, y: 890, c: ['fecha · anio_mes', 'anio · trimestre · mes', E('es_mes_completo')] },
    { id: 'dim_metodo_pago', tipo: 'dim', x: 205, y: 600, c: ['metodo_pago', E('rango_cuotas')] },
    { id: 'dim_vendedor', tipo: 'dim', x: 1715, y: 390, c: ['id_vendedor', 'estado · region'] },
    { id: 'dim_producto', tipo: 'dim', x: 1715, y: 810, c: ['id_producto', 'categoria · peso_g'] },
  ];
  const LAZOS = [
    ['hecho_pedidos', 'dim_cliente'], ['hecho_pedidos', 'dim_estado_pedido'], ['hecho_pedidos', 'dim_fecha'], ['hecho_pedidos', 'dim_metodo_pago'],
    ['hecho_items_pedido', 'dim_cliente'], ['hecho_items_pedido', 'dim_estado_pedido'], ['hecho_items_pedido', 'dim_fecha'], ['hecho_items_pedido', 'dim_vendedor'], ['hecho_items_pedido', 'dim_producto'],
  ];

  P.slide({
    selector: '#s-arquitectura',
    titulo: 'Arquitectura y ETL',
    notas: PASOS.slice(1).map(p => p.notas),
    construir(el) {
      const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
      const NS = 'http://www.w3.org/2000/svg';
      const svg = $('#dg');
      const g = id => svg.querySelector('#dg-' + id);
      const contenido = $('#dg-contenido');
      const A = 1200 / 860; // proporción de la ventana

      // ---------- elementos que se pueden apagar ----------
      const apagables = [
        ...$$('#dg-capa-contenedores > *'), ...$$('#dg-capa-flechas > g'), ...$$('#dg-capa-nodos > g'), ...$$('#dg-capa-deployment > *'),
      ];
      apagables.forEach(e => e.classList.add('dg-dim'));
      const resolver = ids => {
        const s = new Set();
        (ids || []).forEach(id => {
          const e = g(id); if (!e) return;
          if (id === 'capa-deployment') [...e.children].forEach(c => s.add(c)); else s.add(e);
        });
        return s;
      };

      // ---------- flujo de datos sobre cada flecha ----------
      const flechas = {};
      $$('#dg-capa-flechas > g, #dg-capa-deployment > g[id^="dg-flecha"]').forEach(gr => {
        const p = gr.querySelector('path'); if (!p) return;
        const f = document.createElementNS(NS, 'path');
        f.setAttribute('d', p.getAttribute('d'));
        f.setAttribute('class', 'flujo-dg');
        const naranja = p.classList.contains('naranja');
        f.setAttribute('stroke', naranja ? '#ffffff' : '#ed5700');
        f.setAttribute('stroke-width', naranja ? 2.2 : 2.6);
        f.style.opacity = 0;
        gr.appendChild(f);
        flechas[gr.id.replace('dg-', '')] = { grupo: gr, path: p, flujo: f };
      });
      const paquetes = document.createElementNS(NS, 'g');
      contenido.appendChild(paquetes);
      let viajes = [];
      function encenderFlujos(lista, instantaneo) {
        const ids = lista === 'todos' ? Object.keys(flechas) : (lista || []);
        Object.entries(flechas).forEach(([id, f]) => gsap.to(f.flujo, { opacity: ids.includes(id) ? 0.95 : 0, duration: instantaneo ? 0 : 0.6 }));
        viajes.forEach(v => v.kill()); viajes = [];
        paquetes.innerHTML = '';
        if (lista === 'todos') return;
        ids.forEach((id, k) => {
          const f = flechas[id]; if (!f) return;
          const gp = document.createElementNS(NS, 'g');
          const tr = f.grupo.closest('[transform]');
          if (tr && tr !== svg) gp.setAttribute('transform', tr.getAttribute('transform'));
          const c = document.createElementNS(NS, 'circle');
          c.setAttribute('r', 3.4); c.setAttribute('fill', '#ed5700'); c.setAttribute('stroke', '#fff'); c.setAttribute('stroke-width', 1.2);
          gp.appendChild(c); paquetes.appendChild(gp);
          const largo = f.path.getTotalLength();
          viajes.push(gsap.timeline({ repeat: -1, delay: 0.3 + k * 0.25, repeatDelay: 0.35 })
            .fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.15 })
            .to(c, { duration: Math.max(0.7, largo / 70), ease: 'power1.inOut', motionPath: { path: f.path, align: f.path, alignOrigin: [0.5, 0.5] } }, 0)
            .to(c, { opacity: 0, duration: 0.15 }, '>-0.15'));
        });
      }

      // ---------- capa de extras (anillos de brillo, chips, snapshots) ----------
      const extrasN = document.createElementNS(NS, 'g'); extrasN.setAttribute('transform', ESCALA_NODOS);
      const extrasR = document.createElementNS(NS, 'g');
      contenido.appendChild(extrasN); contenido.appendChild(extrasR);
      const chipSVG = (padre, x, y, texto, { oscuro = true } = {}) => {
        const gg = document.createElementNS(NS, 'g'); gg.setAttribute('class', 'dg-chip');
        const w = texto.length * 4.35 + 14;
        gg.innerHTML = `<rect x="${x - w / 2}" y="${y - 7.5}" width="${w}" height="15" rx="7.5" fill="${oscuro ? '#231b16' : '#fbf5ee'}" stroke="#231b16" stroke-width=".8"/>
          <text x="${x}" y="${y + 2.4}" text-anchor="middle" font-family="JetBrains Mono" font-size="6.6" letter-spacing=".5" fill="${oscuro ? '#fbf5ee' : '#231b16'}">${texto}</text>`;
        padre.appendChild(gg); return gg;
      };
      const anillos = {
        bronze: { x: 430.5, y: 383, c: '#df9567' }, silver: { x: 533.4, y: 385, c: '#d8d5d5' }, gold: { x: 665.7, y: 383.6, c: '#f2d64b' },
      };
      Object.entries(anillos).forEach(([k, a]) => {
        const r = document.createElementNS(NS, 'g'); r.setAttribute('class', 'anillo'); r.style.opacity = 0;
        r.innerHTML = `<circle cx="${a.x}" cy="${a.y}" r="27" fill="${a.c}" fill-opacity=".22"/><circle class="onda" cx="${a.x}" cy="${a.y}" r="27" fill="none" stroke="${a.c}" stroke-width="2.4"/>`;
        extrasN.insertBefore(r, extrasN.firstChild);
        a.el = r;
        a.loop = gsap.fromTo(r.querySelector('.onda'), { attr: { r: 24 }, opacity: 1 }, { attr: { r: 40 }, opacity: 0, duration: 1.4, ease: 'power2.out', repeat: -1, paused: true });
      });
      // mover los anillos detrás de los íconos: van en la capa de contenedores
      const contenedores = g('capa-contenedores');
      Object.values(anillos).forEach(a => { const w = document.createElementNS(NS, 'g'); contenedores.appendChild(a.el); });

      // Sostenible: CDC sobre la extracción + snapshots que caducan a los 7 días
      const sost = document.createElementNS(NS, 'g'); sost.style.opacity = 0; extrasN.appendChild(sost);
      chipSVG(sost, 79.3, 252, 'CDC · INCREMENTAL');
      chipSVG(sost, 232, 348, 'LIFECYCLE · 7 DÍAS');
      const cinta = document.createElementNS(NS, 'g'); sost.appendChild(cinta);
      const dias = [];
      for (let i = 0; i < 8; i++) {
        const d = document.createElementNS(NS, 'g');
        d.innerHTML = `<rect x="-5" y="-6" width="10" height="12" rx="2" fill="#fbf5ee" stroke="#231b16" stroke-width=".8"/><path d="M-2.5 -2 H2.5 M-2.5 1 H2.5" stroke="#ed5700" stroke-width=".9"/>`;
        cinta.appendChild(d); dias.push(d);
      }
      const cintaLoop = gsap.timeline({ repeat: -1, paused: true });
      // 7 snapshots en fila sobre S3; entra uno nuevo por la derecha y el más viejo se borra
      const X0 = 198, PASO = 12.5, Y = 250;
      dias.forEach((d, i) => gsap.set(d, { x: X0 + i * PASO, y: Y, opacity: i < 7 ? 1 : 0 }));
      cintaLoop.to(dias.slice(0, 7), { x: `-=${PASO}`, duration: 0.6, ease: 'power2.inOut', delay: 0.6 })
        .to(dias[0], { opacity: 0, scale: 0.4, duration: 0.4 }, '<')
        .fromTo(dias[7], { x: X0 + 7 * PASO, opacity: 0, scale: 0.4 }, { x: X0 + 6 * PASO, opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' }, '<')
        .call(() => { const d = dias.shift(); dias.push(d); gsap.set(d, { x: X0 + 7 * PASO, opacity: 0, scale: 1 }); });
      // CI/CD: chips sobre la franja de despliegue (coordenadas sin escala)
      const cicd = document.createElementNS(NS, 'g'); cicd.style.opacity = 0; extrasR.appendChild(cicd);
      chipSVG(cicd, 374, 684, 'PYTEST ✓');
      chipSVG(cicd, 446, 652, 'OIDC · SIN CLAVES', { oscuro: false });
      const extras = { sostenible: [sost, cintaLoop], cicd: [cicd, null] };

      // ---------- cámara ----------
      const raiz = svg;
      function caja(ids) {
        if (ids === 'todo') return { x: -119, y: 0, w: 1006, h: 721 };
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        const inv = raiz.getScreenCTM().inverse();
        ids.forEach(id => {
          const e = g(id); if (!e) return;
          const b = e.getBBox(), m = inv.multiply(e.getScreenCTM());
          [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].forEach(([px, py]) => {
            const X = m.a * px + m.c * py + m.e, Y = m.b * px + m.d * py + m.f;
            x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
          });
        });
        let w = x1 - x0, h = y1 - y0;
        const pad = Math.max(w, h) * 0.12 + 10;
        w += pad * 2; h += pad * 2;
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        if (w / h > A) h = w / A; else w = h * A;
        // que el encuadre no se salga del lienzo del diagrama (768 × 721)
        let y = cy - h / 2;
        if (h <= 741) y = Math.min(Math.max(y, -10), 731 - h);
        return { x: cx - w / 2, y, w, h };
      }
      const vb = b => `${b.x.toFixed(2)} ${b.y.toFixed(2)} ${b.w.toFixed(2)} ${b.h.toFixed(2)}`;
      const vista = $('#mapa-vista');
      function pintarMapa() {
        const [x, y, w, h] = raiz.getAttribute('viewBox').split(/\s+/).map(Number);
        vista.setAttribute('x', x); vista.setAttribute('y', y); vista.setAttribute('width', w); vista.setAttribute('height', h);
      }
      const marcos = {};
      function marcoDe(k) {
        if (!marcos[k]) marcos[k] = caja(PASOS[k].marco);
        return marcos[k];
      }

      // ---------- nota al margen ----------
      const nota = $('.nota');
      const pintarNota = (p) => {
        nota.querySelector('.n').textContent = p.n;
        nota.querySelector('.titulo-n').textContent = p.titulo;
        nota.querySelector('.texto-n').textContent = p.texto;
        nota.querySelector('.chips').innerHTML = p.chips.map(c => `<span class="chip"><i></i>${c}</span>`).join('');
      };
      const nN = nota.querySelector('.n'), nT = nota.querySelector('.titulo-n'), nX = nota.querySelector('.texto-n'), nC = nota.querySelector('.chips');
      const entrarChips = (todos = true) => {
        const cs = [...nC.querySelectorAll('.chip')];
        gsap.fromTo(todos ? cs : cs.slice(-1), { y: 18, opacity: 0, scale: 0.8 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.07, ease: 'back.out(2)' });
      };
      function animarNota(tl, p, en) {
        tl.to([nN, nT, nX, nC], { yPercent: -60, opacity: 0, duration: 0.3, stagger: 0.03, ease: 'power2.in' }, en)
          .add(() => pintarNota(p))
          .fromTo([nN, nT], { yPercent: 105, opacity: 1 }, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'expo.out' })
          .fromTo(nX, { y: 24, opacity: 0, yPercent: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out' }, '<0.12')
          .set(nC, { yPercent: 0, opacity: 1 }, '<0.15')
          .add(() => entrarChips(true), '<');
      }

      // ---------- constelación ----------
      const capa = $('#constelacion');
      const cont = capa.querySelector('.tablas-c');
      const cielo = capa.querySelector('.cielo'), lazosG = capa.querySelector('.lazos');
      let estrellas = '';
      for (let i = 0; i < 170; i++) {
        const x = Math.random() * 1920, y = Math.random() * 1080, r = Math.random() * 1.7 + 0.4;
        estrellas += `<circle class="es" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff4d6" opacity="${(Math.random() * 0.5 + 0.15).toFixed(2)}"/>`;
      }
      cielo.innerHTML = estrellas;
      const tarjeta = (t, clase) => {
        const d = document.createElement('div');
        d.className = `tabla-c ${clase}`;
        d.style.left = t.x + 'px'; d.style.top = t.y + 'px';
        const filas = t.c.map(c => typeof c === 'string' ? `<div class="c">${c}</div>` : `<div class="c enr"><span class="mark"></span>${c.t}</div>`).join('');
        d.innerHTML = `<div class="h"><span>${t.id}</span>${t.n ? `<small>${t.n}</small>` : ''}</div>${filas}`;
        cont.appendChild(d);
        gsap.set(d, { xPercent: -50, yPercent: -50 });
        return d;
      };
      const tOltp = OLTP.map(t => ({ ...t, el: tarjeta(t, 'oltp') }));
      const tGold = GOLD.map(t => ({ ...t, el: tarjeta(t, t.tipo) }));
      tOltp.forEach((t, i) => { t.rot = [-2.5, 1.8, -1.2, 2.6, 1.4, -2.2, 2.1, -1.6, 1.1, -2.8, 2.4][i]; gsap.set(t.el, { rotation: t.rot }); });
      const centro = id => GOLD.find(t => t.id === id);
      lazosG.innerHTML = LAZOS.map(([a, b]) => {
        const A1 = centro(a), B1 = centro(b);
        return `<g class="lazo"><line x1="${A1.x}" y1="${A1.y}" x2="${B1.x}" y2="${B1.y}" stroke="#f2d64b" stroke-opacity=".5" stroke-width="2" pathLength="1"/>
          <line class="chispa" x1="${A1.x}" y1="${A1.y}" x2="${B1.x}" y2="${B1.y}" stroke="#fff4c4" stroke-width="3.5" stroke-linecap="round" pathLength="1" stroke-dasharray=".02 .98" opacity="0"/></g>`;
      }).join('');
      const lazos = [...lazosG.querySelectorAll('.lazo line:first-child')];
      const chispas = [...lazosG.querySelectorAll('.chispa')];
      const chispasLoop = gsap.fromTo(chispas, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: 'none', repeat: -1, stagger: { each: 0.25, repeat: -1 }, paused: true });
      const titilar = gsap.to(cielo.querySelectorAll('.es'), { opacity: () => Math.random() * 0.7 + 0.1, duration: () => Math.random() * 1.8 + 0.8, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: { each: 0.02, from: 'random' }, paused: true });
      const marcas = [...capa.querySelectorAll('.c.enr')];
      const sub = capa.querySelector('.sub-c'), ley1 = capa.querySelector('.ley-1'), ley2 = capa.querySelector('.ley-2'), pie1 = capa.querySelector('.pie-1');
      const noche = capa.querySelector('.noche'), arcosC = capa.querySelector('.arcos-c');
      const estrellaN = capa.querySelector('.estrella-n'), rayoN = capa.querySelector('.rayo-n'), haloN = capa.querySelector('.halo-n'), ondaN = capa.querySelector('.onda-n');
      const NUCLEO = { x: 960, y: 590 }; // donde se forma la estrella (coordenadas del lienzo)
      const textos = {
        oltp: { sub: 'esquema OLTP', ley1: '11 tablas operativas', pie: 'Esquema operativo · 11 tablas · 1,57 M registros' },
        gold: { sub: 'modelo en constelación', ley1: '2 hechos · 6 dimensiones', pie: 'Constelación Kimball · 2 hechos · 6 dimensiones · 9 relaciones' },
      };
      const pintarTextos = e => { const t = textos[e === 'oltp' ? 'oltp' : 'gold']; sub.textContent = t.sub; ley1.textContent = t.ley1; pie1.textContent = t.pie; };

      function capaEstado(e) {
        // e: 'oltp' | 'gold' | 'enr' (estado final, sin animación)
        const dia = e === 'oltp';
        capa.classList.toggle('dia', dia);
        gsap.set(noche, { opacity: dia ? 0 : 1 });
        gsap.set(arcosC, { opacity: dia ? 1 : 0 });
        gsap.set(cielo, { opacity: dia ? 0 : 1 });
        gsap.set(estrellaN, { visibility: 'hidden', scale: 0, rotation: 0, transformOrigin: '50% 50%' });
        gsap.set(ondaN, { opacity: 0, attr: { r: 40 } });
        tOltp.forEach(t => gsap.set(t.el, { opacity: dia ? 1 : 0, x: 0, y: 0, scale: 1, rotation: t.rot }));
        tGold.forEach(t => gsap.set(t.el, { opacity: dia ? 0 : 1, x: 0, y: 0, scale: 1 }));
        gsap.set(lazos, { strokeDasharray: '1 1', strokeDashoffset: dia ? 1 : 0 });
        gsap.set(chispas, { opacity: e === 'enr' ? 1 : 0 });
        gsap.set(marcas, { '--m': e === 'enr' ? 1 : 0, '--b': e === 'enr' ? 1 : 0, '--bs': e === 'enr' ? 1 : 0.4 });
        pintarTextos(e);
        gsap.set([sub, ley1, pie1], { opacity: 1, y: 0 });
        gsap.set(ley2, { opacity: e === 'enr' ? 1 : dia ? 0 : 0.25 });
      }

      // OLTP → estrella central → constelación
      function formarConstelacion(tl) {
        const hacia = t => ({ x: NUCLEO.x - t.x, y: NUCLEO.y - t.y });
        // 1. las 11 tablas operativas se juntan en el centro
        tl.to([sub, ley1, pie1], { opacity: 0, y: -10, duration: 0.35, ease: 'power2.in' }, 0);
        tOltp.forEach((t, i) => {
          const d = hacia(t);
          tl.to(t.el, { x: d.x, y: d.y, scale: 0.12, rotation: t.rot + (i % 2 ? 140 : -140), duration: 1.05, ease: 'power3.in' }, 0.05 + i * 0.045)
            .to(t.el, { opacity: 0, duration: 0.22, ease: 'power1.in' }, 0.05 + i * 0.045 + 0.85);
        });
        // 2. la estrella nace y crece con cada tabla que llega
        tl.set(estrellaN, { visibility: 'visible' }, 0.3)
          .fromTo(estrellaN, { scale: 0, rotation: -45 }, { scale: 0.45, rotation: 0, duration: 0.5, ease: 'back.out(2)' }, 0.3)
          .to(estrellaN, { scale: 1, rotation: 90, duration: 1.05, ease: 'power2.in' }, 0.8)
          .fromTo(haloN, { scale: 0.6, transformOrigin: '50% 50%' }, { scale: 1.25, duration: 1.05, ease: 'power2.in' }, 0.8)
        // 3. se hace de noche mientras se forma
          .to(arcosC, { opacity: 0, duration: 0.6 }, 0.25)
          .to(noche, { opacity: 1, duration: 0.8, ease: 'power2.in' }, 0.6)
          .add(() => capa.classList.remove('dia'), 0.95)
        // 4. destello: la estrella estalla y de ahí sale la constelación
          .to(estrellaN, { scale: 1.7, duration: 0.25, ease: 'power2.out' }, 1.85)
          .to(estrellaN, { scale: 0, rotation: 180, duration: 0.55, ease: 'power3.in' }, 2.1)
          .fromTo(ondaN, { attr: { r: 40 }, opacity: 1, strokeWidth: 6 }, { attr: { r: 1100 }, opacity: 0, strokeWidth: 1, duration: 1.4, ease: 'power2.out', immediateRender: false }, 1.95)
          .fromTo(cielo, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power1.out' }, 1.95)
          .set(estrellaN, { visibility: 'hidden' }, 2.65);
        tGold.forEach((t, i) => {
          const d = hacia(t);
          tl.fromTo(t.el, { x: d.x, y: d.y, scale: 0.1, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 1.2, ease: 'expo.out' }, 2.0 + i * 0.06);
        });
        tl.fromTo(lazos, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, stagger: 0.07, ease: 'power2.inOut' }, 2.45)
          .add(() => pintarTextos('gold'), 2.0)
          .fromTo([sub, ley1], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, immediateRender: false }, 2.05)
          .to(ley2, { opacity: 0.25, duration: 0.6 }, 2.3)
          .fromTo(pie1, { opacity: 0, y: 0 }, { opacity: 1, duration: 0.6, immediateRender: false }, 2.3);
      }

      function puntoGold() {
        const r = g('icono-gold').getBoundingClientRect(), s = el.getBoundingClientRect();
        return { x: (r.left + r.width / 2 - s.left) / P.escala, y: (r.top + r.height / 2 - s.top) / P.escala };
      }

      // ---------- estado ----------
      let actual = 0;
      let capaVisible = false;
      function brillo(cual, instantaneo) {
        Object.entries(anillos).forEach(([k, a]) => {
          const on = k === cual;
          gsap.to(a.el, { opacity: on ? 1 : 0, duration: instantaneo ? 0 : 0.6 });
          on ? a.loop.play() : a.loop.pause();
        });
      }
      function extrasEstado(cual, instantaneo) {
        Object.entries(extras).forEach(([k, [gEl, loop]]) => {
          const on = k === cual;
          gsap.to(gEl, { opacity: on ? 1 : 0, duration: instantaneo ? 0 : 0.6, delay: on && !instantaneo ? 0.9 : 0 });
          if (loop) on ? loop.play() : loop.pause();
        });
        if (cual === 'cicd' && !instantaneo) gsap.fromTo(cicd.children, { scale: 0.4, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, stagger: 0.2, delay: 1, ease: 'back.out(2.5)' });
      }
      function focoEstado(p) {
        const f = p.foco ? resolver(p.foco) : null;
        apagables.forEach(e => e.classList.toggle('apagado', !!f && !f.has(e)));
      }
      function ambienteCapa(on) {
        on ? (titilar.play(), chispasLoop.play()) : (titilar.pause(), chispasLoop.pause());
      }

      function ir(k, { instantaneo = false } = {}) {
        const prev = actual; actual = k;
        if (k === 0) {
          // estado vacío: todo el diagrama visible pero sin nota ni flujos
          gsap.set(raiz, { attr: { viewBox: vb(caja('todo')) } }); pintarMapa();
          apagables.forEach(e => e.classList.remove('apagado'));
          encenderFlujos([], true); brillo(null, true); extrasEstado(null, true);
          gsap.set(capa, { visibility: 'hidden', clipPath: 'circle(0px at 50% 50%)' }); capaVisible = false; ambienteCapa(false);
          gsap.set([nota, $('.mapa'), $('.ventana')], { opacity: 0 });
          return null;
        }
        const p = PASOS[k];
        const tl = gsap.timeline();
        if (prev === 0) {
          // entrada de la diapositiva
          P.cabecera(el)(tl);
          tl.fromTo($('.ventana'), { opacity: 0, scale: 0.94, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 1.2, ease: 'expo.out' }, 0.1)
            .fromTo($('.mapa'), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 1, ease: 'expo.out' }, 0.45)
            .set(nota, { opacity: 1 }, 0.5);
        }

        if (p.capa) {
          // ---- dentro de Gold ----
          if (instantaneo) {
            tl.progress(1);
            const gb = caja(['icono-gold']);
            gsap.set(raiz, { attr: { viewBox: vb({ x: gb.x + gb.w * 0.3, y: gb.y + gb.h * 0.3, w: gb.w * 0.4, h: gb.h * 0.4 }) } }); pintarMapa();
            focoEstado(PASOS[6]); brillo('gold', true); extrasEstado(null, true); encenderFlujos(['flecha-paso-3-gold'], true);
            pintarNota(PASOS[6]); gsap.set([nN, nT, nX, nC], { yPercent: 0, y: 0, opacity: 1 }); gsap.set(nota, { opacity: 1 });
            capaEstado(p.capa);
            gsap.set(capa, { visibility: 'visible', clipPath: 'circle(2300px at 50% 50%)' });
            ambienteCapa(true); capaVisible = true;
            return null;
          }
          const desdeDiagrama = !capaVisible;
          if (desdeDiagrama) {
            const pt = puntoGold();
            const gb = caja(['icono-gold']); const z = { x: gb.x + gb.w * 0.3, y: gb.y + gb.h * 0.3, w: gb.w * 0.4, h: gb.h * 0.4 };
            encenderFlujos(['flecha-paso-3-gold'], instantaneo);
            tl.to(raiz, { attr: { viewBox: vb(z) }, duration: 1.3, ease: 'power3.in', onUpdate: pintarMapa }, 0)
              .add(() => { capaEstado(p.capa); gsap.set(capa, { visibility: 'visible' }); ambienteCapa(true); }, 0.55)
              .fromTo(capa, { clipPath: `circle(0px at ${pt.x}px ${pt.y}px)` }, { clipPath: `circle(2300px at ${pt.x}px ${pt.y}px)`, duration: 1.2, ease: 'power3.inOut' }, 0.55)
              .from(capa.querySelector('.cab h3'), { yPercent: 60, opacity: 0, duration: 0.9 }, 1.2)
              .from(capa.querySelectorAll('.cab .leyenda > span:not(.ley-2), .pie span'), { opacity: 0, duration: 0.6, stagger: 0.08 }, 1.3);
            if (p.capa === 'oltp') tl.from(tOltp.map(t => t.el), { opacity: 0, scale: 0.7, y: 40, duration: 0.9, stagger: { each: 0.06, from: 'random' }, ease: 'back.out(1.6)' }, 1.15);
            capaVisible = true;
          }
          if (p.capa === 'gold' && prev === k - 1 && !desdeDiagrama) {
            // el esquema OLTP se funde en una estrella y de ella nace la constelación
            formarConstelacion(tl);
          } else if (p.capa === 'enr' && prev === k - 1) {
            tl.to(ley2, { opacity: 1, duration: 0.5 }, 0)
              .to(marcas, { '--m': 1, duration: 0.55, stagger: 0.09, ease: 'power3.out' }, 0.1)
              .to(marcas, { '--b': 1, '--bs': 1, duration: 0.5, stagger: 0.09, ease: 'back.out(3)' }, 0.25)
              .to(chispas, { opacity: 1, duration: 0.6 }, 0.4)
              .fromTo(tGold.filter(t => t.tipo === 'hecho').map(t => t.el), { boxShadow: '0 0 0 1px rgba(242,214,75,.2),0 0 60px -10px rgba(242,214,75,.35),0 20px 50px -20px #000' }, { boxShadow: '0 0 0 2px rgba(242,214,75,.55),0 0 110px -10px rgba(242,214,75,.6),0 20px 50px -20px #000', duration: 0.8, yoyo: true, repeat: 1 }, 0.3);
          } else if (!desdeDiagrama) {
            tl.add(() => capaEstado(p.capa), 0);
          }
          return tl;
        }

        // ---- sobre el diagrama ----
        const destino = marcoDe(k);
        if (capaVisible) {
          // salimos de Gold: la capa se cierra hacia el elefante dorado mientras la cámara se va
          const radio = { r: 2300 };
          tl.to(radio, {
            r: 0, duration: instantaneo ? 0 : 1.1, ease: 'power3.inOut',
            onUpdate() { const pt = puntoGold(); capa.style.clipPath = `circle(${radio.r}px at ${pt.x}px ${pt.y}px)`; },
          }, 0)
            .set(capa, { visibility: 'hidden' })
            .add(() => ambienteCapa(false));
          capaVisible = false;
        }
        focoEstado(p);
        encenderFlujos(p.flujos, instantaneo);
        brillo(p.brillo || null, instantaneo);
        extrasEstado(p.extras || null, instantaneo);
        tl.to(raiz, { attr: { viewBox: vb(destino) }, duration: instantaneo ? 0 : (prev === 0 ? 1.4 : 1.6), ease: 'power3.inOut', onUpdate: pintarMapa }, prev === 0 ? 0.2 : 0.05);
        const mismaNota = PASOS[prev] && PASOS[prev].titulo === p.titulo && PASOS[prev].n === p.n;
        if (instantaneo) {
          tl.progress(1);
          pintarNota(p);
          gsap.set([nN, nT, nX, nC], { yPercent: 0, y: 0, opacity: 1 });
          gsap.set(nota, { opacity: 1 });
          return null;
        }
        if (mismaNota) {
          // mismo bloque (Medallion): solo cambia el texto y se suma un chip
          tl.to(nX, { opacity: 0, y: -14, duration: 0.25 }, 0)
            .add(() => { pintarNota(p); entrarChips(false); })
            .fromTo(nX, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' });
        } else animarNota(tl, p, prev === 0 ? 0.4 : 0.1);
        return tl;
      }

      return {
        cantidad: PASOS.length - 1,
        ir,
        entrar() { Object.keys(marcos).forEach(k => delete marcos[k]); },
        salir() { encenderFlujos([], true); brillo(null, true); extrasEstado(null, true); ambienteCapa(false); },
      };
    },
  });
})();
