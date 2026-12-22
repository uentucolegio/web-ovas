/* =========================================================
   OVA · Elementos y etiquetas HTML (familia Laboratorio)
   Lo común (diapositivas, XP, misiones por casos, evaluación) lo hace
   comun/motor.js. Aquí van las piezas de laboratorio y lo propio del OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-elementos-y-etiquetas-html-v1',
        xpMax: 150,
        descubrimientos: ['anatomia', 'etiquetas', 'primera', 'cabeza', 'partes'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { $, $$, registrar } = ova;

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
        anatomia: { p: 'En <code>&lt;img src="foto.jpg"&gt;</code>, ¿qué es <code>src="foto.jpg"</code>?',
            ops: [ ['Un atributo'], ['Una etiqueta de cierre', 'La de cierre lleva una barra <code>/</code>.'], ['El contenido', 'El contenido va entre la apertura y el cierre; esto está dentro de la etiqueta.']],
            bien: 'Va dentro de la etiqueta y agrega información: aquí, la ruta de la imagen.' },
        etiquetas: { p: 'Pedrito quiere mostrar los pasos para comprar numerados: 1, 2, 3. ¿Qué etiqueta usa?',
            ops: [ ['<code>&lt;ol&gt;</code>'], ['<code>&lt;ul&gt;</code>', '<code>&lt;ul&gt;</code> pone viñetas, no números.'], ['<code>&lt;h1&gt;</code>', '<code>&lt;h1&gt;</code> es para el título principal, no para una lista.']],
            bien: '<code>&lt;ol&gt;</code> numera los ítems y cada paso va en un <code>&lt;li&gt;</code>.' },
        partes: { p: 'Pedrito va a agregar una gorra al catálogo. ¿Con qué etiqueta envuelve ese producto?',
            ops: [ ['<code>&lt;article&gt;</code>'], ['<code>&lt;nav&gt;</code>', '<code>&lt;nav&gt;</code> agrupa los enlaces del menú.'], ['<code>&lt;footer&gt;</code>', '<code>&lt;footer&gt;</code> es el pie de la página.']],
            bien: 'Cada producto es un <code>&lt;article&gt;</code> con su imagen, nombre, precio y botón.' }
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

    /* ---------- Principales etiquetas: lo que muestra el navegador ---------- */
    const CAMISETA = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100"><path d="M38 8 L12 24 L24 42 L34 35 L34 94 L86 94 L86 35 L96 42 L108 24 L82 8 Q60 24 38 8Z" fill="#22c55e" stroke="#15803d" stroke-width="3"/></svg>');
    const VISTAS = {
        inicio: '<h1>Tienda de Pedrito</h1><p>Elige una etiqueta para verla aquí.</p>',
        h: '<h1>Tienda de Pedrito</h1><h2>Camisetas</h2><h3>Nuevos modelos</h3>',
        p: '<p>Camisetas personalizadas con tu diseño.</p><p>Envíos a toda Córdoba.</p>',
        a: '<a href="#">Contáctanos</a>',
        img: `<img src="${CAMISETA}" alt="Camiseta verde" width="120">`,
        lista: '<ul><li>Talla S</li><li>Talla M</li></ul><ol><li>Elige</li><li>Paga</li></ol>',
        form: '<form><input type="text" placeholder="Tu nombre"> <button type="button">Comprar</button></form>'
    };

    /* ---------- Tu primera página, paso a paso ---------- */
    const CODIGO = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8">
    <title>Mi primera tienda en línea</title>
  </head>
  <body>
    <h1>Mi primera tienda en línea</h1>
    <p>Este es mi primer sitio web con HTML5</p>
  </body>
</html>`;
    const H1 = '<h1>Mi primera tienda en línea</h1>', PARRAFO = '<p>Este es mi primer sitio web con HTML5</p>';
    const vacia = P.PAGINA('');
    const PASOS = [
        { archivo: 'index.html', hasta: 0, vista: vacia, nota: '<b>0.</b> Abre <b>Visual Studio Code</b> y crea un nuevo proyecto para tu tienda online.' },
        { archivo: 'index.html', hasta: 0, nota: '<b>1.</b> Crea una carpeta para tu proyecto, por ejemplo <code>tienda-pedrito</code>, y ábrela en VS Code.' },
        { archivo: 'index.html', hasta: 0, nota: '<b>2.</b> Dentro de la carpeta, crea un archivo llamado <code>index.html</code>. Está vacío: vamos a escribirlo.' },
        { archivo: 'index.html', lineas: [0], activa: [0], nota: '<b>3.</b> Escribe <code>&lt;!DOCTYPE html&gt;</code>: le indica al navegador que el documento usa <b>HTML5</b>.' },
        { archivo: 'index.html', lineas: [0, 1, 10], activa: [1, 10], nota: '<b>4.</b> Abre y cierra la etiqueta raíz <code>&lt;html&gt;</code>: todo lo demás va dentro de ella. <code>lang="es"</code> dice que la página está en español.' },
        { archivo: 'index.html', lineas: [0, 1, 2, 5, 10], activa: [2, 5], nota: '<b>5.</b> Dentro de <code>&lt;html&gt;</code>, crea la cabecera <code>&lt;head&gt;</code>: información para el navegador.' },
        { archivo: 'index.html', lineas: [0, 1, 2, 3, 4, 5, 10], activa: [3, 4], nota: '<b>6.</b> Agrega <code>&lt;meta charset="UTF-8"&gt;</code>, para que se vean bien las tildes y la ñ, y el título de la pestaña con <code>&lt;title&gt;</code>. ¡Míralo arriba, en la pestaña del navegador!' },
        { archivo: 'index.html', lineas: [0, 1, 2, 3, 4, 5, 6, 9, 10], activa: [6, 9], nota: '<b>7.</b> Abre el cuerpo del documento con <code>&lt;body&gt;</code>: aquí va lo que ven los clientes.' },
        { archivo: 'index.html', lineas: [0, 1, 2, 3, 4, 5, 6, 7, 9, 10], activa: [7], vista: P.PAGINA(H1), nota: '<b>8.</b> Dentro del cuerpo, añade el encabezado principal con <code>&lt;h1&gt;</code>.' },
        { archivo: 'index.html', hasta: 11, activa: [8], vista: P.PAGINA(H1 + PARRAFO), nota: '<b>9.</b> Agrega un párrafo explicativo con <code>&lt;p&gt;</code>.' },
        { archivo: 'index.html', hasta: 11, activa: [9, 10], nota: '<b>10.</b> Revisa el cierre: primero <code>&lt;/body&gt;</code> y luego <code>&lt;/html&gt;</code>, en orden inverso a como se abrieron.' },
        { archivo: 'index.html', hasta: 11, nota: '<b>11.</b> Guarda con <kbd>Ctrl</kbd> + <kbd>S</kbd> y abre el archivo en tu navegador (doble clic o arrástralo a la ventana).' },
        { archivo: 'index.html', hasta: 11, nota: '<b>12.</b> Verifica que la página se vea así. ¡Ya tienes tu primer sitio web!' }
    ];
    function tituloPestana(k) {
        const t = $('[data-titulo-pestana]');
        if (t) t.textContent = k >= 6 ? 'Mi primera tienda en línea' : k >= 2 ? 'index.html' : 'Pestaña nueva';
    }

    /* ---------- Misión 1: tarjeta de presentación ---------- */
    const lleno = el => !!el && el.textContent.trim().length > 0;
    const REQUISITOS = {
        h1: doc => { const h = doc.querySelector('h1'); return lleno(h) && !/^tu nombre$/i.test(h.textContent.trim()); },
        p: doc => [...doc.querySelectorAll('p')].some(p => p.textContent.trim().length >= 10 && !/^escribe aquí/i.test(p.textContent.trim())),
        ul: doc => [...doc.querySelectorAll('ul')].some(u => [...u.querySelectorAll('li')].filter(lleno).length >= 2),
        a: doc => [...doc.querySelectorAll('a[href]')].some(a => a.getAttribute('href').trim() && lleno(a)),
        img: doc => [...doc.querySelectorAll('img')].some(i => (i.getAttribute('src') || '').trim() && (i.getAttribute('alt') || '').trim())
    };

    /* ---------- Evaluación ---------- */
    const QUIZ = [
        { pregunta: '¿Para qué se escribe la línea DOCTYPE html al inicio del archivo?', opciones: ['Para crear el título de la pestaña', 'Para indicar que el documento usa HTML5', 'Para agregar estilos a la página', 'Para insertar una imagen'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! Le dice al navegador que lea el archivo como HTML5.' },
        { pregunta: '¿Cuál es la etiqueta raíz que envuelve todo el documento HTML?', opciones: ['<head>', '<body>', '<html>', '<title>'], correcta: 2, objetivo: 'o1', bien: '¡Correcto! Todo el documento va dentro de <html>.' },
        { pregunta: 'En la tienda de Pedrito, ¿dónde va el título «Mi primera tienda en línea» para que aparezca en la pestaña del navegador?', opciones: ['Dentro de <head>, en <title>', 'Dentro de <body>, en <h1>', 'Dentro de <p>', 'Después de cerrar </html>'], correcta: 0, objetivo: 'o1', bien: '¡Correcto! <title> va en la cabecera y se ve en la pestaña.' },
        { pregunta: '¿Qué etiqueta usarías para el encabezado principal que los clientes ven en la página?', opciones: ['<title>', '<h1>', '<head>', '<p>'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! <h1> es el encabezado más importante de la página.' },
        { pregunta: '¿Qué contenido va dentro del cuerpo de la página (body)?', opciones: ['Solo el título de la pestaña y los datos de configuración', 'Lo que el usuario ve: títulos, párrafos, imágenes, enlaces y formularios', 'Únicamente la declaración DOCTYPE', 'Nada: siempre debe quedar vacío'], correcta: 1, objetivo: 'o1' },
        { pregunta: 'Pedrito quiere que sus clientes escriban sus datos para realizar la compra. ¿Qué necesita en su página?', opciones: ['Una lista con los productos', 'Un encabezado al final de la página', 'Una imagen del carrito', 'Un formulario con campos y un botón para enviar'], correcta: 3, objetivo: 'o1', bien: '¡Correcto! <form> agrupa los campos (<input>) y el botón.' },
        { pregunta: 'Al terminar la estructura básica, ¿en qué orden se cierran las etiquetas?', opciones: ['Primero </html> y luego </body>', 'Primero </body> y luego </html>', 'Solo se cierra </html>', 'No hace falta cerrar ninguna'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! Se cierran en orden inverso a como se abrieron.' },
        { pregunta: 'Pedrito sube la foto de una camiseta. ¿Para qué le sirve escribir el atributo alt en la imagen?', opciones: ['Para que la imagen cargue más rápido', 'Para describir la imagen a quien no puede verla y mostrar un texto si no carga', 'Para cambiar el tamaño de la imagen', 'Para que la imagen sea un enlace'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! alt hace la página más accesible y útil aunque la imagen falle.' },
        { pregunta: 'Tú y un compañero van a trabajar el mismo archivo HTML de la tienda. ¿Qué práctica les ayuda a entenderse?', opciones: ['Escribir todo el código en una sola línea', 'Sangrar las etiquetas anidadas y dejar comentarios que expliquen cada sección', 'No cerrar las etiquetas para ahorrar tiempo', 'Que cada uno use nombres de etiquetas inventados'], correcta: 1, objetivo: 'o3', bien: '¡Correcto! El código ordenado y comentado se puede leer y revisar en equipo.' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: P.acciones,
        alClic: b => { P.alClic(b); },
        alIniciar: () => {
            P.iniciar();
            $$('iframe[data-vista]').forEach(f => P.mostrar(f, P.PAGINA(VISTAS[f.dataset.vista])));
            P.traza('primera', {
                archivos: { 'index.html': { lang: 'html', texto: CODIGO } },
                inicio: 'Pulsa <b>Siguiente paso</b> para construir la página de Pedrito, línea por línea.',
                vistaInicial: vacia,
                pasos: PASOS, desc: 'primera', alPaso: tituloPestana
            });
            P.editor('m1', {
                armar: codigo => P.PAGINA(codigo), requisitos: REQUISITOS, xp: 40, insignia: 'm1',
                fin: '¡Tu tarjeta está completa! Cópiala y guárdala como <code>tarjeta.html</code> para entregarla.'
            });
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya dominas la estructura de una página HTML.' } }
    });
})();
