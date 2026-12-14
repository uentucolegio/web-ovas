#!/usr/bin/env node
/**
 * Validador de OVAs del repositorio institucional.
 *
 * Recorre el repo, encuentra cada OVA (carpeta con index.html) y verifica que
 * cumpla las reglas. Hay dos niveles de severidad:
 *
 *   ❌ ERRORES      → reglas obligatorias (estructura, Tailwind local, secciones,
 *                     footer, accesibilidad…). Si alguno falla, el script termina
 *                     con código 1 y GitHub Actions bloquea el Pull Request.
 *   ⚠️  ADVERTENCIAS → reglas de estilo/buenas prácticas (Nivel A, deterministas).
 *                     Se informan pero NO bloquean: el código de salida sigue
 *                     siendo 0. Sirven para orientar sin rechazar variaciones
 *                     legítimas del contenido de cada docente.
 *
 * Cada problema trae DOS partes pensadas para personal no técnico:
 *   - "Problema"      → qué está mal, en lenguaje claro.
 *   - "Cómo corregir" → la acción concreta para arreglarlo.
 * Además, al final se imprime un bloque "PARA CORREGIR CON UN AGENTE DE IA":
 * un texto por OVA, listo para copiar y pegar en un agente para que lo arregle.
 *
 * Reconoce los DOS formatos de OVA que conviven durante la migración:
 *   - Formato anterior: página con scroll y Tailwind horneado (tailwind.css).
 *   - Formato nuevo: diapositivas por familias; su index.html carga
 *     comun/motor.js y trae ova.js y ova.json (ver _plantillas/README.md).
 * Las reglas comunes (ruta, secciones, créditos, accesibilidad…) se aplican a
 * los dos; las de Tailwind solo al anterior y las de comun/ solo al nuevo.
 *
 * Uso local:   node scripts/validar-ova.mjs              (todo el repositorio)
 *              node scripts/validar-ova.mjs <carpeta>…    (solo esos OVAs o carpetas)
 * En CI:       lo ejecuta .github/workflows/validar.yml en cada Pull Request.
 *
 * No usa dependencias externas (solo módulos nativos de Node).
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const ROOT = process.cwd();

// --- Configuración de reglas ---------------------------------------------
const PROGRAMAS = ['tecnico', 'tecnologo']; // carpetas de programa permitidas
const SECCIONES = ['introduccion', 'objetivos', 'contenido', 'actividades', 'evaluacion', 'recursos', 'bibliografia'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;   // minúsculas, números y guiones
// "piloto" guarda los prototipos de cada familia, "_plantillas" las plantillas del formato
// nuevo y "comun" lo que comparten: no son OVAs, quedan fuera de la validación.
// "menu" es el menú de Moodle (OVA, guía y recursos): tampoco es un OVA, pero su guias.csv se revisa abajo.
const IGNORAR = new Set(['_template', '_plantillas', '_fuentes', '_capturas', 'comun', 'node_modules', 'scripts', '.git', '.github', 'piloto', 'menu']);
// Formato nuevo
const FAMILIAS = ['idiomas', 'laboratorio', 'pizarra', 'taller', 'sala'];
const CDN = /https?:\/\/(?:cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.tailwindcss\.com|code\.jquery\.com|ajax\.googleapis\.com)/i;
const MARCADOR = /\[\[[^\]]*\]\]/;         // lo que hay que reemplazar en las plantillas: [[…]]
const LIMITE_IMG_KB = 500;                 // desde aquí una imagen se considera pesada
const clavesOva = new Map();               // clave de progreso → OVA (deben ser únicas)
const formatoNuevo = new Map();            // OVA → true si está en el formato nuevo
const HORNEAR = 'npx tailwindcss@3.4.17 -o tailwind.css --content "./**/*.{html,js}" --minify';

// --- Utilidades -----------------------------------------------------------
// Cada problema es un objeto: { ova, nivel, que, arreglo }.
//   que     = qué está mal (lenguaje claro, para personal no técnico)
//   arreglo = cómo corregirlo (acción concreta / instrucción para el agente)
const problemas = [];
const err  = (ova, que, arreglo) => problemas.push({ ova, nivel: 'error', que, arreglo });
const warn = (ova, que, arreglo) => problemas.push({ ova, nivel: 'aviso', que, arreglo });

/** Devuelve las carpetas que son un OVA (contienen index.html), ignorando plantillas y config. */
function encontrarOvas(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || IGNORAR.has(name)) continue;
    const full = join(dir, name);
    if (!statSync(full).isDirectory()) continue;
    if (existsSync(join(full, 'index.html'))) acc.push(full);
    else encontrarOvas(full, acc);
  }
  return acc;
}

/**
 * Concatena el JavaScript local del OVA (archivos .js dentro de su carpeta).
 * Muchos OVAs guardan el quiz o la gamificación en js/*.js en lugar de inline;
 * hay que leerlos para evaluar el OVA como realmente se ejecuta.
 */
function leerJsLocales(dir) {
  let out = '';
  const recorrer = (d) => {
    for (const name of readdirSync(d)) {
      if (name.startsWith('.') || name === 'node_modules') continue;
      const full = join(d, name);
      const st = statSync(full);
      if (st.isDirectory()) recorrer(full);
      else if (name.endsWith('.js')) { try { out += '\n' + readFileSync(full, 'utf8'); } catch { /* ignora */ } }
    }
  };
  try { recorrer(dir); } catch { /* ignora */ }
  return out;
}

/**
 * Devuelve el trozo de HTML de una sección: desde su id="<sec>" hasta donde
 * empieza la siguiente sección (o el final). Sirve para revisar el diseño de
 * una sección concreta (ej: que Objetivos sea una lista y no tarjetas).
 *
 * Se descarta el <footer> del fragmento. Muchos OVAs repiten el pie de página
 * dentro de cada sección, y ese footer lleva "text-center" por diseño: si se
 * dejara dentro, la regla E9 acusaría de "objetivos centrados" a OVAs cuyos
 * objetivos están perfectamente alineados a la izquierda.
 */
function contenidoSeccion(html, sec) {
  const m = new RegExp(`id=["']${sec}["']`).exec(html);
  if (!m) return '';
  const rest = html.slice(m.index + 5);
  const next = /id=["'](introduccion|objetivos|contenido|actividades|evaluacion|recursos|bibliografia)["']/.exec(rest);
  const frag = next ? html.slice(m.index, m.index + 5 + next.index) : html.slice(m.index);
  return frag.replace(/<footer[\s\S]*?<\/footer>/gi, '');
}

/** Texto plano de un fragmento HTML (sin etiquetas, espacios colapsados). */
const aTexto = (frag) => frag.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/**
 * Texto de una sección, incluyendo el de los archivos locales que embeba con
 * <iframe src="…">. Varios OVAs cargan así su bibliografía o sus recursos: sin
 * esto la sección parece vacía aunque tenga todo su contenido en otro archivo.
 */
function textoDeSeccion(dir, frag) {
  let texto = aTexto(frag);
  for (const m of frag.matchAll(/<iframe[^>]+src=["']([^"']+)["']/gi)) {
    const ref = m[1].split('#')[0].split('?')[0].trim();
    if (!ref || /^[a-z]+:/i.test(ref) || ref.startsWith('//')) continue; // externo
    const archivo = join(dir, ref.replace(/^\.\//, '').split('/').join(sep));
    try {
      if (existsSync(archivo)) texto += ' ' + aTexto(readFileSync(archivo, 'utf8'));
    } catch { /* ignora */ }
  }
  return texto;
}

/** Archivo .js del propio OVA (sin carpetas de terceros), para las reglas del formato nuevo. */
const leerSiExiste = (ruta) => { try { return readFileSync(ruta, 'utf8'); } catch { return ''; } };

/**
 * Reglas del formato nuevo (diapositivas por familias). Devuelve el JS propio
 * del OVA para que las reglas comunes lo usen.
 */
function reglasFormatoNuevo(dir, rel, html, partes) {
  const PLANTILLA_FAM = '_plantillas/<familia>/';
  const js = leerSiExiste(join(dir, 'ova.js'));
  const htmlSinComentarios = html.replace(/<!--[\s\S]*?-->/g, '');

  // N1) Archivos propios del OVA
  if (!existsSync(join(dir, 'ova.js')))
    err(rel, 'Falta el archivo ova.js (el código propio del OVA: evaluación, descubrimientos y animaciones).',
      `Copia ova.js desde ${PLANTILLA_FAM} y complétalo, o pídele a la skill del repositorio que lo genere.`);
  if (!/<script[^>]+src=["']ova\.js["']/i.test(html))
    err(rel, 'El index.html no carga ova.js.',
      'Agrega <script src="ova.js"></script> después de la línea que carga comun/motor.js.');

  // N2) Ficha ova.json
  let ficha = null;
  if (!existsSync(join(dir, 'ova.json'))) {
    err(rel, 'Falta la ficha del OVA (ova.json) con su materia, unidad, familia, origen y objetivos.',
      `Copia ova.json desde ${PLANTILLA_FAM} y llena sus datos. Los objetivos deben ser los mismos de la lámina de objetivos.`);
  } else {
    try { ficha = JSON.parse(readFileSync(join(dir, 'ova.json'), 'utf8')); }
    catch (e) {
      err(rel, `La ficha ova.json no es un JSON válido (${e.message}).`,
        'Revisa comas, comillas y llaves en ova.json. Puedes compararla con la de _plantillas/.');
    }
  }
  const css = (html.match(/comun\/familias\/([a-z-]+)\.css/) || [])[1];
  if (!css || !FAMILIAS.includes(css))
    err(rel, 'El OVA no carga el estilo de ninguna familia (comun/familias/<familia>.css).',
      `Enlaza en el <head> el CSS de su familia: ${FAMILIAS.map(f => f + '.css').join(', ')}.`);
  if (ficha) {
    if (!FAMILIAS.includes(ficha.familia))
      err(rel, `La familia de ova.json ("${ficha.familia}") no es una de las cinco.`, `Usa una de estas: ${FAMILIAS.join(', ')}.`);
    else if (css && css !== ficha.familia)
      err(rel, `ova.json dice que la familia es "${ficha.familia}", pero el index.html carga el estilo de "${css}".`,
        'Deja la misma familia en los dos lugares.');
    if (partes.length === 5) {
      const [prog, sem, mat, uni] = partes;
      const nSem = Number((sem.match(/\d+/) || [])[0]), nUni = Number((uni.match(/\d+/) || [])[0]);
      if (ficha.programa !== prog || Number(ficha.semestre) !== nSem || ficha.materia !== mat || Number(ficha.unidad) !== nUni)
        err(rel, `Los datos de ova.json (programa, semestre, materia, unidad) no coinciden con la carpeta del OVA (${prog}, ${nSem}, ${mat}, ${nUni}).`,
          'Corrige ova.json para que diga lo mismo que la ruta, o mueve el OVA a la carpeta correcta.');
    }
    const objetivos = Array.isArray(ficha.objetivos) ? ficha.objetivos : [];
    if (!objetivos.length || objetivos.some(o => !o.id || !o.texto))
      err(rel, 'ova.json no trae los objetivos completos (cada uno con id y texto).',
        'Lista en ova.json los objetivos de la guía de aprendizaje: { "id": "o1", "verbo": "Identificar", "texto": "…" }.');
    // Cada pregunta dice qué objetivo evalúa: así se mide el logro por objetivo
    const ids = new Set(objetivos.map(o => o.id));
    const usados = [...js.matchAll(/\bobjetivo\s*:\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
    const desconocidos = [...new Set(usados.filter(u => !ids.has(u)))];
    if (desconocidos.length)
      err(rel, `Hay preguntas de la evaluación que apuntan a objetivos que no existen en ova.json: ${desconocidos.join(', ')}.`,
        'Usa en cada pregunta (objetivo: \'o1\') un id de los objetivos de ova.json.');
    const sinEvaluar = objetivos.filter(o => o.id && !usados.includes(o.id)).map(o => o.id);
    if (usados.length && sinEvaluar.length)
      warn(rel, `Hay objetivos que ninguna pregunta de la evaluación mide: ${sinEvaluar.join(', ')}.`,
        'Agrega al menos una pregunta por objetivo, con objetivo: \'<id>\'.');
  }

  // N3) Librerías desde comun/, nunca desde un CDN
  const requeridos = [['comun/vendor/reveal/reveal.js', 'Reveal.js'], ['comun/vendor/gsap/gsap.min.js', 'GSAP'],
    ['comun/iconos.js', 'los íconos'], ['comun/motor.js', 'el motor común'], ['comun/vendor/fuentes/fuentes.css', 'las fuentes (Poppins)']];
  for (const [ruta, nombre] of requeridos)
    if (!html.includes(ruta))
      err(rel, `El OVA no carga ${nombre} (${ruta}).`, `Copia el <head> y los <script> del final desde ${PLANTILLA_FAM}index.html.`);
  // Las rutas relativas a comun/ deben llegar de verdad (si el OVA está en otro nivel, se rompen)
  for (const m of html.matchAll(/(?:src|href)=["']((?:\.\.\/)+comun\/[^"'#?]+)["']/g)) {
    if (!existsSync(resolve(dir, m[1]))) {
      err(rel, `La ruta ${m[1]} no lleva a ningún archivo: el OVA se vería sin estilos o sin funcionar.`,
        'Los OVAs van a cinco niveles de la raíz, así que comun/ se enlaza como ../../../../../comun/. Revisa que el OVA esté en programa/semestre-N/materia/unidad-N/ova/.');
      break;
    }
  }
  const externos = [...new Set([...(htmlSinComentarios + '\n' + js).matchAll(new RegExp(CDN.source, 'gi'))].map(m => m[0]))];
  if (externos.length)
    err(rel, `El OVA carga librerías o fuentes desde internet (${externos.join(', ')}). Si ese servicio cambia o se cae, el OVA se rompe (es lo que pasó con Tailwind).`,
      'Usa las copias de comun/vendor/ (Reveal, GSAP, Three.js y las fuentes). Si falta una librería, agrégala allí con su licencia.');

  // N4) Marcadores de plantilla sin reemplazar: [[…]]
  for (const [nombre, texto] of [['index.html', htmlSinComentarios], ['ova.js', js.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '')], ['ova.json', leerSiExiste(join(dir, 'ova.json'))]]) {
    const m = texto.match(MARCADOR);
    if (m) err(rel, `${nombre} todavía tiene textos de la plantilla sin reemplazar (por ejemplo ${m[0]}).`,
      `Busca "[[" en ${nombre} y reemplaza cada marcador por el contenido real del OVA.`);
  }

  // N5) Clave de progreso única (si dos OVAs comparten clave, se pisan el progreso)
  const clave = (js.match(/\bclave\s*:\s*['"]([^'"]+)['"]/) || [])[1];
  if (!clave) err(rel, 'ova.js no define la clave de progreso (clave: \'ova-…-v1\' en OVA.crear).',
    'Agrega en OVA.crear una clave única, por ejemplo clave: \'ova-<nombre-de-la-carpeta>-v1\'.');
  else if (MARCADOR.test(clave)) { /* ya se reporta como marcador sin reemplazar */ }
  else if (clavesOva.has(clave)) err(rel, `La clave de progreso "${clave}" ya la usa ${clavesOva.get(clave)}: los dos OVAs se pisarían el avance del estudiante.`,
    'Cambia la clave en OVA.crear por una propia, por ejemplo ova-<nombre-de-la-carpeta>-v1.');
  else clavesOva.set(clave, rel);

  // N6) Imágenes: las que sobran del formato anterior y las que pesan demasiado
  const carpetaImg = join(dir, 'img');
  if (existsSync(carpetaImg)) {
    const codigo = html + '\n' + js + '\n' + leerSiExiste(join(dir, 'ova.css'));
    const sobran = [], pesadas = [];
    for (const n of readdirSync(carpetaImg)) {
      const ruta = join(carpetaImg, n);
      if (!/\.(png|jpe?g|webp|gif|svg)$/i.test(n) || !statSync(ruta).isFile()) continue;
      const kb = Math.round(statSync(ruta).size / 1024);
      if (!codigo.includes('img/' + n)) sobran.push(`${n} (${kb} KB)`);
      else if (kb > LIMITE_IMG_KB && !n.startsWith('qr-')) pesadas.push(`${n} (${kb} KB)`);
    }
    if (sobran.length)
      warn(rel, `Hay imágenes en img/ que el OVA no usa: ${sobran.join(', ')}. Ocupan espacio en el repositorio sin servir para nada.`,
        'Bórralas. Si alguna tiene contenido que valga la pena (un diagrama, una tabla), úsala en una lámina con su texto alternativo.');
    if (pesadas.length)
      warn(rel, `Hay imágenes de más de ${LIMITE_IMG_KB} KB: ${pesadas.join(', ')}. Tardan en cargar en el celular del estudiante.`,
        `Redúcelas con: node scripts/reducir-imagenes.mjs ${rel}`);
  }

  return { js, familia: ficha && ficha.familia };
}

// --- Validación -----------------------------------------------------------
// Con argumentos se validan solo esas carpetas (un OVA, una unidad, una materia…)
const pedidas = process.argv.slice(2).filter(a => !a.startsWith('-'));
const ovas = pedidas.length
  ? pedidas.flatMap(p => { const d = resolve(ROOT, p); return existsSync(join(d, 'index.html')) ? [d] : (existsSync(d) ? encontrarOvas(d) : []); })
  : encontrarOvas(ROOT);

if (ovas.length === 0) {
  console.log('ℹ️  No se encontraron OVAs para validar.');
  process.exit(0);
}

for (const dir of ovas) {
  const rel = relative(ROOT, dir).split(sep).join('/');
  const partes = rel.split('/');

  // 1) Jerarquía obligatoria: programa/semestre-N/materia/unidad-N/ova
  if (partes.length !== 5) {
    err(rel,
      `La carpeta del OVA está en el nivel equivocado: tiene ${partes.length} niveles de carpetas y deben ser exactamente 5.`,
      'Mueve la carpeta del OVA a la ruta programa/semestre-N/materia/unidad-N/ova/. Ejemplo: tecnico/semestre-1/matematica-basica/unidad-1/ecuaciones/.');
  } else {
    const [prog, sem, mat, uni, ova] = partes;
    if (!PROGRAMAS.includes(prog))
      err(rel, `El programa "${prog}" no es válido.`,
        `Renombra la primera carpeta a "tecnico" o a "tecnologo" (los únicos permitidos).`);
    if (!/^semestre-\d+$/.test(sem))
      err(rel, `La carpeta de semestre "${sem}" no tiene el formato correcto.`,
        'Renómbrala como "semestre-N" (ej: semestre-1, semestre-2).');
    if (!SLUG.test(mat))
      err(rel, `El nombre de la materia "${mat}" tiene mayúsculas, espacios, tildes u otros caracteres no permitidos.`,
        'Renómbrala en minúsculas y con guiones, sin tildes ni espacios (ej: servicios-computacion-nube).');
    if (!/^unidad-\d+$/.test(uni))
      err(rel, `La carpeta de unidad "${uni}" no tiene el formato correcto.`,
        'Renómbrala como "unidad-N" (ej: unidad-1, unidad-2).');
    if (!SLUG.test(ova))
      err(rel, `El nombre de la carpeta del OVA "${ova}" tiene mayúsculas, espacios, tildes u otros caracteres no permitidos.`,
        'Renómbrala en minúsculas y con guiones, sin tildes ni espacios (ej: que-es-la-nube).');
  }

  const html = readFileSync(join(dir, 'index.html'), 'utf8');
  // Formato nuevo: diapositivas por familias, con el motor común
  const nuevo = /comun\/motor\.js/.test(html);
  formatoNuevo.set(rel, nuevo);
  const fn = nuevo ? reglasFormatoNuevo(dir, rel, html, partes) : null;

  // 2) Tailwind local (nunca CDN) · solo formato anterior
  if (!nuevo) {
  if (html.includes('cdn.tailwindcss.com'))
    err(rel,
      'El OVA carga los estilos Tailwind desde internet (cdn.tailwindcss.com). Ese servicio dejó de funcionar y por eso el OVA se ve "roto" (sin diseño).',
      `En el <head> del index.html, borra la línea <script src="https://cdn.tailwindcss.com"></script> y pon en su lugar <link rel="stylesheet" href="tailwind.css">. Luego, parado en la carpeta del OVA, ejecuta: ${HORNEAR}`);
  if (!/<link[^>]+href=["']tailwind\.css["']/i.test(html))
    err(rel,
      'Falta el enlace al estilo local del OVA (tailwind.css). Sin esto el OVA se ve sin diseño.',
      'Agrega dentro del <head> del index.html esta línea: <link rel="stylesheet" href="tailwind.css">.');
  if (!existsSync(join(dir, 'tailwind.css')))
    err(rel,
      'Falta el archivo tailwind.css dentro de la carpeta del OVA (es el que le da el diseño).',
      `Parado en la carpeta del OVA, ejecuta este comando para generarlo: ${HORNEAR}`);
  }

  // 3) Logo
  if (!existsSync(join(dir, 'img', 'logo.webp')))
    err(rel,
      'Falta el logo institucional del OVA.',
      'Copia el archivo del logo a img/logo.webp dentro de la carpeta del OVA. Puedes tomarlo de _template/img/logo.webp.');

  // 4) Plugin de accesibilidad obligatorio
  if (!html.includes('elens.ecodestudio.dev/elens.js'))
    err(rel,
      'Falta el plugin de accesibilidad (lectura por voz, contraste, tamaño de letra…), que es obligatorio.',
      'Agrega justo antes de </body> esta línea: <script src="https://elens.ecodestudio.dev/elens.js"></script>.');

  // 5) Créditos CINTIA / Universidad de Córdoba: tienen que estar UNA sola vez.
  // No basta con buscar "CINTIA" suelto: el alt del logo ya dice "Logo CINTIA",
  // así que OVAs sin el crédito pasaban la revisión. Y cuando el bloque se pega
  // dentro de cada sección, el estudiante lo ve repetido hasta 7 veces al bajar.
  // Se normalizan los espacios porque la frase viene partida en varias líneas,
  // y se acepta &oacute; porque algunos OVAs escriben la ó como entidad HTML.
  const creditos = (html.replace(/\s+/g, ' ')
    .match(/Centro de Innovaci(?:ó|o|&oacute;)n en TIC[^<]*CINTIA/gi) || []).length;

  if (creditos === 0)
    err(rel,
      'Falta el pie de página (footer) con los créditos de CINTIA y la Universidad de Córdoba.',
      'Copia el bloque <footer> de créditos desde _template/index.html (debe mencionar "CINTIA" y "Universidad de Córdoba") y pégalo al final del contenido, antes de cerrar la página.');
  else if (creditos > 1)
    err(rel,
      `El pie de página con los créditos de CINTIA está repetido ${creditos} veces. Debe aparecer una sola vez, al final del OVA.`,
      'Deja únicamente el último bloque de créditos (el del final del documento) y borra los demás. Suele pasar al copiar el bloque dentro de cada <section>.');
  else if (!/Universidad de C[óo]rdoba/i.test(html))
    err(rel,
      'El pie de página menciona a CINTIA pero le falta "Universidad de Córdoba".',
      'Agrega la línea <p class="text-slate-500 text-sm">Universidad de Córdoba</p> dentro del bloque de créditos.');

  // 6) Las 7 secciones estándar
  for (const s of SECCIONES) {
    if (!new RegExp(`id=["']${s}["']`).test(html))
      err(rel,
        `Falta la sección obligatoria "${s}". Un OVA debe tener las 7 secciones estándar.`,
        `Agrega un bloque <section id="${s}"> … </section> con su contenido. Las 7 secciones son: ${SECCIONES.join(', ')}.`);
  }

  // 7) QR locales, nunca dinámicos
  if (html.includes('api.qrserver.com'))
    err(rel,
      'Los códigos QR se generan desde internet (api.qrserver.com). Eso no está permitido: deben ser imágenes guardadas en el OVA.',
      'Reemplaza cada QR por una imagen local guardada en la carpeta img/ (ej: <img src="img/qr-1.png">). Genera esos PNG con la librería de Python "qrcode".');

  // === REGLAS DE ESTILO (Nivel A, deterministas) ==========================
  // Casi todas son ADVERTENCIAS (informan sin bloquear el PR). Dos ya se
  // promovieron a ERROR porque los 25 OVAs actuales las cumplen al 100% y son
  // identidad visual innegociable: E1 (Poppins) y E3 (paleta verde/slate).
  // El resto puede promoverse a error cuando el repo las cumpla por completo.

  // Trabajamos sobre el HTML sin comentarios para no dar falsos positivos.
  const htmlSinComentarios = html.replace(/<!--[\s\S]*?-->/g, '');
  // "Código" del OVA = HTML + su JavaScript local. Muchos OVAs guardan el quiz
  // y la gamificación en js/*.js; hay que mirarlos para no dar falsos positivos.
  // En el formato nuevo el código propio es ova.js (comun/ es compartido y no cuenta).
  const codigoOva = htmlSinComentarios + '\n' + (nuevo ? fn.js : leerJsLocales(dir));

  // E1) Tipografía institucional: Poppins (OBLIGATORIA). En el formato nuevo la
  // aportan comun/vendor/fuentes y la hoja de la familia (se revisa en N3).
  if (!nuevo && !/Poppins/i.test(html))
    err(rel,
      'No se usa la tipografía institucional Poppins. Es obligatoria para que todos los OVAs se vean consistentes.',
      "Carga la fuente Poppins (Google Fonts) y aplícala al <body> con font-family: 'Poppins', sans-serif.");

  // E2) Título del documento con el prefijo "OVA:".
  const tituloMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const titulo = tituloMatch ? tituloMatch[1].trim() : '';
  if (!/^\s*OVA\s*:/i.test(titulo))
    warn(rel,
      `El título de la página no empieza con "OVA:". Actual: ${titulo ? `"${titulo}"` : '(vacío)'}.`,
      'Cambia el <title> para que empiece con "OVA: " seguido del tema. Ejemplo: <title>OVA: ¿Qué es la nube?</title>.');

  // E3) Paleta de marca (verde / slate) OBLIGATORIA. Exigimos al menos clases verdes.
  // En el formato nuevo la paleta la define la hoja de la familia (comun/familias/).
  if (!nuevo && !/\b(?:text|bg|border|from|to|via)-green-\d{2,3}\b/.test(htmlSinComentarios))
    err(rel,
      'No se detecta la paleta de color institucional (verde / gris slate). Es obligatoria para respetar la identidad visual.',
      'Usa clases de color de la marca, como text-green-800, bg-green-700 o border-slate-200.');

  // E4) Gamificación en Contenido y Actividades (obligatoria por CONTRIBUTING).
  const GAMIFICACION = /(gamificaci[oó]n|misi[oó]n|misiones|insignia|medalla|logro|puntos?|nivel(?:es)?|progreso|desaf[ií]o|reto|racha|recompensa|\bXP\b|ranking|tablero)/i;
  if (!GAMIFICACION.test(codigoOva))
    warn(rel,
      'No se detectan elementos de gamificación (puntos, misiones, insignias, barra de progreso…), que deben estar en Contenido y Actividades.',
      'Agrega gamificación en las secciones Contenido y Actividades: por ejemplo puntos, misiones, insignias o una barra de progreso.');

  // E5) Controles de voz propios: elens.js ya aporta accesibilidad/voz.
  // Excepción: en la familia Idiomas la voz del navegador es el modelo de pronunciación
  // de cada ejemplo (no la lectura de la página), así que se permite.
  if (/speechSynthesis|SpeechSynthesisUtterance/.test(codigoOva) && !(nuevo && fn.familia === 'idiomas'))
    warn(rel,
      'El OVA trae su propia lectura por voz (speechSynthesis), que se duplica con el plugin de accesibilidad elens.js.',
      'Quita los botones/controles de voz propios (por ejemplo un archivo js/speech.js): la lectura por voz ya la aporta el plugin elens.js.');

  // (Nota) No validamos "position: fixed" de forma determinista: el layout base
  // estándar (barra lateral + header móvil) lo usa legítimamente. Distinguir una
  // barra flotante de gamificación de la navegación base requiere análisis visual
  // (Nivel B), no de texto. Queda fuera del Nivel A para no dar falsos positivos.

  // E6) Cuestionario de evaluación con al menos 5 preguntas.
  // Reconocemos los CUATRO motores de quiz que conviven hoy en el repo. Los
  // dos últimos se agregaron porque 7 OVAs con su autoevaluación completa
  // salían reportadas como si no tuvieran ninguna:
  //   a) arreglo JS "quizData = [ { question/pregunta … } ]" (inline o en js/quiz.js)
  //   b) un solo atributo con todas las respuestas: data-correct='[0,1,2,…]'
  //   c) arreglo JS con otro nombre (quizQuestions, preguntas, questions…),
  //      que además usa claves prompt/enunciado para el texto de la pregunta
  //   d) una respuesta por pregunta, cada una en su tarjeta: data-correct="B"
  //   e) formulario con grupos de radio/checkbox, un name por pregunta
  // Miramos codigoOva (HTML + JS local) y nos quedamos con el mayor conteo.
  let tieneQuiz = false, preguntas = 0;

  // Formato nuevo: el motor común recibe las preguntas en ova.arrancar({ quiz: { preguntas } }).
  if (nuevo && /\bquiz\s*:\s*\{[\s\S]*?\bpreguntas\s*:/.test(fn.js)) {
    tieneQuiz = true;
    preguntas = (fn.js.replace(/\/\*[\s\S]*?\*\//g, '').match(/\bpregunta\s*:/g) || []).length;
  }

  // (a) y (c): cualquier arreglo JS de preguntas, se llame como se llame.
  if (!nuevo && (/\b(?:quizData|quizQuestions|preguntas|questions)\s*=\s*\[/.test(codigoOva) || /\bquizData\b/.test(codigoOva))) {
    tieneQuiz = true;
    // La clave puede ir entre comillas ("question": …, estilo JSON) o ser la abreviada q: …
    preguntas = Math.max(preguntas, (codigoOva.match(/["']?\b(?:pregunta|question|prompt|enunciado|q)["']?\s*:/gi) || []).length);
  }

  // (b) todas las respuestas en un solo atributo.
  for (const m of codigoOva.matchAll(/data-correct=['"]\s*\[([^\]]*)\]/g)) {
    tieneQuiz = true;
    preguntas = Math.max(preguntas, m[1].split(',').map(s => s.trim()).filter(Boolean).length);
  }

  // Los dos motores que siguen viven en el HTML, así que miramos SOLO la
  // sección de evaluación: los mismos atributos aparecen en las actividades,
  // y sumarlo todo daría por buena una autoevaluación demasiado corta.
  const secEvaluacion = contenidoSeccion(htmlSinComentarios, 'evaluacion');

  // (d) una respuesta por pregunta, cada una en su tarjeta.
  const sueltas = (secEvaluacion.match(/data-correct=['"](?!\s*\[)[^'"]+['"]/g) || []).length;
  if (sueltas) {
    tieneQuiz = true;
    preguntas = Math.max(preguntas, sueltas);
  }

  // (e) formulario clásico: cada pregunta es un grupo de opciones que comparten
  // el atributo name (<input type="radio"|"checkbox" name="q1">). Contamos
  // cuántos nombres distintos hay, que es cuántas preguntas se responden.
  const grupos = new Set();
  for (const re_ of [/<input[^>]*type=["'](?:radio|checkbox)["'][^>]*name=["']([^"']+)["']/gi,
                     /<input[^>]*name=["']([^"']+)["'][^>]*type=["'](?:radio|checkbox)["']/gi]) {
    for (const m of secEvaluacion.matchAll(re_)) grupos.add(m[1]);
  }
  if (grupos.size) {
    tieneQuiz = true;
    preguntas = Math.max(preguntas, grupos.size);
  }

  if (!tieneQuiz) {
    warn(rel,
      'No se encontró la autoevaluación en la sección de evaluación (ni un arreglo JS de preguntas ni respuestas marcadas con data-correct).',
      'Implementa el cuestionario con al menos 5 preguntas: un arreglo JS (quizData, quizQuestions…) o el motor con data-correct. Puedes guiarte por el _template.');
  } else if (preguntas > 0 && preguntas < 5) {
    // En el formato nuevo es obligatorio: los OVAs migrados nacen cumpliéndolo.
    (nuevo ? err : warn)(rel,
      `La autoevaluación tiene solo ${preguntas} pregunta(s). Se recomiendan al menos 5.`,
      'Agrega más preguntas hasta llegar a 5 o más (en el arreglo de preguntas o en el motor con data-correct).');
  }

  // === REGLAS DE ESTILO — SEGUNDO LOTE (estructura y diseño de secciones) ===
  // Trabajamos sobre htmlSinComentarios para no reaccionar a bloques comentados
  // ni a los ejemplos entre corchetes de las cajas de instrucciones al docente.
  const secObjetivos = contenidoSeccion(htmlSinComentarios, 'objetivos');
  const secRecursos  = contenidoSeccion(htmlSinComentarios, 'recursos');
  const secBiblio    = contenidoSeccion(htmlSinComentarios, 'bibliografia');

  // E7) Orden correcto de las 7 secciones (intro → objetivos → … → bibliografia).
  const posiciones = SECCIONES
    .map(s => { const m = new RegExp(`id=["']${s}["']`).exec(html); return m ? m.index : -1; })
    .filter(i => i >= 0);
  if (posiciones.some((p, i) => i > 0 && p < posiciones[i - 1]))
    err(rel,
      'Las 7 secciones no están en el orden correcto dentro de la página.',
      `Ordénalas así (de arriba a abajo): ${SECCIONES.join(' → ')}.`);

  // E8) Objetivos como LISTA, no como tarjetas (error común: convertir a cards).
  if (secObjetivos && !(/<[uo]l/i.test(secObjetivos) && /<li/i.test(secObjetivos)))
    warn(rel,
      'La sección Objetivos no usa una lista (<ul>/<ol> con <li>). Parece que se cambió el diseño de lista a tarjetas.',
      'Deja los objetivos como lista: <ul class="space-y-4"> con un <li> por objetivo, tal como en _template/index.html.');

  // E9) Objetivos NO centrados (error común: centran el texto de la sección).
  if (/\btext-center\b/.test(secObjetivos))
    err(rel,
      'La sección Objetivos está centrada (usa la clase text-center). Los objetivos deben ir alineados a la izquierda.',
      'Quita la clase text-center de la sección Objetivos y usa la lista con "flex items-start", como en _template/index.html.');

  // E10) Recursos como LISTA, no como tarjetas.
  if (secRecursos && !(/<[uo]l/i.test(secRecursos) && /<li/i.test(secRecursos)))
    warn(rel,
      'La sección Recursos no usa una lista (<ul>/<ol> con <li>). Parece que se cambió el diseño de lista a tarjetas.',
      'Deja los recursos como lista: <ul class="space-y-4"> con un <li> por recurso, tal como en _template/index.html.');

  // E11) Bibliografía con entradas reales (no vacía).
  // Cuenta también el contenido que la sección embeba con <iframe> desde un
  // archivo local del propio OVA.
  const bibTexto = textoDeSeccion(dir, secBiblio).replace(/^.*?Bibliograf[íi]a/i, '').trim();
  if (secBiblio && bibTexto.length < 40)
    err(rel,
      'La sección Bibliografía está vacía o casi vacía.',
      'Agrega al menos una referencia real (autor, año, título y fuente/URL) dentro de la sección Bibliografía.');

  // E12) Sin texto de relleno ni marcadores de la plantilla sin completar.
  const RELLENO = /(lorem ipsum|\bFIXME\b|\[TODO\]|\bx{4,}\b|\[por completar\]|pendiente de contenido|contenido pendiente)/i;
  const PLANTILLA = /\[(?:Objetivo \d|Nombre del recurso \d|Descripci[oó]n breve del recurso\]|Apellido\]|T[íi]tulo del libro|Editorial o URL\]|Inicial\]|A[ñn]o\])/i;
  if (RELLENO.test(htmlSinComentarios) || PLANTILLA.test(htmlSinComentarios))
    err(rel,
      'El OVA tiene texto de relleno o marcadores de la plantilla sin completar (ej: "Lorem ipsum", "xxxx", "[Objetivo 1]", "[Apellido]").',
      'Reemplaza todos esos textos de ejemplo por el contenido real del OVA.');

  // E13) Objetivos redactados con verbos de aprendizaje (taxonomía SOLO). Aproximado.
  const VERBOS_SOLO = /\b(identificar|reconocer|definir|enumerar|listar|nombrar|describir|comprender|explicar|clasificar|comparar|relacionar|analizar|aplicar|resolver|calcular|implementar|construir|dise[ñn]ar|evaluar|argumentar|justificar|crear|desarrollar|distinguir|interpretar|demostrar|utilizar|emplear|configurar|gestionar|administrar|programar|modelar)\b/i;
  // Los OVAs de inglés conservan los objetivos de su guía, que vienen en inglés.
  const VERBOS_EN = /\b(identify|recognize|recognise|define|list|name|describe|understand|explain|classify|compare|relate|analy[sz]e|apply|solve|calculate|implement|build|design|evaluate|argue|justify|create|develop|distinguish|interpret|demonstrate|use|write|produce|read|listen|speak|talk|express|ask|answer|report|present|practice|practise|communicate)\b/i;
  if (secObjetivos && !VERBOS_SOLO.test(aTexto(secObjetivos)) && !VERBOS_EN.test(aTexto(secObjetivos)))
    warn(rel,
      'Los objetivos no parecen redactarse con un verbo de aprendizaje (taxonomía SOLO).',
      'Redacta cada objetivo iniciando con un verbo en infinitivo (ej: Identificar…, Explicar…, Aplicar…, Diseñar…).');
}

// --- Archivos del menú de Moodle (menu/guias.csv y menu/recursos.csv) --------
// Cada fila apunta a la ruta de un OVA o de una unidad entera. Se leen como CSV: un
// campo entre comillas puede llevar comas (por ejemplo, el título de un recurso).
const GUIAS = 'menu/guias.csv';
const RECURSOS = 'menu/recursos.csv';
const ARCHIVOS_MENU = new Set([GUIAS, RECURSOS]);
const resumenMenu = [];

/** Filas de un CSV del menú, con su número de línea; null si el encabezado no es el esperado. */
function leerCsvMenu(archivo, columnas) {
  const filas = [];
  readFileSync(join(ROOT, archivo), 'utf8').replace(/^﻿/, '').split(/\r?\n/).forEach((linea, i) => {
    if (!linea.trim() || linea.trimStart().startsWith('#')) return;
    const celdas = [];
    let actual = '', comillas = false;
    for (let k = 0; k < linea.length; k++) {
      const c = linea[k];
      if (comillas) {
        if (c === '"' && linea[k + 1] === '"') { actual += '"'; k++; }
        else if (c === '"') comillas = false;
        else actual += c;
      } else if (c === '"') comillas = true;
      else if (c === ',') { celdas.push(actual.trim()); actual = ''; }
      else actual += c;
    }
    celdas.push(actual.trim());
    filas.push({ celdas, n: i + 1 });
  });
  const cab = filas.shift();
  if (!cab || cab.celdas.join(',') !== columnas.join(',')) {
    err(archivo, `La primera fila (sin contar los comentarios con #) tiene que ser exactamente: ${columnas.join(',')}`,
      `Deja como encabezado la línea «${columnas.join(',')}» y debajo una fila por OVA o unidad.`);
    return null;
  }
  return filas;
}

/** ¿La ruta es un OVA o una unidad que existen en el repositorio? */
function rutaDelMenuExiste(ruta) {
  const dir = join(ROOT, ...ruta.split('/'));
  return (/^(tecnico|tecnologo)\/semestre-\d+\/[a-z0-9-]+\/unidad-\d+\/[a-z0-9-]+$/.test(ruta) && existsSync(join(dir, 'index.html')))
    || (/^(tecnico|tecnologo)\/semestre-\d+\/[a-z0-9-]+\/unidad-\d+$/.test(ruta) && existsSync(dir));
}

const ENLACE = /^https:\/\/[^\s"'<>]+$/;
const RUTA_MALA = 'Corrige la ruta (ej: tecnico/semestre-1/ingles-i/unidad-1/nombre-del-ova) o quita la fila si el OVA cambió de carpeta.';

/** Cuántos OVAs validados quedan cubiertos por las rutas de un archivo del menú. */
function cubiertos(rutas) {
  return ovas.map(d => relative(ROOT, d).split(sep).join('/'))
    .filter(r => rutas.some(g => r === g || r.startsWith(g + '/'))).length;
}

if (existsSync(join(ROOT, GUIAS))) {
  const filas = leerCsvMenu(GUIAS, ['ruta', 'guia']);
  if (filas) {
    const vistas = new Map();
    for (const { celdas: [ruta = '', guia = '', ...sobra], n } of filas) {
      if (sobra.length)
        err(GUIAS, `La fila ${n} tiene más de dos columnas.`, 'Cada fila lleva solo dos datos separados por una coma: la ruta y la dirección de la guía.');
      else if (!rutaDelMenuExiste(ruta))
        err(GUIAS, `La fila ${n} apunta a «${ruta}», que no es un OVA ni una unidad del repositorio.`, RUTA_MALA);
      else if (!ENLACE.test(guia))
        err(GUIAS, `La guía de la fila ${n} («${guia || 'vacía'}») no es una dirección web completa.`,
          'Pon la dirección completa del flip, empezando por https:// (ej: https://view.ecodestudio.dev/flips/abc123-xyz).');
      else if (vistas.has(ruta))
        err(GUIAS, `La ruta «${ruta}» está repetida (filas ${vistas.get(ruta)} y ${n}).`, 'Deja una sola fila por OVA o unidad.');
      vistas.set(ruta, n);
    }
    if (!pedidas.length) resumenMenu.push(`${cubiertos([...vistas.keys()])} de ${ovas.length} OVA(s) tienen guía`);
  }
}

if (existsSync(join(ROOT, RECURSOS))) {
  const filas = leerCsvMenu(RECURSOS, ['ruta', 'tipo', 'titulo', 'enlace']);
  if (filas) {
    const rutas = new Set();
    const vistos = new Map();
    for (const { celdas: [ruta = '', tipo = '', titulo = '', enlace = '', ...sobra], n } of filas) {
      const clave = `${ruta} ${enlace}`;
      if (sobra.length)
        err(RECURSOS, `La fila ${n} tiene más de cuatro columnas.`,
          'Cada fila lleva ruta, tipo, titulo y enlace. Si el título tiene comas, escríbelo entre comillas: "Funciones, parte 1".');
      else if (!rutaDelMenuExiste(ruta))
        err(RECURSOS, `La fila ${n} apunta a «${ruta}», que no es un OVA ni una unidad del repositorio.`, RUTA_MALA);
      else if (!['video', 'material'].includes(tipo))
        err(RECURSOS, `El tipo de la fila ${n} («${tipo || 'vacío'}») no es válido.`, 'Escribe video o material, en minúsculas.');
      else if (!titulo)
        err(RECURSOS, `La fila ${n} no tiene título.`, 'Escribe el nombre que verá el estudiante.');
      else if (!ENLACE.test(enlace))
        err(RECURSOS, `El enlace de la fila ${n} («${enlace || 'vacío'}») no es una dirección web completa.`,
          'Pon la dirección completa, empezando por https:// (ej: el enlace para compartir de Google Drive).');
      else if (vistos.has(clave))
        err(RECURSOS, `El recurso de la fila ${n} ya está en la fila ${vistos.get(clave)} para la misma ruta.`, 'Quita la fila repetida.');
      else {
        rutas.add(ruta);
        vistos.set(clave, n);
      }
    }
    if (!pedidas.length) resumenMenu.push(`${cubiertos([...rutas])} tienen recursos`);
  }
}

// --- Presentación de resultados ------------------------------------------
const errores = problemas.filter(p => p.nivel === 'error');
const avisos  = problemas.filter(p => p.nivel === 'aviso');

/** Formatea un problema para consola: qué pasa y cómo se corrige. */
function bloqueConsola(p) {
  const icono = p.nivel === 'error' ? '❌' : '⚠️ ';
  return `  ${icono} ${p.ova}\n     Problema:      ${p.que}\n     Cómo corregir: ${p.arreglo}`;
}

/**
 * Construye un texto por OVA, listo para copiar y pegar en un agente de IA.
 * El objetivo: que personal NO técnico solo copie el bloque de su OVA y el
 * agente lo corrija solo.
 */
function promptParaAgentes(lista) {
  const porOva = new Map();
  for (const p of lista) {
    if (!porOva.has(p.ova)) porOva.set(p.ova, []);
    porOva.get(p.ova).push(p);
  }
  const bloques = [];
  for (const [ova, items] of porOva) {
    if (ARCHIVOS_MENU.has(ova)) {
      bloques.push(`── ${ova} ──\nCorrige en el archivo ${ova} (ver menu/README.md) exactamente estos puntos, sin cambiar nada más:\n` +
        items.map((p, i) => `${i + 1}. ${p.que}\n   Solución: ${p.arreglo}`).join('\n'));
      continue;
    }
    const puntos = items.map((p, i) => {
      const etq = p.nivel === 'error' ? '[CORREGIR OBLIGATORIO]' : '[Recomendado]';
      return `${i + 1}. ${etq} ${p.que}\n   Solución: ${p.arreglo}`;
    }).join('\n');
    const nuevo = formatoNuevo.get(ova);
    bloques.push(
      `── OVA: ${ova} ──\n` +
      `Eres un asistente que edita un Objeto Virtual de Aprendizaje (OVA). Trabaja sobre el archivo "${ova}/index.html" y su carpeta` +
      (nuevo ? ' (formato de diapositivas: index.html, ova.js y ova.json; no edites comun/)' : '') + '. ' +
      `Corrige EXACTAMENTE los puntos de abajo, sin cambiar nada más y respetando las reglas de CONTRIBUTING.md del repositorio:\n` +
      puntos +
      (nuevo
        ? '\nAl terminar, revisa el OVA en el navegador con: node scripts/revisar-ova.mjs ' + ova
        : `\nAl terminar, si cambiaste clases de estilo, vuelve a generar el archivo tailwind.css parado en la carpeta del OVA con:\n${HORNEAR}`)
    );
  }
  return bloques.join('\n\n');
}

// Advertencias: se informan siempre, pero NO cambian el código de salida.
if (avisos.length) {
  console.warn(`\n⚠️  ${avisos.length} advertencia(s) de estilo (no bloquean el PR):\n`);
  console.warn(avisos.map(bloqueConsola).join('\n\n'));
  console.warn('\n💡 Son buenas prácticas de coherencia visual y didáctica. Revísalas cuando puedas.');
}

if (errores.length) {
  console.error(`\n🚫 Validación FALLIDA — ${errores.length} error(es) que impiden fusionar el Pull Request:\n`);
  console.error(errores.map(bloqueConsola).join('\n\n'));
  console.error('\n📖 Reglas completas en CONTRIBUTING.md.');
}

// Bloque copiable para arreglar con un agente de IA (si hay algo que corregir).
if (problemas.length) {
  console.log('\n' + '═'.repeat(70));
  console.log('📋 PARA CORREGIR CON UN AGENTE DE IA');
  console.log('Copia el bloque del OVA que quieras arreglar y pégalo en tu agente de IA.');
  console.log('Él hará los cambios; luego vuelve a correr:  node scripts/validar-ova.mjs');
  console.log('═'.repeat(70) + '\n');
  console.log(promptParaAgentes(problemas));
  console.log('');
}

// --- Código de salida -----------------------------------------------------
if (resumenMenu.length) console.log(`ℹ️  Menú de Moodle: ${resumenMenu.join(' y ')}.`);
if (errores.length) process.exit(1);

const resumen = avisos.length
  ? `✅ Validación OK — ${ovas.length} OVA(s) cumplen las reglas obligatorias (con ${avisos.length} advertencia(s) de estilo).`
  : `✅ Validación OK — ${ovas.length} OVA(s) cumplen todas las reglas.`;
console.log(resumen);
process.exit(0);
