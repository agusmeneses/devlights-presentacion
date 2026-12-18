// Inserta el diagrama oficial (diagrama/propuesta-b-completo.svg) dentro de web/index.html,
// entre las marcas <!-- DIAGRAMA:INICIO --> y <!-- DIAGRAMA:FIN -->.
//
// Uso: npm run diagrama   (correrlo cada vez que se actualiza el SVG oficial)
//
// Qué hace con el SVG para poder animarlo:
//   - prefija todos los id con "dg-" (y sus referencias url(#...) / href="#...")
//   - limita su CSS interno a #dg, para que no choque con el de la presentación
//   - apunta los íconos a web/img/diagrama/ y quita los @font-face (la página ya carga Poppins)
//   - envuelve el contenido en <g id="dg-contenido"> (lo reutiliza el minimapa con <use>)
//   - extiende el fondo arena y quita el recorte, para que la cámara pueda salir del lienzo
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const raiz = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const origen = path.join(raiz, 'diagrama', 'propuesta-b-completo.svg');
const destino = path.join(raiz, 'web', 'index.html');

let svg = fs.readFileSync(origen, 'utf8');
svg = svg.replace(/<\?xml[^>]*>/, '');
svg = svg.replace(/<!--[\s\S]*?-->/g, '');
svg = svg.replace(/@font-face\s*\{[^}]*\}/g, '');
svg = svg.replace(/href="assets\//g, 'href="img/diagrama/');
svg = svg.replace(/(\s)id="([^"]+)"/g, '$1id="dg-$2"');
svg = svg.replace(/url\(#([^)]+)\)/g, 'url(#dg-$1)');
svg = svg.replace(/href="#([^"]+)"/g, 'href="#dg-$1"');
svg = svg.replace(/<style>([\s\S]*?)<\/style>/, (_, css) =>
  '<style>' + css.replace(/([^{}]+)\{/g, (_m, sel) =>
    sel.split(',').map(s => '#dg ' + s.trim()).join(', ') + ' {') + '</style>');
svg = svg.replace(/<svg([^>]*)>/, (_, attrs) => {
  attrs = attrs.replace(/\s(width|height)="[^"]*"/g, '');
  return `<svg id="dg"${attrs} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Diagrama de arquitectura de Olist Analytics Cloud Platform">`;
});
svg = svg.replace('</defs>', '</defs>\n<g id="dg-contenido">');
svg = svg.replace(/<\/svg>\s*$/, '</g>\n</svg>');
svg = svg.replace(/id="dg-capa-fondo"\s+clip-path="url\(#dg-lienzo\)"/, 'id="dg-capa-fondo"');
svg = svg.replace(/<rect id="dg-fondo-arena"[^>]*\/>/, '<rect id="dg-fondo-arena" x="-900" y="-700" width="2600" height="2100" fill="#c9996d"/>');
svg = svg.split('\n').map(l => l.trimEnd()).filter(l => l.trim() !== '').join('\n');

let html = fs.readFileSync(destino, 'utf8');
const marca = /(<!-- DIAGRAMA:INICIO[^>]*-->)[\s\S]*?(<!-- DIAGRAMA:FIN -->)/;
if (!marca.test(html)) {
  console.error('No encontré las marcas DIAGRAMA:INICIO / DIAGRAMA:FIN en web/index.html');
  process.exit(1);
}
html = html.replace(marca, (_, a, b) => `${a}\n${svg.trim()}\n${b}`);
fs.writeFileSync(destino, html);
console.log('Diagrama insertado en web/index.html');
