/* =========================================================
   OVA · Proyecto final integrador (familia Laboratorio)
   Lo común (diapositivas, XP, misiones, evaluación) lo hace
   comun/motor.js. Aquí van las piezas de laboratorio y lo propio del OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-proyecto-final-web-v1',
        xpMax: 130,
        descubrimientos: ['rfc', 'capas', 'etapas', 'pruebas'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { $, $$ } = ova;

    /* ---- inicio piezas comunes (las mismas en los OVAs de Introducción a la programación web) ---- */
    // Piezas de laboratorio: colorear código, traza paso a paso con navegador simulado,
    // editor con vista previa y requisitos, completar código, clasificar, ordenar y explorar.
    function Piezas(ova) {
        const { $, $$, I, descubrir, completarMision, retro } = ova;
        const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const sacudir = el => gsap.fromTo(el, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const latir = el => gsap.fromTo(el, { scale: 1.04 }, { scale: 1, duration: .4 });
        const norm = s => String(s).replace(/[“”]/g, '"').replace(/'/g, '"').replace(/\s+/g, '');

        /* ---------- Colorear código (html, css, js) ---------- */
        const REGLAS = {
            html: [ [/<!--[\s\S]*?-->/y, 'cm'], [/<\/?[!a-zA-Z][\w-]*/y, 'kw'], [/\/?>/y, 'kw'], [/"[^"\n]*"/y, 'str']],
            css: [ [/\/\*[\s\S]*?\*\//y, 'cm'], [/@[\w-]+/y, 'kw'], [/[^{}\s;][^{};\n]*?(?=\s*\{)/y, 'kw'], [/[a-z-]+(?=\s*:)/y, 'pr'],
                [/"[^"\n]*"|'[^'\n]*'/y, 'str'], [/#[0-9a-fA-F]{3,8}\b/y, 'num'], [/(?<![\w-])-?\d*\.?\d+(?:px|em|rem|%|fr|vh|vw|s)?/y, 'num']],
            js: [ [/\/\/[^\n]*/y, 'cm'], [/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/y, 'str'],
                [/\b(?:let|const|var|function|return|if|else|for|while|do|switch|case|break|default|new|true|false|null|undefined|typeof|of|in)\b/y, 'kw'],
                [/[A-Za-z_$][\w$]*/y, ''], [/\d+(?:\.\d+)?/y, 'num']]
        };
        function colorear(texto, lang) {
            const reglas = REGLAS[lang] || [];
            let out = '', plano = '', i = 0;
            while (i < texto.length) {
                let hecho = false;
                for (const [re, cls] of reglas) {
                    re.lastIndex = i;
                    const m = re.exec(texto);
                    if (m && m[0].length) {
                        out += esc(plano) + (cls ? `<span class="${cls}">${esc(m[0])}</span>` : esc(m[0]));
                        plano = ''; i += m[0].length; hecho = true; break;
                    }
                }
                if (!hecho) plano += texto[i++];
            }
            return out + esc(plano);
        }
        /** Colorea todos los <pre data-lang="html|css|js"><code>…</code></pre> de la página. */
        function colorearTodo() {
            $$('pre[data-lang] > code').forEach(c => { c.innerHTML = colorear(c.textContent, c.parentElement.dataset.lang); });
        }

        /* ---------- Contar cosas vistas para un descubrimiento ---------- */
        const vistos = {};
        function ver(id, item, total, origen) {
            (vistos[id] = vistos[id] || new Set()).add(item);
            if (vistos[id].size >= total) descubrir(id, origen);
            return vistos[id].size;
        }

        /* ---------- Navegador simulado ---------- */
        const PAGINA = (cuerpo, css = '') => `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><base target="_blank"><style>body{font-family:Arial,sans-serif;margin:12px;color:#1e293b}img{max-width:100%}${css}</style></head><body>${cuerpo}</body></html>`;
        function mostrar(marco, html) { if (marco) marco.srcdoc = html; }

        /* ---------- Traza paso a paso: el código se escribe y el navegador cambia ----------
           <div class="traza-web" data-traza="id"> con .tw-pestanas, pre.codigo>code, .navegador>iframe,
           .traza-nota, [data-paso-n] y los botones data-accion="traza-sig" / "traza-ini" (data-traza-id). */
        const trazas = {};
        function traza(id, cfg) {
            const raiz = $(`[data-traza="${id}"]`); if (!raiz) return;
            const codigo = $('pre code', raiz), caja = $('pre', raiz), marco = $('iframe', raiz), nota = $('.traza-nota', raiz);
            const pestanas = $('.tw-pestanas', raiz), cuenta = $('[data-paso-n]', raiz), sig = $('[data-accion="traza-sig"]', raiz);
            const lineas = {};
            for (const [n, a] of Object.entries(cfg.archivos)) lineas[n] = a.texto.split('\n').map(l => colorear(l, a.lang));
            const nombres = Object.keys(cfg.archivos);
            let k = -1;
            function pintar() {
                const p = k < 0 ? { archivo: nombres[0], hasta: 0, nota: cfg.inicio, vista: cfg.vistaInicial || '' } : cfg.pasos[k];
                if (pestanas) pestanas.innerHTML = nombres.map(n => `<span class="${n === p.archivo ? 'on' : ''}">${esc(n)}</span>`).join('');
                const ls = lineas[p.archivo], hasta = p.hasta == null ? ls.length : p.hasta, activas = p.activa || [];
                const idx = p.lineas || [...Array(hasta).keys()];
                codigo.innerHTML = idx.map(i => `<span class="linea${activas.includes(i) ? ' activa' : ''}">${ls[i] || ' '}</span>`).join('') || '<span class="cm">(archivo vacío)</span>';
                const a = $('.linea.activa', codigo);
                if (a) caja.scrollTop = Math.max(0, a.offsetTop - caja.clientHeight / 2);
                nota.innerHTML = p.nota || '';
                if (p.vista !== undefined) mostrar(marco, p.vista);
                if (cuenta) cuenta.textContent = `Paso ${k + 1} de ${cfg.pasos.length}`;
                if (sig) sig.disabled = k >= cfg.pasos.length - 1;
                if (cfg.alPaso) cfg.alPaso(k, p);
            }
            trazas[id] = {
                sig(b) { if (k < cfg.pasos.length - 1) { k++; pintar(); if (k === cfg.pasos.length - 1 && cfg.desc) descubrir(cfg.desc, b); } },
                ini() { k = -1; pintar(); }
            };
            pintar();
        }

        /* ---------- Editor con vista previa y requisitos ----------
           <div class="editor" data-editor="m1"> textarea, ul.requisitos li[data-req], .navegador iframe
           Botones: data-accion="editor-revisar" y "editor-copiar" con data-editor-id="m1". */
        const editores = {};
        function editor(id, cfg) {
            const raiz = $(`[data-editor="${id}"]`); if (!raiz) return;
            const ta = $('textarea', raiz), marco = $('iframe', raiz), reqs = $$('[data-req]', raiz);
            const clave = 'lab-editor-' + location.pathname + '-' + id;
            try { const g = localStorage.getItem(clave); if (g) ta.value = g; } catch { /* sin almacenamiento */ }
            const estado = {};
            function revisar() {
                const doc = marco.contentDocument; if (!doc || !doc.body) return;
                reqs.forEach(li => {
                    let v = false;
                    try { v = !!cfg.requisitos[li.dataset.req](doc, ta.value, marco.contentWindow); } catch { v = false; }
                    estado[li.dataset.req] = v; li.classList.toggle('ok', v);
                });
            }
            marco.addEventListener('load', revisar);
            let t = null;
            const actualizar = () => { mostrar(marco, cfg.armar(ta.value)); try { localStorage.setItem(clave, ta.value); } catch { /* nada */ } };
            ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(actualizar, 350); });
            ta.addEventListener('keydown', e => {
                if (e.key !== 'Tab') return;
                e.preventDefault();
                const i = ta.selectionStart;
                ta.setRangeText('  ', i, ta.selectionEnd, 'end');
                ta.dispatchEvent(new Event('input'));
            });
            actualizar();
            editores[id] = {
                revisar(b) {
                    revisar();
                    const faltan = reqs.filter(li => !estado[li.dataset.req]);
                    if (faltan.length) { retro(id, false, `Te falta: ${faltan.map(li => esc(li.dataset.falta || li.textContent)).join(' · ')}`); sacudir(raiz); return; }
                    const nueva = completarMision(id, cfg.insignia, cfg.xp, b);
                    retro(id, true, nueva ? cfg.fin : '¡Todo en orden! Ya habías completado esta misión.');
                },
                copiar(b) {
                    const listo = () => { retro(id, true, 'Código copiado. Pégalo en tu editor (VS Code o Codi.link) para entregarlo.'); };
                    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(ta.value).then(listo, () => { ta.select(); document.execCommand('copy'); listo(); });
                    else { ta.select(); document.execCommand('copy'); listo(); }
                    b.blur();
                }
            };
        }
        /** Color de un rgb() de getComputedStyle: tono (0–360), saturación y luz (0–1). */
        function hsl(rgb) {
            const m = String(rgb).match(/[\d.]+/g); if (!m) return null;
            const [r, g, b] = m.slice(0, 3).map(n => n / 255), a = m[3] === undefined ? 1 : +m[3];
            const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
            if (a === 0) return null;
            let h = 0, s = 0;
            if (d) {
                s = d / (1 - Math.abs(2 * l - 1));
                h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
                h = (h * 60 + 360) % 360;
            }
            return { h, s, l };
        }
        const TONOS = { rojo: [345, 15], naranja: [15, 45], amarillo: [45, 72], verde: [72, 170], azul: [170, 260], morado: [260, 345] };
        function esTono(rgb, nombre) {
            const c = hsl(rgb); if (!c || c.s < .25 || c.l < .08 || c.l > .97) return false;
            const [a, b] = TONOS[nombre];
            return a < b ? c.h >= a && c.h < b : c.h >= a || c.h < b;
        }
        const estilo = (doc, sel, prop) => { const el = doc.querySelector(sel); return el ? getComputedStyle(el)[prop] : ''; };

        /* ---------- Completar código ----------
           <div class="m1-codigo" data-completar="m1"> con <input> en orden; botón data-accion="completar-revisar" data-completar-id="m1".
           cfg.respuestas: una lista de respuestas válidas por cada input. cfg.alAcertar() se llama al tener todo bien. */
        const completar = {};
        function completarCodigo(id, cfg) {
            const raiz = $(`[data-completar="${id}"]`); if (!raiz) return;
            const inputs = $$('input', raiz);
            inputs.forEach(inp => {
                inp.setAttribute('autocomplete', 'off'); inp.setAttribute('spellcheck', 'false'); inp.setAttribute('autocapitalize', 'off');
                inp.addEventListener('input', () => inp.classList.remove('ok', 'mal'));
            });
            completar[id] = {
                listo: false,
                revisar(b) {
                    let bien = 0, letras = false;
                    inputs.forEach((inp, i) => {
                        const ok = (cfg.respuestas[i] || []).some(r => norm(r) === norm(inp.value));
                        inp.classList.toggle('ok', ok); inp.classList.toggle('mal', !ok); if (ok) bien++;
                        else if ((cfg.respuestas[i] || []).some(r => norm(r).toLowerCase() === norm(inp.value).toLowerCase())) letras = true;
                    });
                    if (bien < inputs.length) { retro(id, false, `${bien} de ${inputs.length} espacios correctos. ${letras ? 'Ojo con las mayúsculas y minúsculas: JavaScript las distingue. ' : ''}${cfg.pista || 'Revisa los que están en rojo.'}`); sacudir(raiz); return; }
                    this.listo = true;
                    retro(id, true, cfg.listo || '¡Código correcto! Ahora pruébalo.');
                    if (cfg.alAcertar) cfg.alAcertar(b);
                }
            };
        }

        /* ---------- Clasificar (descubrimiento) ----------
           <div class="clasif" data-clasif="desc-id"> <div class="m3-caso" data-correcta="x"><p>…</p><div><button data-clase="x">…</button>…</div></div>…
           <p class="retro" data-clasif-retro="desc-id"></p> */
        function clasificar(b) {
            const caso = b.closest('.m3-caso'), grupo = b.closest('[data-clasif]');
            if (!caso || !grupo || caso.classList.contains('resuelto')) return;
            const id = grupo.dataset.clasif, r = $(`[data-clasif-retro="${id}"]`);
            $$('button', caso).forEach(x => x.classList.remove('mal'));
            const ok = b.dataset.clase === caso.dataset.correcta;
            if (ok) { b.classList.add('ok'); caso.classList.add('resuelto'); latir(caso); } else { b.classList.add('mal'); sacudir(caso); }
            const total = $$('.m3-caso', grupo).length, hechos = $$('.m3-caso.resuelto', grupo).length;
            if (r) {
                r.className = 'retro ' + (ok ? 'ok' : 'mal');
                r.innerHTML = hechos === total ? (grupo.dataset.fin || '¡Todo clasificado!') : ok ? (caso.dataset.porque || `¡Bien! ${hechos} de ${total}.`) : (caso.dataset.pista || 'No va ahí. Intenta otra vez.');
            }
            if (hechos === total) descubrir(id, b);
        }

        /* ---------- Ordenar (misión) ----------
           <div class="secuencia" data-secuencia="m3" data-puntos="30" data-insignia="m3" data-fin="…">
             <ol class="sec-destino"></ol> <div class="sec-opciones"><button data-paso="0">…</button>…</div>
           Los botones se muestran mezclados; el estudiante los toca en el orden correcto. */
        function prepararSecuencias() {
            $$('[data-secuencia]').forEach(s => {
                const caja = $('.sec-opciones', s);
                ova.mezclar($$('button', caja)).forEach(b => caja.appendChild(b));
            });
        }
        function ordenar(b) {
            const s = b.closest('[data-secuencia]'), id = s.dataset.secuencia, destino = $('.sec-destino', s);
            const siguiente = $$('li', destino).length;
            if (+b.dataset.paso !== siguiente) {
                b.classList.add('mal'); sacudir(b);
                setTimeout(() => b.classList.remove('mal'), 700);
                retro(id, false, s.dataset.pista || 'Ese no va todavía. ¿Qué va antes?');
                return;
            }
            const li = document.createElement('li'); li.innerHTML = b.innerHTML; destino.appendChild(li);
            b.remove(); latir(li);
            if (!$$('.sec-opciones button', s).length) {
                const nueva = completarMision(id, s.dataset.insignia, +s.dataset.puntos || 0, li);
                retro(id, true, nueva ? s.dataset.fin : '¡Orden correcto! Ya habías completado esta misión.');
            } else retro(id, true, `${siguiente + 1} en su lugar.`);
        }

        /* ---------- Marcar partes de un código (descubrimiento) ----------
           <div data-anatomia="desc-id"> <span class="marca" data-marca="x"> en el código y botones data-marcar="x" data-texto="…"
           y <p class="anatomia-nota"> para la explicación. */
        function marcar(b) {
            const raiz = b.closest('[data-anatomia]'), id = raiz.dataset.anatomia, parte = b.dataset.marcar;
            $$('.marca', raiz).forEach(m => m.classList.toggle('on', m.dataset.marca === parte));
            $$('[data-marcar]', raiz).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            const nota = $('.anatomia-nota', raiz); if (nota) { nota.innerHTML = b.dataset.texto || ''; gsap.fromTo(nota, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3 }); }
            ver(id, parte, $$('[data-marcar]', raiz).length, b);
        }

        /* ---------- Pestañas (descubrimiento al verlas todas) ----------
           <div data-pestanas="desc-id"> botones data-pestana="k" y paneles data-panel="k". */
        function pestana(b) {
            const raiz = b.closest('[data-pestanas]'), id = raiz.dataset.pestanas, k = b.dataset.pestana;
            $$('[data-pestana]', raiz).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            $$('[data-panel]', raiz).forEach(p => { p.hidden = p.dataset.panel !== k; });
            const panel = $(`[data-panel="${k}"]`, raiz);
            if (panel) { gsap.fromTo(panel, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .3 }); $$('iframe[data-html]', panel).forEach(f => { if (!f.srcdoc) mostrar(f, PAGINA(f.dataset.html, f.dataset.css || '')); }); }
            if (raiz.dataset.pestanas) ver(id, k, $$('[data-pestana]', raiz).length, b);
        }

        /* ---------- Consola de salida ---------- */
        function consola(el) {
            return {
                log(txt, cls = '') { const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = txt; el.appendChild(d); el.scrollTop = el.scrollHeight; },
                limpiar() { el.innerHTML = ''; }
            };
        }

        /* Acciones y clics comunes: se suman a los del OVA en ova.arrancar */
        const acciones = {
            'traza-sig': b => trazas[b.closest('[data-traza]').dataset.traza].sig(b),
            'traza-ini': b => trazas[b.closest('[data-traza]').dataset.traza].ini(b),
            'editor-revisar': b => editores[b.dataset.editorId].revisar(b),
            'editor-copiar': b => editores[b.dataset.editorId].copiar(b),
            'completar-revisar': b => completar[b.dataset.completarId].revisar(b)
        };
        function alClic(b) {
            if (b.dataset.clase !== undefined && b.closest('[data-clasif]')) { clasificar(b); return true; }
            if (b.dataset.paso !== undefined && b.closest('[data-secuencia]')) { ordenar(b); return true; }
            if (b.dataset.marcar !== undefined) { marcar(b); return true; }
            if (b.dataset.pestana !== undefined) { pestana(b); return true; }
            if (b.dataset.descubrir) { descubrir(b.dataset.descubrir, b); return true; }
            return false;
        }
        function iniciar() {
            colorearTodo(); prepararSecuencias();
            $$('iframe[data-html]').forEach(f => { if (!f.closest('[data-panel][hidden]')) mostrar(f, PAGINA(f.dataset.html, f.dataset.css || '')); });
        }

        return { esc, colorear, ver, PAGINA, mostrar, traza, editor, completarCodigo, completar, consola, hsl, esTono, estilo, sacudir, latir, norm, acciones, alClic, iniciar };
    }
    /* ---- fin piezas comunes ---- */

    /* ---------- Preguntas que abren los descubrimientos de exploración ---------- */
    const PREGUNTAS = {
        rfc: { p: '«Al pulsar <b>Pagar</b> aparece el total de la compra». ¿Qué pregunta del RFC responde?',
            ops: [ ['¿Cómo se comporta?'], ['¿Qué se construye?', 'Eso sería nombrar páginas, secciones o elementos.'], ['¿Qué reglas cumple?', 'Una regla es una condición obligatoria, como «debe verse bien en celular». Aquí algo ocurre al pulsar.']],
            bien: 'Cuenta qué pasa cuando alguien usa el sitio.' },
        pruebas: { p: 'La consola muestra un error en <code>app.js:12</code>. ¿Qué haces primero?',
            ops: [ ['Revisar la línea 12 de <code>app.js</code>'], ['Revisar la línea 12 de <code>index.html</code>', 'Mira bien el nombre del archivo.'], ['Probar con otro ancho de pantalla', 'El ancho no corrige un error del código.']],
            bien: 'La consola da el archivo y el número de línea.' }
    };

    /* ---------- Comprobación tras explorar ----------
       Abrir o tocar no da XP: al explorarlo todo aparece una pregunta corta en la misma lámina
       y el descubrimiento se gana al responder bien. En el HTML va un
       <div class="comprueba" data-comprueba="id" aria-live="polite" hidden></div>.
       PREGUNTAS[id] = { p, ops: [[correcta], [otra, pista], …], bien } */
    const descubrir = (id, origen) => {
        const q = PREGUNTAS[id], caja = $(`[data-comprueba="${id}"]`);
        if (!q || !caja) return ova.descubrir(id, origen);
        if (ova.estado.descubrimientos[id] || !caja.hidden) return;
        caja.innerHTML = `<p><b>Compruébalo:</b> ${q.p}</p><div class="comprueba-ops"></div><p class="retro"></p>`;
        const r = $('.retro', caja);
        let listo = false;
        ova.mezclar(q.ops.map(([texto, pista]) => ({ texto, pista }))).forEach(o => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'chip-btn'; b.innerHTML = o.texto;
            b.addEventListener('click', () => {
                if (listo) return;
                $$('button', caja).forEach(x => x.classList.remove('mal'));
                listo = !o.pista;
                b.classList.add(listo ? 'ok' : 'mal');
                r.className = 'retro ' + (listo ? 'ok' : 'mal');
                r.innerHTML = listo ? `¡Correcto! ${q.bien}` : `Todavía no. ${o.pista} Intenta otra vez.`;
                if (listo) { $$('button', caja).forEach(x => x.setAttribute('aria-disabled', 'true')); ova.descubrir(id, b); }
            });
            $('.comprueba-ops', caja).appendChild(b);
        });
        caja.hidden = false;
        gsap.fromTo(caja, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .35 });
        if (ova.MOVIL) caja.scrollIntoView({ block: 'nearest' });
    };

    const P = Piezas(Object.assign({}, ova, { descubrir }));

    /* ---------- Por etapas: una tarjeta de producto ---------- */
    const HTML = `<article class="producto">
  <h2>Sombrero vueltiao</h2>
  <p>Caña flecha, tejido en Tuchín</p>
  <button id="agregar">Agregar</button>
  <p id="total">En el carrito: 0</p>
</article>`;
    const CSS = `.producto {
  border-radius: 14px;
  padding: 20px;
  background: #f0fdf4;
  text-align: center;
}
button {
  background: #16a34a;
  color: white;
  padding: 10px 20px;
  border: 0;
  border-radius: 8px;
}
@media (max-width: 600px) {
  button { width: 100%; }
}`;
    const JS = `const boton = document.getElementById("agregar");
const total = document.getElementById("total");
let cantidad = 0;

boton.addEventListener("click", () => {
  cantidad++;
  total.textContent = "En el carrito: " + cantidad;
});`;
    const trozoCss = n => CSS.split('\n').slice(0, n).join('\n');
    const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    const PASOS = [
        { archivo: 'index.html', activa: rango(0, 5), vista: P.PAGINA(HTML), nota: '<b>1. Estructura.</b> El HTML pone todo el contenido. Se ve simple, pero ya está completo y en orden.' },
        { archivo: 'estilos.css', hasta: 5, activa: rango(0, 4), vista: P.PAGINA(HTML, trozoCss(5)), nota: '<b>2. Diseño.</b> El CSS convierte el artículo en una tarjeta, sin tocar el HTML.' },
        { archivo: 'estilos.css', hasta: 12, activa: rango(5, 11), vista: P.PAGINA(HTML, trozoCss(12)), nota: 'El botón toma el color de la marca. Todavía no hace nada al pulsarlo.' },
        { archivo: 'estilos.css', activa: rango(12, 14), vista: P.PAGINA(HTML, CSS), nota: 'La <code>@media</code> lo adapta: en pantallas angostas el botón ocupa todo el ancho. Como esta vista es angosta, ya lo ves.' },
        { archivo: 'app.js', hasta: 3, activa: rango(0, 2), nota: '<b>3. Comportamiento.</b> JavaScript busca los elementos y prepara un contador.' },
        { archivo: 'app.js', activa: rango(4, 7), vista: P.PAGINA(HTML.replace('carrito: 0', 'carrito: <b>1</b>'), CSS), nota: 'Al hacer clic, la función suma uno y actualiza el texto: «En el carrito: 1». Cada etapa se probó antes de pasar a la siguiente.' }
    ];

    /* ---------- Prueba antes de entregar: la página en varios anchos ----------
       El iframe se dibuja al ancho pedido y se encoge para caber en su caja. */
    const TIENDA = P.PAGINA(
        '<header><h1>Artesanías de Tuchín</h1><nav><a>Inicio</a><a>Productos</a><a>Contacto</a></nav></header><main>' +
        [ ['Sombrero', '#bbf7d0'], ['Bolso', '#fde68a'], ['Pulsera', '#bae6fd'], ['Cinturón', '#fecdd3'], ['Aretes', '#ddd6fe'], ['Monedero', '#fed7aa']]
            .map(([n, c]) => `<article><div style="background:${c}"></div><h2>${n}</h2><button>Agregar</button></article>`).join('') + '</main>',
        'body{margin:0;font-size:18px}header{display:flex;justify-content:space-between;align-items:center;background:#166534;color:#fff;padding:12px 24px}h1{margin:0;font-size:28px}nav{display:flex;gap:18px}main{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding:20px}article{border:1px solid #e2e8f0;border-radius:12px;padding:12px;text-align:center}article div{height:70px;border-radius:8px}h2{font-size:20px;margin:8px 0}button{background:#16a34a;color:#fff;border:0;border-radius:8px;padding:8px 16px;font-size:16px}@media(max-width:800px){main{grid-template-columns:1fr 1fr}}@media(max-width:500px){header{flex-direction:column;gap:8px}main{grid-template-columns:1fr}}');
    let anchoActual = 1100;
    function ajustar() {
        const marco = $('[data-prueba-vista]'), caja = marco.parentElement, w = caja.clientWidth, h = caja.clientHeight;
        if (!w) return;
        const e = Math.min(1, w / anchoActual, anchoActual < 800 ? 330 / anchoActual + .25 : 1);
        Object.assign(marco.style, { width: anchoActual + 'px', height: Math.round(h / e) + 'px', transform: `scale(${e})`, marginLeft: Math.max(0, Math.round((w - anchoActual * e) / 2)) + 'px' });
    }
    const NOTAS_PRUEBA = {
        1100: '<b>Computador, 1100 px:</b> tres columnas y el menú al lado del nombre.',
        768: '<b>Tableta, 768 px:</b> el Grid pasa a dos columnas.',
        375: '<b>Celular, 375 px:</b> una columna y el menú debajo del nombre. Nada se sale por los lados.',
        consola: '¡Un error! En <code>app.js</code>, línea 5, <code>getElementById</code> devolvió <code>null</code>: el <code>id</code> del código no coincide con el del HTML. La consola dice <b>qué</b> falló y <b>dónde</b>.'
    };
    let consola;
    function probar(b) {
        const k = b.dataset.prueba;
        $$('[data-prueba]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        if (k === 'consola') {
            consola.limpiar();
            consola.log('Uncaught TypeError: Cannot read properties of null (reading \'addEventListener\')', 'error');
            consola.log('    en app.js:5');
        } else { anchoActual = +k; ajustar(); }
        $('[data-prueba-nota]').innerHTML = NOTAS_PRUEBA[k];
        P.ver('pruebas', k, 4, b);
    }

    /* ---------- Evaluación ---------- */
    const QUIZ = [
        { pregunta: 'En este curso, ¿a qué llamamos el RFC (Request for Comments) del proyecto?', opciones: ['Al código JavaScript del proyecto', 'Al documento técnico que define los requisitos del proyecto', 'A la herramienta con la que se diseña el sitio', 'Al servidor donde se publica el sitio'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! Dice qué construir, cómo se comporta y qué reglas cumple.' },
        { pregunta: '¿Cuál es el primer paso para desarrollar un proyecto web a partir de un RFC?', opciones: ['Escribir el código JavaScript', 'Analizar y comprender los requerimientos del RFC', 'Diseñar los estilos CSS', 'Publicar el sitio web'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! Primero se entiende lo que piden; después se construye.' },
        { pregunta: '¿Para qué se utilizan las etiquetas semánticas en HTML?', opciones: ['Para dar color al texto', 'Para estructurar el contenido de manera significativa y accesible', 'Para crear animaciones', 'Para conectar con bases de datos'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! header, nav, main o footer dicen qué es cada parte.' },
        { pregunta: '¿Cuál es el propósito de JavaScript en un proyecto web?', opciones: ['Estructurar el contenido', 'Dar estilo visual', 'Agregar interactividad y funcionalidad', 'Crear la base de datos'], correcta: 2, objetivo: 'o2', bien: '¡Correcto! JavaScript se encarga del comportamiento.' },
        { pregunta: '¿Qué debes hacer durante la fase de pruebas del proyecto?', opciones: ['Solo revisar el código una vez', 'Probar en diferentes navegadores y tamaños de pantalla', 'Eliminar todo el CSS', 'Cambiar todos los colores'], correcta: 1, objetivo: 'o3', bien: '¡Correcto! Tus usuarios tendrán equipos y navegadores distintos.' },
        { pregunta: '¿Qué son las buenas prácticas de desarrollo web?', opciones: ['Escribir código sin comentarios', 'Métodos y técnicas que garantizan la calidad, el mantenimiento y la eficiencia del código', 'Usar solo un color en todo el sitio', 'Entregar sin probar el código'], correcta: 1, objetivo: 'o3', bien: '¡Correcto! Hacen que tu código funcione bien y otros lo entiendan.' },
        { pregunta: '¿Qué tecnologías se integran en un proyecto web completo?', opciones: ['Solo HTML', 'Solo CSS y JavaScript', 'HTML, CSS y JavaScript', 'Solo JavaScript'], correcta: 2, objetivo: 'o4', bien: '¡Correcto! Estructura, diseño y comportamiento trabajan juntos.' },
        { pregunta: '¿En qué orden se recomienda desarrollar un proyecto web?', opciones: ['JavaScript, CSS, HTML', 'CSS, HTML, JavaScript', 'HTML, CSS, JavaScript', 'Todo al mismo tiempo, sin orden'], correcta: 2, objetivo: 'o4', bien: '¡Correcto! Primero la estructura, luego el diseño y al final la funcionalidad.' }
    ];

    ova.arrancar({
        animaciones: {},
        acciones: Object.assign({}, P.acciones),
        alClic: b => {
            if (P.alClic(b)) return;
            if (b.dataset.prueba) probar(b);
        },
        alIniciar: () => {
            P.iniciar();
            P.traza('etapas', {
                archivos: { 'index.html': { lang: 'html', texto: HTML }, 'estilos.css': { lang: 'css', texto: CSS }, 'app.js': { lang: 'js', texto: JS } },
                pasos: PASOS, desc: 'etapas', vistaInicial: P.PAGINA(''),
                inicio: 'Una tienda de artesanías de caña flecha de Tuchín pide una tarjeta de producto con un contador. Pulsa <b>Siguiente paso</b> y constrúyela por capas.'
            });
            consola = P.consola($('[data-consola="prueba"]'));
            const vista = $('[data-prueba-vista]');
            P.mostrar(vista, TIENDA);
            new ResizeObserver(ajustar).observe(vista.parentElement);
            ajustar();
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Estás listo para desarrollar tu proyecto.' } }
    });
})();
