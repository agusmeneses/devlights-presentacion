// Genera web/css/fuentes.css con las tipografías embebidas en base64.
// Así la presentación también funciona abriendo web/index.html con doble clic
// (Chrome bloquea fuentes cargadas desde file://). Uso: node scripts/fuentes.mjs
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const raiz = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..', 'web');
const caras = [
  ['Poppins', 400, 'normal', 'poppins-latin-400-normal'], ['Poppins', 400, 'italic', 'poppins-latin-400-italic'],
  ['Poppins', 500, 'normal', 'poppins-latin-500-normal'], ['Poppins', 500, 'italic', 'poppins-latin-500-italic'],
  ['Poppins', 600, 'normal', 'poppins-latin-600-normal'], ['Poppins', 600, 'italic', 'poppins-latin-600-italic'],
  ['Poppins', 700, 'normal', 'poppins-latin-700-normal'],
  ['Poppins', 800, 'normal', 'poppins-latin-800-normal'], ['Poppins', 800, 'italic', 'poppins-latin-800-italic'],
  ['JetBrains Mono', 400, 'normal', 'jetbrains-mono-latin-400-normal'], ['JetBrains Mono', 500, 'normal', 'jetbrains-mono-latin-500-normal'],
];
const css = caras.map(([fam, w, s, f]) => {
  const b64 = fs.readFileSync(path.join(raiz, 'fonts', f + '.woff2')).toString('base64');
  return `@font-face{font-family:'${fam}';font-weight:${w};font-style:${s};font-display:block;src:url(data:font/woff2;base64,${b64}) format('woff2')}`;
}).join('\n');
fs.writeFileSync(path.join(raiz, 'css', 'fuentes.css'), '/* Generado por scripts/fuentes.mjs — no editar a mano */\n' + css + '\n');
console.log('web/css/fuentes.css generado');
