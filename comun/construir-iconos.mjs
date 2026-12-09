/* =========================================================
   Genera comun/iconos.js con SOLO los íconos Lucide que usan los
   OVAs del formato nuevo, los pilotos y las plantillas
   (licencia ISC, ver LICENCIA-LUCIDE.txt).

   Uso:
     node comun/construir-iconos.mjs <carpeta icons de lucide-static>
   Ejemplo (fuera del repositorio, para no subir el paquete):
     npm pack lucide-static@1.75.0 && tar -xzf lucide-static-1.75.0.tgz
     node <repo>/comun/construir-iconos.mjs package/icons

   Revisa piloto/, _plantillas/ y las carpetas de tecnico/ y tecnologo/
   cuyo index.html carga comun/iconos.js: los OVAs del formato anterior
   no usan estos íconos.

   Cómo se usan en un OVA:
     HTML:  <i class="ico" data-icono="rocket"></i>
     JS:    icono('star')            → '<svg class="ico">…</svg>'
            I('star') en el código de cada piloto (atajo de icono)
            { icono: 'bus' } dentro de los datos de un piloto
            // iconos-usados: a b c   (para nombres guardados en mapas o listas)
   ========================================================= */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = dirname(AQUI);
const LUCIDE = process.argv[2];
if (!LUCIDE || !existsSync(LUCIDE)) {
  console.error("Indica la carpeta icons de lucide-static: node comun/construir-iconos.mjs <ruta>");
  process.exit(1);
}

// 1. Buscar los íconos usados (index.html y .js)
const archivos = [];
const SALTAR = new Set(["node_modules", "figura", "img", "_capturas", ".git"]);
function juntar(dir) {
  for (const n of readdirSync(dir)) {
    const ruta = join(dir, n);
    if (SALTAR.has(n)) continue;
    if (statSync(ruta).isDirectory()) juntar(ruta);
    else if (/\.(html|js)$/.test(n)) archivos.push(ruta);
  }
}
for (const d of ["piloto", "_plantillas"]) if (existsSync(join(RAIZ, d))) juntar(join(RAIZ, d));
// En tecnico/ y tecnologo/, solo las carpetas de OVA que cargan comun/iconos.js
function buscarOvas(dir) {
  if (!existsSync(dir)) return;
  const index = join(dir, "index.html");
  if (existsSync(index) && readFileSync(index, "utf8").includes("comun/iconos.js")) return juntar(dir);
  for (const n of readdirSync(dir)) {
    const ruta = join(dir, n);
    if (!SALTAR.has(n) && statSync(ruta).isDirectory()) buscarOvas(ruta);
  }
}
buscarOvas(join(RAIZ, "tecnico"));
buscarOvas(join(RAIZ, "tecnologo"));
const usados = new Set();
for (const a of archivos) {
  const txt = readFileSync(a, "utf8");
  for (const m of txt.matchAll(/data-icono="([a-z0-9-]+)"/g)) usados.add(m[1]);
  for (const m of txt.matchAll(/\b(?:I|icono)\(\s*'([a-z0-9-]+)'/g)) usados.add(m[1]);
  // Íconos guardados en datos: { icono: 'bus' }
  for (const m of txt.matchAll(/\bicono:\s*'([a-z0-9-]+)'/g)) usados.add(m[1]);
  // Íconos guardados en mapas o listas: se declaran en un comentario «iconos-usados: a b c»
  for (const m of txt.matchAll(/iconos-usados:\s*([a-z0-9 -]+)/g)) m[1].trim().split(/\s+/).forEach((n) => usados.add(n));
}

// 2. Leer cada SVG y quedarse con su contenido
const faltan = [];
const simbolos = [...usados].sort().map((n) => {
  const ruta = join(LUCIDE, `${n}.svg`);
  if (!existsSync(ruta)) { faltan.push(n); return ""; }
  const svg = readFileSync(ruta, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const cuerpo = svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/\s*\n\s*/g, "");
  return `<symbol id="i-${n}" viewBox="0 0 24 24">${cuerpo}</symbol>`;
});
if (faltan.length) { console.error("No existen en Lucide:", faltan.join(", ")); process.exit(1); }

const salida = `/* Íconos Lucide (ISC, ver LICENCIA-LUCIDE.txt). Archivo generado por construir-iconos.mjs: no editar a mano.
   ${usados.size} íconos: ${[...usados].sort().join(", ")} */
(() => {
    'use strict';
    const SPRITE = ${JSON.stringify(`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">${simbolos.join("")}</svg>`)};
    const ESTILO = '.ico{width:1em;height:1em;display:inline-block;vertical-align:-.14em;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;overflow:visible}';
    /** Devuelve el SVG de un ícono para usar dentro de HTML generado por código. */
    window.icono = (nombre, clase = '') => '<svg class="ico' + (clase ? ' ' + clase : '') + '" aria-hidden="true" focusable="false"><use href="#i-' + nombre + '"></use></svg>';
    const estilo = document.createElement('style'); estilo.textContent = ESTILO; document.head.appendChild(estilo);
    document.body.insertAdjacentHTML('afterbegin', SPRITE);
    // Reemplaza los marcadores <i data-icono="..."> del HTML
    document.querySelectorAll('i[data-icono]').forEach((el) => {
        const clase = el.className.replace(/\\bico\\b/, '').trim();
        el.outerHTML = window.icono(el.dataset.icono, clase);
    });
})();
`;
writeFileSync(join(AQUI, "iconos.js"), salida);
const lic = join(LUCIDE, "..", "LICENSE");
if (existsSync(lic)) writeFileSync(join(AQUI, "LICENCIA-LUCIDE.txt"), readFileSync(lic, "utf8"));
console.log(`iconos.js · ${usados.size} íconos de ${archivos.length} archivos (${relative(RAIZ, AQUI)})`);
