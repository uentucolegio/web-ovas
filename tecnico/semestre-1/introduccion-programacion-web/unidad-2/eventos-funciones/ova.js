/* =========================================================
   OVA · Eventos y funciones en JavaScript (familia Laboratorio)
   Lo común (diapositivas, XP, misiones, evaluación) lo hace
   comun/motor.js. Aquí van las piezas de laboratorio y lo propio del OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-eventos-funciones-v1',
        xpMax: 150,
        descubrimientos: ['funcion', 'formas', 'eventos', 'patron', 'objeto', 'contador'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { $, $$, completarMision, retro } = ova;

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
        funcion: { p: 'En <code>function doble(n) { return n * 2; }</code>, ¿qué es <code>n</code>?',
            ops: [ ['El parámetro'], ['El retorno', 'Lo que se devuelve es el resultado de <code>n * 2</code>.'], ['La llamada', 'La llamada sería <code>doble(4)</code>.']],
            bien: 'Es la caja que recibe el dato: con <code>doble(4)</code>, <code>n</code> vale 4.' },
        formas: { p: '¿Cuál es la forma de flecha de <code>function doble(n) { return n * 2; }</code>?',
            ops: [ ['<code>const doble = (n) =&gt; n * 2;</code>'], ['<code>const doble = function (n) { return n * 2; };</code>', 'Esa es la expresión: todavía usa <code>function</code>.'], ['<code>const doble =&gt; return n * 2;</code>', 'Falta el parámetro <code>n</code> y sobra el <code>return</code>.']],
            bien: 'Como el cuerpo es una sola expresión, sobran las llaves y el <code>return</code>.' }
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
    const consolas = {};
    const con = id => consolas[id] || (consolas[id] = P.consola($(`[data-consola="${id}"]`)));
    const resaltar = el => { el.classList.remove('brilla'); void el.offsetWidth; el.classList.add('brilla'); };
    const conLineas = (texto, activas) => texto.split('\n').map((l, i) => `<span class="linea${activas.includes(i) ? ' activa' : ''}">${P.colorear(l, 'js') || ' '}</span>`).join('');

    /* ---------- Traza de JavaScript: código, variables y consola ---------- */
    const trazasJS = {};
    function trazaJS(id, cfg) {
        const raiz = $(`[data-trazajs="${id}"]`), code = $('pre code', raiz), caja = $('pre', raiz), nota = $('.traza-nota', raiz);
        const salida = P.consola($('.consola', raiz)), sig = $('[data-accion="tj-sig"]', raiz);
        const lineas = cfg.codigo.split('\n').map(l => P.colorear(l, 'js'));
        let k = -1;
        function pintar() {
            const p = k < 0 ? { l: [], nota: cfg.inicio } : cfg.pasos[k];
            code.innerHTML = lineas.map((h, i) => `<span class="linea${p.l.includes(i) ? ' activa' : ''}">${h || ' '}</span>`).join('');
            const a = $('.linea.activa', code);
            if (a) caja.scrollTop = Math.max(0, a.offsetTop - caja.clientHeight / 2);
            nota.innerHTML = p.nota;
            const vars = Object.assign({}, ...cfg.pasos.slice(0, k + 1).map(x => x.vars || {}));
            $$('[data-var]', raiz).forEach(v => { const val = vars[v.dataset.var]; v.textContent = val === undefined ? '—' : val; });
            sig.disabled = k >= cfg.pasos.length - 1;
        }
        trazasJS[id] = {
            sig(b) {
                if (k >= cfg.pasos.length - 1) return;
                k++;
                const p = cfg.pasos[k];
                if (p.salida) salida.log(p.salida);
                pintar();
                if (k === cfg.pasos.length - 1) descubrir(cfg.desc, b);
            },
            ini() { k = -1; salida.limpiar(); pintar(); }
        };
        pintar();
    }
    const COD_PATRON = 'function manejarClick(e) {\n  console.log("¡Botón clickeado!");\n  e.target.textContent = "¡Hecho!";\n}\nconst boton = document.getElementById("miBoton");\nboton.addEventListener("click", manejarClick);\n// … el usuario hace clic en el botón …';
    const PASOS_PATRON = [
        { l: [0, 1, 2, 3], nota: '<b>1.</b> Se define la función manejadora. Todavía <b>no se ejecuta</b>: solo queda lista para cuando la necesiten.' },
        { l: [4], vars: { boton: '<button>' }, nota: '<b>2.</b> Se obtiene el elemento con <code>getElementById</code>.' },
        { l: [5], vars: { escucha: 'click → manejarClick' }, nota: '<b>3.</b> Se asocia el evento a la función: el botón queda <b>escuchando</b>. <code>manejarClick</code> va sin paréntesis; con <code>()</code> se ejecutaría de una vez.' },
        { l: [6], nota: '<b>Acción del usuario:</b> hace clic. El navegador dispara el <b>evento</b> <code>click</code>.' },
        { l: [0, 1], salida: '¡Botón clickeado!', nota: 'El evento llama a la <b>función</b> y le entrega el objeto <code>e</code> con los datos del clic.' },
        { l: [2], vars: { boton: '<button>¡Hecho!' }, nota: '<code>e.target</code> es el botón que se tocó: su texto cambia. El orden siempre es: <b>acción del usuario → evento → función</b>.' }
    ];

    /* ---------- Anatomía: llamar a saludar ---------- */
    function llamarSaludar() {
        const n = $('[data-nombre-funcion]').value.trim() || 'Ana', c = con('funcion');
        c.log(`saludar("${n}")`);
        c.log(`→ "¡Hola, ${n}!"`, 'bien');
    }

    /* ---------- Área del rectángulo ---------- */
    function calcularArea() {
        const b = Number($('[data-area="base"]').value), h = Number($('[data-area="altura"]').value), c = con('area');
        if (!Number.isFinite(b) || !Number.isFinite(h) || $('[data-area="base"]').value === '' || $('[data-area="altura"]').value === '') { c.log('Escribe la base y la altura.', 'error'); return; }
        c.log(`area(${b}, ${h}) → ${b * h}`);
    }

    /* ---------- Zona de eventos ---------- */
    let ultimoOver = 0;
    function registrarEvento(e) {
        if (e.type === 'mouseover') { const t = Date.now(); if (t - ultimoOver < 600) return; ultimoOver = t; }
        const c = con('eventos');
        const extra = e.type === 'keydown' ? ` → tecla "${e.key}"` : e.type === 'input' ? ` → valor "${e.target.value}"` : '';
        c.log(`${e.type}${extra}`);
        resaltar(e.currentTarget);
        P.ver('eventos', e.type, 4, e.currentTarget);
    }

    /* ---------- Objeto event ---------- */
    function clicObjeto(e) {
        const c = con('objeto');
        c.limpiar();
        c.log(`e.type → "${e.type}"`);
        c.log(`e.target → <${e.target.tagName.toLowerCase()}>`);
        c.log(`e.offsetX, e.offsetY → ${Math.round(e.offsetX)}, ${Math.round(e.offsetY)}`);
        resaltar(e.currentTarget);
        P.ver('objeto', 'zona', 2, e.currentTarget);
    }
    function clicEnlace(e) {
        e.preventDefault(); // en el OVA nunca salimos de la página
        const c = con('objeto');
        c.limpiar();
        if ($('[data-prevenir]').checked) {
            c.log('e.preventDefault() → el enlace no se abrió');
            P.ver('objeto', 'prevenir', 2, e.currentTarget);
        } else {
            c.log('Sin preventDefault(), el navegador abriría el enlace y saldrías de esta página.', 'nota');
        }
    }

    /* ---------- Contador ---------- */
    const COD_CONTADOR = `let contador = 0;
function actualizarDisplay() {
  display.textContent = contador;
}
function incrementar() {
  contador++;
  actualizarDisplay();
}
function decrementar() {
  contador--;
  actualizarDisplay();
}
function resetear() {
  contador = 0;
  actualizarDisplay();
}
btnMas.addEventListener("click", incrementar);
btnMenos.addEventListener("click", decrementar);
btnCero.addEventListener("click", resetear);`;
    const LINEAS_CONTADOR = { incrementar: [16, 4, 5, 6, 1, 2], decrementar: [17, 8, 9, 10, 1, 2], resetear: [18, 12, 13, 14, 1, 2] };
    let contador = 0;
    function usarContador(b) {
        const k = b.dataset.contador;
        contador = k === 'incrementar' ? contador + 1 : k === 'decrementar' ? contador - 1 : 0;
        const v = $('[data-contador-valor]');
        v.textContent = contador; P.latir(v);
        $('[data-codigo-contador] code').innerHTML = conLineas(COD_CONTADOR, LINEAS_CONTADOR[k]);
        P.ver('contador', k, 3, b);
    }

    /* ---------- Misiones 1 y 2 ---------- */
    function ingresar(b) {
        const n = $('[data-m1-nombre]').value.trim();
        if (!n) { retro('m1', false, 'Escribe tu nombre en la caja y pulsa «Ingresar».'); return; }
        const m = $('[data-m1-mensaje]');
        m.textContent = `¡Hola, ${n}, te damos la bienvenida a la librería en línea!`; resaltar(m);
        if (completarMision('m1', 'm1', 30, b)) retro('m1', true, '¡Funciona! El clic disparó el evento y la función leyó el <code>value</code> del campo.');
    }
    function porciones(b) {
        const campo = $('[data-m2-cantidad]'), n = Number(campo.value);
        if (campo.value === '' || !Number.isFinite(n) || n < 0) { retro('m2', false, 'Escribe cuántos ingredientes tienes listos.'); return; }
        const m = $('[data-m2-mensaje]');
        m.textContent = `Con ${n} ingredientes preparados puedes obtener ${n * 2} porciones`; resaltar(m);
        if (completarMision('m2', 'm2', 30, b)) retro('m2', true, '¡Listo! La función multiplicó por 2 y mostró el resultado.');
    }

    /* ---------- Evaluación ---------- */
    const QUIZ = [
        { pregunta: '¿Qué es un evento en JavaScript?', opciones: ['Una función que se ejecuta automáticamente', 'Algo que pasa en la página, como un clic o una tecla, a lo que el código puede responder', 'Un tipo de variable', 'Un método para modificar el DOM'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! Un clic, una tecla o que la página termine de cargar son eventos.' },
        { pregunta: '¿Qué es una función en JavaScript?', opciones: ['Un bloque de código que se ejecuta cuando es llamado', 'Un tipo de evento', 'Una propiedad del DOM', 'Un operador matemático'], correcta: 0, objetivo: 'o1', bien: '¡Correcto! Una función se escribe una vez y se ejecuta cada vez que la llamas.' },
        { pregunta: '¿Para qué sirve combinar eventos y funciones?', opciones: ['Para crear variables', 'Para hacer que la página responda a las acciones del usuario', 'Para dar estilo a la página', 'Para estructurar el HTML'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! El evento avisa y la función responde.' },
        { pregunta: '¿Cuál es la sintaxis correcta para declarar una función?', opciones: ['function miFuncion() {}', 'func miFuncion() {}', 'def miFuncion() {}', 'create function miFuncion() {}'], correcta: 0, objetivo: 'o2', bien: '¡Correcto! Se usa la palabra function, el nombre, los paréntesis y las llaves.' },
        { pregunta: '¿Cómo se asocia un evento click a un botón con id "miBoton"?', opciones: ['miBoton.click = funcion()', 'document.getElementById("miBoton").addEventListener("click", funcion)', 'miBoton.onClick(funcion)', 'addEventListener(miBoton, click, funcion)'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! Primero se busca el elemento y luego se le agrega el escuchador.' },
        { pregunta: '¿Cuál evento se dispara cuando el usuario escribe en un campo de texto?', opciones: ['click', 'input', 'submit', 'load'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! input se dispara con cada cambio en el campo.' },
        { pregunta: '¿Qué recibe la función que responde a un evento?', opciones: ['El elemento HTML', 'El objeto event', 'El valor del campo', 'El nombre del evento'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! Recibe el objeto event, con datos como e.type y e.target.' },
        { pregunta: '¿Cuál es el orden correcto para crear interactividad con eventos?', opciones: ['Evento → Función → Acción del usuario', 'Acción del usuario → Evento → Función', 'Función → Acción del usuario → Evento', 'Acción del usuario → Función → Evento'], correcta: 1, objetivo: 'o3', bien: '¡Correcto! El usuario actúa, el navegador dispara el evento y la función responde.' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => {
                $('[data-portada-saludo]', slide).textContent = 'Toca el botón.';
                ova.registrar(gsap.fromTo($$('.portada-demo', slide), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5, delay: .8 }));
            }
        },
        acciones: Object.assign({}, P.acciones, {
            'llamar-saludar': () => llamarSaludar(),
            'calcular-area': () => calcularArea(),
            'tj-sig': b => trazasJS[b.closest('[data-trazajs]').dataset.trazajs].sig(b),
            'tj-ini': b => trazasJS[b.closest('[data-trazajs]').dataset.trazajs].ini(b),
            'm1-ingresar': b => ingresar(b),
            'm2-calcular': b => porciones(b)
        }),
        alClic: b => {
            if (P.alClic(b)) return;
            if (b.dataset.contador) usarContador(b);
            else if (b.dataset.portadaBoton !== undefined) { const s = $('[data-portada-saludo]'); s.textContent = '¡Hola!'; P.latir(s); }
        },
        alIniciar: () => {
            P.iniciar();
            trazaJS('patron', { codigo: COD_PATRON, pasos: PASOS_PATRON, desc: 'patron', inicio: 'Pulsa <b>Siguiente paso</b> para seguir el patrón de principio a fin.' });
            $('[data-codigo-contador] code').innerHTML = conLineas(COD_CONTADOR, []);
            const zona = $('[data-zona-eventos]'), campo = $('[data-campo-eventos]');
            ['click', 'dblclick', 'mouseover', 'mouseout'].forEach(t => zona.addEventListener(t, registrarEvento));
            ['keydown', 'input'].forEach(t => campo.addEventListener(t, registrarEvento));
            $('[data-zona-objeto]').addEventListener('click', clicObjeto);
            $('[data-enlace-objeto]').addEventListener('click', clicEnlace);
            $('[data-nombre-funcion]').addEventListener('keydown', e => { if (e.key === 'Enter') llamarSaludar(); });
            $('[data-m1-nombre]').addEventListener('keydown', e => { if (e.key === 'Enter') ingresar($('[data-accion="m1-ingresar"]')); });
            P.completarCodigo('m1', {
                respuestas: [ ['value'], ['click'], ['saludar']],
                pista: 'Pista: lo escrito está en value, el evento del botón es click y la función se llama saludar (sin paréntesis).',
                listo: '¡Código correcto! Ahora escribe un nombre en la página y pulsa «Ingresar».',
                alAcertar: () => { $('[data-m1-nombre]').disabled = false; $('[data-accion="m1-ingresar"]').disabled = false; $('[data-m1-nombre]').focus({ preventScroll: true }); }
            });
            P.completarCodigo('m2', {
                respuestas: [ ['*'], ['2'], ['click']],
                pista: 'Pista: multiplicar se escribe con * y cada ingrediente rinde 2 porciones. El botón escucha el clic.',
                listo: '¡Código correcto! Ahora pulsa «Calcular porciones».',
                alAcertar: () => { $('[data-m2-cantidad]').disabled = false; $('[data-accion="m2-calcular"]').disabled = false; }
            });
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya sabes hacer que una página escuche y responda.' } }
    });
})();
