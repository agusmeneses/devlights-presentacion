# Olist Analytics Cloud Platform · Presentación Grupo 10

Presentación del trabajo final del **Bootcamp 5.0 Data & Cloud (Devlights × AWS)**.
Es una página web con animaciones (GSAP) que funciona online, offline y abriendo el archivo con doble clic.

- **Verla online:** <https://devlights-presentacion.prisma-dev.workers.dev>
- **Repositorio de la presentación:** [agusmeneses/devlights-presentacion](https://github.com/agusmeneses/devlights-presentacion)
- **Proyecto principal:** [extefano/tpi-bootcamp-devlight-5.0](https://github.com/extefano/tpi-bootcamp-devlight-5.0)

## Presentar

Abrí el link (o `web/index.html` con doble clic), apretá `F` para pantalla completa y avanzá con `→`.

| Tecla | Acción |
|---|---|
| `→` `Espacio` `Enter` / clic | Siguiente. Si algo se está animando, lo completa |
| `←` / clic derecho | Anterior |
| `F` | Pantalla completa |
| `N` | Notas del orador + reloj (se pone naranja pasados los 4:45) |
| `R` | Reinicia el reloj |
| `B` | Pantalla en negro |
| `1` … `6` | Saltar a una diapositiva |
| `H` | Ayuda con los atajos |

La URL guarda dónde estás: `#4.7` es la diapositiva 4, paso 7. Sirve para mandar un link directo a una parte.

## Guion

| # | Diapositiva | Pasos | Quién |
|---|---|---|---|
| 1 | Portada (logos Devlights × AWS, mini arquitectura) | 1 | Bloque 1 |
| 2 | La base OLTP: 99.441 pedidos, R$ 15,8 M, 11 tablas en Supabase | 2 | Bloque 1 |
| 3 | 2017 creció, 2018 se frenó + la misión | 2 | Bloque 1 |
| 4 | Arquitectura: la cámara recorre el diagrama oficial → Medallion → entra en Gold (esquema OLTP → constelación → enriquecimientos) → consumo → sostenible → CI/CD | 12 | Estefano / Agustín / Estefano |
| 5 | "Ahora, en vivo": pasamos al dashboard y al asistente IA | 1 | Bloques 3 y 4 (demo) |
| 6 | Gracias + equipo | 1 | Cierre |

El texto de cada paso está en las notas del orador (`N`).

## Editar

No hace falta instalar nada para editar textos: se cambian los archivos y se recarga la página.

| Qué | Dónde |
|---|---|
| Textos de cada diapositiva | `web/index.html` (cada `<section class="slide">` es una diapositiva) |
| Notas del orador | `notas: [...]` al principio de cada `web/js/slides/*.js` |
| Pasos de la arquitectura (encuadres, textos, chips, flujos) | `PASOS` en `web/js/slides/arquitectura.js` |
| Tablas de la constelación Gold | `OLTP`, `GOLD` y `LAZOS` en `web/js/slides/arquitectura.js` |
| Animaciones de cada diapositiva | `construir()` en cada `web/js/slides/*.js` |
| Colores y tipografías | `web/css/presentacion.css` (variables en `:root`) |
| Navegación, transiciones, notas | `web/js/motor.js` |

### Actualizar el diagrama de arquitectura

La diapositiva 4 usa el diagrama oficial **tal cual** (`docs/arquitectura/propuesta-b-completo.svg` del repo del proyecto).
Si cambia:

1. Copiá el SVG nuevo a `diagrama/propuesta-b-completo.svg` (y los íconos nuevos a `web/img/diagrama/`).
2. Corré `npm run diagrama` (requiere [Node.js](https://nodejs.org/) 20+). Lo vuelve a insertar en `web/index.html`.
3. Si agregaste nodos o flechas, sumalos a los `foco`/`flujos` de `PASOS` por su id (sin el prefijo `dg-`).

El minimapa usa la exportación PNG (`web/img/mapa-diagrama.jpg`); conviene regenerarla también.

## Publicar

**Automático:** cada push a `main` dispara el workflow de **GitHub Actions** (`.github/workflows/publicar.yml`) y actualiza sola la versión online en Cloudflare Workers en ~30 segundos. Podés ver el estado en la pestaña **Actions** del repo.

**Manual** (solo si hace falta):

```bash
npm install
npx wrangler login     # una sola vez, con la cuenta de Cloudflare que tiene el proyecto
npm run publicar
```

Para verla local con servidor: `npm run servir` → <http://localhost:5190>.

## Estructura

```
web/                     lo que se publica
  index.html             las 6 diapositivas (+ el diagrama oficial insertado)
  css/presentacion.css   estilos · css/fuentes.css tipografías embebidas (generado)
  js/motor.js            navegación, transiciones, notas, reloj
  js/slides/*.js         animación de cada diapositiva
  img/                   logos, íconos del diagrama, QR del dashboard
  vendor/                GSAP 3.12.5 (local, funciona sin internet)
diagrama/                SVG oficial de la arquitectura (fuente)
scripts/                 insertar-diagrama.mjs · fuentes.mjs · servir.mjs
.github/workflows/       deploy automático a Cloudflare en cada push a main
wrangler.jsonc           configuración de Cloudflare Workers
```

Tipografías: Poppins y JetBrains Mono (licencia SIL OFL, en `web/fonts/`). Logos de Devlights y AWS propiedad de sus respectivas marcas.
