#!/usr/bin/env node
/* =========================================================
   Revisión visual de OVAs del formato nuevo (diapositivas por familias).

   Abre cada OVA en Chrome sin ventana, recorre todas sus láminas en
   computador (1280×800) y en celular (390×844) y revisa lo que el
   validador no puede ver leyendo el código:

     ❌ errores de JavaScript y archivos locales que no cargan;
     ❌ contenido que se sale de la lámina (computador);
     ❌ scroll horizontal en el celular;
     ❌ íconos que no existen en comun/iconos.js;
     ⚠️  notas y avisos pegados al bloque de arriba;
     ⚠️  textos de la plantilla ([[…]]) que se ven en pantalla.

   Guarda una captura por lámina en _capturas/<ruta del OVA>/ y una hoja
   revision.html para mirarlas todas de un vistazo (con los problemas
   marcados). _capturas/ no se sube al repositorio.

   Uso:
     node scripts/revisar-ova.mjs <carpeta del OVA> [más carpetas…]
     node scripts/revisar-ova.mjs tecnico/semestre-2/ingles-ii      (todos los de la materia)
   Opciones:
     --solo-escritorio | --solo-celular
     --sin-capturas        solo revisa, no guarda imágenes
     --chrome <ruta>       si Chrome o Edge no están en el lugar de siempre

   Necesita Node 22 o superior y Google Chrome (o Microsoft Edge).
   No usa dependencias externas.
   ========================================================= */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(fileURLToPath(new URL('..', import.meta.url)));
const args = process.argv.slice(2);
const opcion = n => args.includes(n);
const valor = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const carpetas = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--chrome');
const espera = ms => new Promise(r => setTimeout(r, ms));

if (typeof WebSocket === 'undefined') {
    console.error('Este script necesita Node 22 o superior (usa el WebSocket que trae Node). Tienes ' + process.version + '.');
    process.exit(2);
}
if (!carpetas.length) {
    console.error('Indica la carpeta del OVA. Ejemplo: node scripts/revisar-ova.mjs tecnico/semestre-2/ingles-ii/unidad-1/simple-past');
    process.exit(2);
}

/* ---------- OVAs a revisar (solo los del formato nuevo) ---------- */
const IGNORAR = new Set(['node_modules', '.git', 'img', 'figura', '_capturas']);
// Un OVA del formato nuevo es una carpeta cuyo index.html carga comun/motor.js. Si la
// carpeta tiene un index.html de otro tipo (como la portada de piloto/), se sigue buscando adentro.
function buscar(dir, acc = []) {
    if (existsSync(join(dir, 'index.html'))) {
        acc.push(dir);
        if (/comun\/motor\.js/.test(readFileSync(join(dir, 'index.html'), 'utf8'))) return acc;
    }
    for (const n of readdirSync(dir)) {
        const d = join(dir, n);
        if (!n.startsWith('.') && !IGNORAR.has(n) && statSync(d).isDirectory()) buscar(d, acc);
    }
    return acc;
}
const ovas = carpetas.flatMap(c => {
    const d = resolve(RAIZ, c);
    if (!existsSync(d)) { console.error(`No existe la carpeta ${c}`); return []; }
    return buscar(d);
}).filter(d => {
    const nuevo = /comun\/motor\.js/.test(readFileSync(join(d, 'index.html'), 'utf8'));
    if (!nuevo && carpetas.some(c => resolve(RAIZ, c) === d)) console.log(`(se omite ${relative(RAIZ, d)}: no está en el formato nuevo)`);
    return nuevo;
});
if (!ovas.length) { console.error('No hay OVAs del formato nuevo para revisar.'); process.exit(2); }

/* ---------- Chrome ---------- */
function rutaChrome() {
    const pedida = valor('--chrome');
    if (pedida) return pedida;
    const candidatos = process.platform === 'win32' ? [
        join(process.env.ProgramFiles || '', 'Google/Chrome/Application/chrome.exe'),
        join(process.env['ProgramFiles(x86)'] || '', 'Google/Chrome/Application/chrome.exe'),
        join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
        join(process.env['ProgramFiles(x86)'] || '', 'Microsoft/Edge/Application/msedge.exe'),
        join(process.env.ProgramFiles || '', 'Microsoft/Edge/Application/msedge.exe')
    ] : process.platform === 'darwin' ? [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
    ] : ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'];
    return candidatos.find(existsSync);
}

const puertoLibre = () => new Promise(r => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });

async function esperarHttp(url, intentos = 60) {
    for (let i = 0; i < intentos; i++) {
        try { const r = await fetch(url); if (r.ok) return r; } catch { /* aún no responde */ }
        await espera(150);
    }
    throw new Error('No respondió ' + url);
}

/* Conexión mínima al protocolo de DevTools de una pestaña */
function conectar(wsUrl) {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pendientes = new Map(), oyentes = [];
    ws.onmessage = e => {
        const m = JSON.parse(e.data);
        if (m.id && pendientes.has(m.id)) {
            const { ok, mal } = pendientes.get(m.id); pendientes.delete(m.id);
            m.error ? mal(new Error(m.error.message)) : ok(m.result);
        } else if (m.method) oyentes.forEach(f => f(m.method, m.params));
    };
    const listo = new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = mal; });
    return listo.then(() => ({
        enviar: (method, params = {}) => new Promise((ok, mal) => { pendientes.set(++id, { ok, mal }); ws.send(JSON.stringify({ id, method, params })); }),
        escuchar: f => oyentes.push(f),
        cerrar: () => ws.close()
    }));
}

/* ---------- Lo que se ejecuta dentro de la página ---------- */
// Revisa la lámina visible. "zona" es el rectángulo donde debe caber el contenido.
const REVISAR_LAMINA = `(${function (movil) {
    const visible = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.01; };
    const nombre = el => (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : el.tagName.toLowerCase());
    const texto = el => (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50);
    const lamina = movil ? window.__laminaActual : document.querySelector('.reveal .slides section.present:not(.stack)') || document.querySelector('.reveal .slides section.present');
    const out = { errores: [], avisos: [] };
    if (!lamina) return out;

    // 1) Contenido que se sale
    if (movil) {
        const ancho = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > ancho + 1) out.errores.push(`la página tiene scroll horizontal (${document.documentElement.scrollWidth}px de ancho en una pantalla de ${ancho}px)`);
        const fuera = [...lamina.querySelectorAll('*')].filter(e => visible(e) && e.getBoundingClientRect().right > ancho + 2 && !e.closest('pre, .codigo, [data-desliza], .rack'));
        const raiz = fuera.filter(e => !fuera.includes(e.parentElement));
        if (raiz.length) out.errores.push('se sale por la derecha: ' + raiz.slice(0, 3).map(e => `${nombre(e)} «${texto(e)}»`).join(', '));
    } else {
        const zona = document.querySelector('.reveal .slides').getBoundingClientRect();
        const fuera = [...lamina.querySelectorAll('*')].filter(e => {
            if (!visible(e) || e.closest('.descubre-chip')) return false;
            const r = e.getBoundingClientRect();
            return r.bottom > zona.bottom + 4 || r.right > zona.right + 4 || r.left < zona.left - 4;
        });
        const raiz = fuera.filter(e => !fuera.includes(e.parentElement));
        if (raiz.length) out.errores.push('el contenido se sale de la lámina: ' + raiz.slice(0, 3).map(e => `${nombre(e)} «${texto(e)}»`).join(', '));
    }

    // 2) Notas y avisos pegados al bloque de arriba
    for (const n of lamina.querySelectorAll('.nota, .retro:not(:empty), .pista')) {
        if (!visible(n)) continue;
        let prev = n.previousElementSibling;
        while (prev && !visible(prev)) prev = prev.previousElementSibling;
        if (!prev || getComputedStyle(prev).position === 'absolute') continue;
        const hueco = n.getBoundingClientRect().top - prev.getBoundingClientRect().bottom;
        if (hueco < 8 && hueco > -200) out.avisos.push(`${nombre(n)} «${texto(n)}» está pegada a ${nombre(prev)} (${Math.round(hueco)}px de separación)`);
    }

    // 3) Íconos que no existen y textos de plantilla
    const faltan = [...new Set([...lamina.querySelectorAll('svg use')].map(u => u.getAttribute('href')).filter(h => h && h.startsWith('#') && !document.querySelector(h)))];
    if (faltan.length) out.errores.push('íconos que no existen en comun/iconos.js: ' + faltan.join(', '));
    // <i data-icono> dentro de un dibujo SVG: no se ve, o sale gigante (HTML no vale dentro de SVG)
    const enSvg = [...lamina.querySelectorAll('svg text svg, svg text i, svg > svg.ico:not([width])')];
    if (enSvg.length) out.errores.push(`hay ${enSvg.length} ícono(s) metidos dentro de un dibujo SVG; ahí se ponen como <svg x y width height><use href="#i-nombre"/></svg>`);
    const sinIcono = [...lamina.querySelectorAll('i[data-icono]')].map(i => i.dataset.icono);
    if (sinIcono.length) out.errores.push('íconos que no se pintaron (no están en comun/iconos.js): ' + [...new Set(sinIcono)].join(', '));
    const m = (lamina.innerText || '').match(/\[\[[^\]]*\]\]/);
    if (m) out.avisos.push('se ve un texto de la plantilla sin reemplazar: ' + m[0]);
    return out;
}})`;

/* ---------- Revisión de un OVA ---------- */
async function revisarOva(pag, base, dir, modo) {
    const rel = relative(RAIZ, dir).split(sep).join('/');
    const url = `${base}/${rel}/`;
    const movil = modo === 'celular';
    const problemas = { errores: [], avisos: [] };
    const capturas = [];
    const carpeta = join(RAIZ, '_capturas', ...rel.split('/'));
    if (!opcion('--sin-capturas')) mkdirSync(carpeta, { recursive: true });

    // Errores de la página y archivos que no cargan
    const fallos = [];
    const oyente = (metodo, p) => {
        if (metodo === 'Runtime.exceptionThrown') fallos.push({ tipo: 'error', txt: 'error de JavaScript: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n')[0] });
        if (metodo === 'Runtime.consoleAPICalled' && p.type === 'error') fallos.push({ tipo: 'error', txt: 'la consola reporta: ' + p.args.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 160) });
        if (metodo === 'Network.responseReceived' && p.response.status >= 400 && !/\/favicon\.ico$/.test(p.response.url)) fallos.push({ tipo: p.response.url.startsWith(base) ? 'error' : 'aviso', txt: `no carga ${p.response.url.replace(base, '')} (${p.response.status})` });
        if (metodo === 'Network.loadingFailed' && !p.canceled) fallos.push({ tipo: 'aviso', txt: 'falló una descarga: ' + (p.errorText || '') });
    };
    pag.oyentes.length = 0; pag.oyentes.push(oyente);

    await pag.enviar('Emulation.setDeviceMetricsOverride', movil
        ? { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }
        : { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await pag.enviar('Emulation.setTouchEmulationEnabled', { enabled: movil });
    // Con movimiento reducido el motor termina las animaciones al instante: las capturas salen completas
    await pag.enviar('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await pag.enviar('Page.navigate', { url: url + '?revision=' + Date.now() });
    await pag.cargada();
    await pag.evaluar(`new Promise(r => { const t = Date.now(); (function mira() { if (window.OVA && document.fonts.status === 'loaded' && (document.querySelector('.modo-movil') || (window.Reveal && Reveal.isReady && Reveal.isReady())) || Date.now() - t > 8000) r(); else setTimeout(mira, 100); })(); })`);
    await espera(600);

    const esMovil = await pag.evaluar(`!!document.querySelector('.modo-movil')`);
    if (movil && !esMovil) problemas.errores.push('en el celular no se activó el modo de lectura vertical (.modo-movil)');

    let laminas;
    if (movil) {
        laminas = await pag.evaluar(`(window.__laminas = [...document.querySelectorAll('.reveal .slides section')].filter(s => !s.querySelector('section'))).map((s, i) => (s.closest('.slides > section')?.id || '') + ' ' + i)`);
    } else {
        laminas = await pag.evaluar(`Reveal.getSlides().map(s => { const i = Reveal.getIndices(s); return (s.closest('.slides > section')?.id || '') + ' ' + i.h + '.' + (i.v || 0); })`);
    }

    for (let i = 0; i < laminas.length; i++) {
        if (movil) {
            await pag.evaluar(`(() => { const s = window.__laminas[${i}]; window.__laminaActual = s; s.scrollIntoView({ block: 'start' }); })()`);
        } else {
            await pag.evaluar(`(() => { const s = Reveal.getSlides()[${i}]; const x = Reveal.getIndices(s); Reveal.slide(x.h, x.v || 0); Reveal.getCurrentSlide().querySelectorAll('.fragment').forEach(f => f.classList.add('visible')); })()`);
        }
        await espera(movil ? 450 : 350);
        const r = await pag.evaluar(`${REVISAR_LAMINA}(${movil})`);
        const etiqueta = `lámina ${i + 1} (${laminas[i].trim()})`;
        r.errores.forEach(t => problemas.errores.push(`${etiqueta}: ${t}`));
        r.avisos.forEach(t => problemas.avisos.push(`${etiqueta}: ${t}`));

        if (!opcion('--sin-capturas')) {
            let clip;
            if (movil) {
                const c = await pag.evaluar(`(() => { const r = window.__laminaActual.getBoundingClientRect(); return { x: 0, y: r.top + scrollY, width: document.documentElement.clientWidth, height: Math.min(r.height, 2400) }; })()`);
                clip = { ...c, scale: 1 };
            }
            const { data } = await pag.enviar('Page.captureScreenshot', { format: 'jpeg', quality: 72, ...(clip ? { clip, captureBeyondViewport: true } : {}) });
            const archivo = `${modo}-${String(i + 1).padStart(2, '0')}.jpg`;
            writeFileSync(join(carpeta, archivo), Buffer.from(data, 'base64'));
            capturas.push({ archivo, etiqueta, problemas: [...r.errores, ...r.avisos] });
        }
    }

    // Recorre la evaluación hasta el final (mismos botones que usa el estudiante)
    if (!movil) {
        const quiz = await pag.evaluar(`(async () => {
            const sl = ms => new Promise(r => setTimeout(r, ms));
            const sec = document.getElementById('evaluacion'); if (!sec) return 'sin sección';
            const x = Reveal.getIndices(sec); Reveal.slide(x.h, 0); await sl(300);
            let n = 0;
            while (document.querySelector('[data-quiz-tarjeta] .quiz-opcion, [data-quiz-tarjeta] .quiz-hueco') && n++ < 40) {
                const op = document.querySelector('[data-quiz-tarjeta] .quiz-opcion');
                if (op) op.click(); else { const h = document.querySelector('[data-quiz-tarjeta] .quiz-hueco'); h.value = 'x'; h.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-quiz-tarjeta] .btn')?.click(); }
                await sl(80);
                const sig = [...document.querySelectorAll('[data-quiz-tarjeta] .btn')].pop(); sig && sig.click(); await sl(80);
            }
            return document.querySelector('[data-quiz-tarjeta]')?.innerText.slice(0, 80) || 'sin tarjeta';
        })()`);
        if (!/\d+\s*de\s*\d+/.test(quiz)) problemas.errores.push('la evaluación no llega a la pantalla de resultados (quedó en: «' + quiz.replace(/\s+/g, ' ') + '»)');
    }

    for (const f of fallos) (f.tipo === 'error' ? problemas.errores : problemas.avisos).push(f.txt);
    problemas.errores = [...new Set(problemas.errores)];
    problemas.avisos = [...new Set(problemas.avisos)];
    return { rel, modo, laminas: laminas.length, problemas, capturas, carpeta };
}

/* Hoja de revisión: todas las capturas de un OVA en una página */
function hojaRevision(rel, resultados) {
    const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const bloques = resultados.map(r => `
<h2>${r.modo === 'celular' ? 'Celular (390 px)' : 'Computador (1280 × 800)'} · ${r.laminas} láminas</h2>
${r.problemas.errores.length + r.problemas.avisos.length ? `<ul class="prob">${r.problemas.errores.map(t => `<li class="e">❌ ${esc(t)}</li>`).join('')}${r.problemas.avisos.map(t => `<li class="a">⚠️ ${esc(t)}</li>`).join('')}</ul>` : '<p class="ok">✅ Sin problemas</p>'}
<div class="rejilla ${r.modo}">${r.capturas.map(c => `<figure class="${c.problemas.length ? 'con' : ''}"><a href="${c.archivo}" target="_blank"><img src="${c.archivo}" loading="lazy" alt=""></a><figcaption>${esc(c.etiqueta)}${c.problemas.map(p => `<br><b>${esc(p)}</b>`).join('')}</figcaption></figure>`).join('')}</div>`).join('');
    return `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Revisión · ${esc(rel)}</title>
<style>body{font:15px system-ui,sans-serif;margin:24px;color:#1e293b;background:#f8fafc}h1{font-size:20px}h2{margin-top:32px;font-size:17px}
.rejilla{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}.rejilla.celular{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}
figure{margin:0;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:6px}figure.con{border:2px solid #f59e0b}img{width:100%;display:block;border-radius:4px}
figcaption{font-size:12px;color:#64748b;margin-top:4px}figcaption b{color:#b45309;font-weight:600}.prob li.e{color:#b91c1c}.prob li.a{color:#b45309}.ok{color:#15803d}</style></head>
<body><h1>Revisión visual · ${esc(rel)}</h1><p>Generada por scripts/revisar-ova.mjs el ${new Date().toLocaleString('es-CO')}. Clic en una captura para verla en grande.</p>${bloques}</body></html>`;
}

/* ---------- Programa ---------- */
const chrome = rutaChrome();
if (!chrome) { console.error('No encontré Google Chrome ni Microsoft Edge. Indica la ruta con --chrome <ruta>.'); process.exit(2); }

const puertoWeb = await puertoLibre();
const servidor = spawn(process.execPath, [join(RAIZ, 'scripts', 'servir.mjs'), String(puertoWeb)], { stdio: 'ignore' });
const base = `http://127.0.0.1:${puertoWeb}`;
const perfil = mkdtempSync(join(tmpdir(), 'revisar-ova-'));
const puertoDev = await puertoLibre();
const navegador = spawn(chrome, ['--headless=new', `--remote-debugging-port=${puertoDev}`, `--user-data-dir=${perfil}`, '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });

let codigo = 0;
const cerrarTodo = () => { try { navegador.kill(); } catch { } try { servidor.kill(); } catch { } setTimeout(() => { try { rmSync(perfil, { recursive: true, force: true }); } catch { } }, 500); };
process.on('SIGINT', () => { cerrarTodo(); process.exit(130); });

try {
    await esperarHttp(base + '/');
    await esperarHttp(`http://127.0.0.1:${puertoDev}/json/version`);
    const nueva = await (await fetch(`http://127.0.0.1:${puertoDev}/json/new?about:blank`, { method: 'PUT' })).json();
    const cdp = await conectar(nueva.webSocketDebuggerUrl);
    const oyentes = [];
    let alCargar = null;
    cdp.escuchar((m, p) => { if (m === 'Page.loadEventFired' && alCargar) { alCargar(); alCargar = null; } oyentes.forEach(f => f(m, p)); });
    const pag = {
        oyentes,
        enviar: cdp.enviar,
        cargada: () => new Promise(r => { alCargar = r; setTimeout(r, 15000); }),
        evaluar: async expr => {
            const r = await cdp.enviar('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
            if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
            return r.result.value;
        }
    };
    await cdp.enviar('Page.enable'); await cdp.enviar('Runtime.enable'); await cdp.enviar('Network.enable');
    await cdp.enviar('Network.setCacheDisabled', { cacheDisabled: true });

    const modos = opcion('--solo-escritorio') ? ['escritorio'] : opcion('--solo-celular') ? ['celular'] : ['escritorio', 'celular'];
    let totalE = 0, totalA = 0;
    for (const dir of ovas) {
        const resultados = [];
        for (const modo of modos) {
            try { resultados.push(await revisarOva(pag, base, dir, modo)); }
            catch (e) { resultados.push({ rel: relative(RAIZ, dir).split(sep).join('/'), modo, laminas: 0, capturas: [], problemas: { errores: ['la revisión no pudo terminar: ' + e.message.split('\n')[0]], avisos: [] } }); }
        }
        const rel = resultados[0].rel;
        console.log(`\n■ ${rel}`);
        for (const r of resultados) {
            const { errores, avisos } = r.problemas;
            totalE += errores.length; totalA += avisos.length;
            console.log(`  ${r.modo === 'celular' ? 'Celular   ' : 'Computador'} · ${r.laminas} láminas · ${errores.length ? '❌ ' + errores.length + ' error(es)' : '✅ sin errores'}${avisos.length ? ' · ⚠️  ' + avisos.length + ' aviso(s)' : ''}`);
            errores.forEach(t => console.log('     ❌ ' + t));
            avisos.forEach(t => console.log('     ⚠️  ' + t));
        }
        if (!opcion('--sin-capturas')) {
            const hoja = join(RAIZ, '_capturas', ...rel.split('/'), 'revision.html');
            writeFileSync(hoja, hojaRevision(rel, resultados));
            console.log('  Capturas: ' + relative(RAIZ, hoja).split(sep).join('/'));
        }
    }
    console.log(`\n${totalE ? '🚫' : '✅'} Revisión visual: ${ovas.length} OVA(s), ${totalE} error(es), ${totalA} aviso(s).`);
    if (totalE) codigo = 1;
    cdp.cerrar();
} catch (e) {
    console.error('La revisión falló: ' + e.message);
    codigo = 2;
} finally {
    cerrarTodo();
}
setTimeout(() => process.exit(codigo), 700);
