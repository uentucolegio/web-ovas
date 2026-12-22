/* =========================================================
   OVA · Fundamentos de JavaScript (familia Laboratorio)
   Lo común (diapositivas, XP, misiones por casos, evaluación) lo hace
   comun/motor.js. Aquí van las piezas de laboratorio y lo propio del OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-fundamentos-javascript-v1',
        xpMax: 160,
        descubrimientos: ['hola', 'variables', 'tipos', 'operadores', 'logicos', 'condicionales', 'ciclo'],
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
        hola: { p: '¿Qué hace <code>console.log("Hola, Montería");</code>?',
            ops: [ ['Muestra Hola, Montería en la consola'], ['Pone un título en la página', '<code>console.log</code> escribe en la consola, no en la página.'], ['Guarda el texto en una variable', 'Para guardar un dato se usan variables; esto solo lo muestra.']],
            bien: 'Lo que va entre comillas es el texto que sale en la consola.' },
        tipos: { p: '¿Qué responde <code>typeof "42"</code>?',
            ops: [ ['<code>"string"</code>'], ['<code>"number"</code>', 'Fíjate en las comillas.'], ['<code>"object"</code>', 'Ese es el tipo de las listas, los objetos y <code>null</code>.']],
            bien: 'Las comillas lo vuelven texto, aunque parezca un número.' }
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

    /* ---------- Traza de JavaScript: código, variables y consola ----------
       <div class="traza" data-trazajs="id"> con pre>code, [data-var], .consola, .traza-nota
       y los botones data-accion="tj-sig" / "tj-ini". */
    const trazasJS = {};
    function trazaJS(id, cfg) {
        const raiz = $(`[data-trazajs="${id}"]`), code = $('pre code', raiz), caja = $('pre', raiz), nota = $('.traza-nota', raiz);
        const salida = P.consola($('.consola', raiz)), sig = $('[data-accion="tj-sig"]', raiz);
        const lineas = cfg.codigo.split('\n').map(l => P.colorear(l, 'js'));
        let k = -1;
        function pintar() {
            const p = k < 0 ? { l: [], nota: cfg.inicio } : cfg.pasos[k];
            code.innerHTML = lineas.map((h, i) => `<span class="linea${p.l.includes(i) ? ' activa' + (p.error ? ' error' : '') : ''}">${h || ' '}</span>`).join('');
            const a = $('.linea.activa', code);
            if (a) caja.scrollTop = Math.max(0, a.offsetTop - caja.clientHeight / 2);
            nota.innerHTML = p.nota;
            const vars = Object.assign({}, ...cfg.pasos.slice(0, k + 1).map(x => x.vars || {}));
            $$('[data-var]', raiz).forEach(v => {
                const val = vars[v.dataset.var];
                v.textContent = val === undefined ? '—' : val;
                v.classList.toggle('si', val === 'true'); v.classList.toggle('no', val === 'false');
            });
            sig.disabled = k >= cfg.pasos.length - 1;
        }
        trazasJS[id] = {
            sig(b) {
                if (k >= cfg.pasos.length - 1) return;
                k++;
                const p = cfg.pasos[k];
                if (p.salida) salida.log(p.salida, p.error ? 'error' : '');
                pintar();
                if (k === cfg.pasos.length - 1) descubrir(cfg.desc, b);
            },
            ini() { k = -1; salida.limpiar(); pintar(); }
        };
        pintar();
    }

    const PASOS_VAR = [
        { l: [0], vars: { edad: '25' }, nota: '<code>let</code> crea la caja <code>edad</code> y guarda el número 25.' },
        { l: [1], vars: { PI: '3.14' }, nota: '<code>const</code> crea <code>PI</code>. Su valor <b>no podrá cambiar</b>.' },
        { l: [2], vars: { edad: '26' }, nota: 'Con <code>let</code> sí puedes cambiar el valor: ahora <code>edad</code> vale 26. Fíjate que no se vuelve a escribir <code>let</code>.' },
        { l: [3], salida: '26', nota: '<code>console.log()</code> muestra en la consola el valor actual de la variable.' },
        { l: [4], salida: 'TypeError: Assignment to constant variable.', error: true, nota: '¡Error! Una <code>const</code> no se puede cambiar. Usa <code>const</code> para lo que nunca cambia y <code>let</code> para lo demás.' }
    ];
    const PASOS_CICLO = [];
    for (let i = 1; i <= 5; i++) {
        PASOS_CICLO.push({ l: [0], vars: { i: String(i), cond: 'true' }, nota: i === 1 ? 'Arranca: <code>i = 1</code>. ¿1 &lt;= 5? Sí: entra al ciclo.' : `<code>i++</code> sube <code>i</code> a ${i}. ¿${i} &lt;= 5? Sí: otra vuelta.` });
        PASOS_CICLO.push({ l: [1], salida: `Vuelta ${i}`, nota: `Se ejecuta el cuerpo del ciclo: muestra «Vuelta ${i}».` });
    }
    PASOS_CICLO.push({ l: [0], vars: { i: '6', cond: 'false' }, nota: '<code>i</code> llega a 6. ¿6 &lt;= 5? No: el ciclo <b>termina</b>.' });
    PASOS_CICLO.push({ l: [3], salida: '¡Listo!', nota: 'El programa sigue después del ciclo. Con <code>while</code> sería igual: <code>let i = 1; while (i &lt;= 5) { …; i++; }</code>' });

    /* ---------- Tipos de datos ---------- */
    const TIPOS = { '"Hola JavaScript"': 'string', '42': 'number', 'true': 'boolean', 'undefined': 'undefined', 'null': 'object', '[1, 2, 3, "cuatro"]': 'object', '{ nombre: "Ana", activo: true }': 'object' };
    const NOTAS_TIPO = {
        string: '<b>string</b>: texto, siempre entre comillas.', number: '<b>number</b>: números, enteros o con decimales.', boolean: '<b>boolean</b>: solo puede ser <code>true</code> o <code>false</code>.',
        undefined: '<b>undefined</b>: una variable que aún no tiene valor.', 'null': '<code>null</code> significa «vacío a propósito», pero <code>typeof</code> dice <b>object</b>: es un error histórico de JavaScript.',
        lista: 'Una lista (arreglo) también es <b>object</b> para <code>typeof</code>.', objeto: 'Un <b>objeto</b> agrupa datos con nombre: <code>nombre</code>, <code>activo</code>…'
    };
    function tipo(b) {
        const v = b.dataset.tipo, t = TIPOS[v];
        $$('[data-tipo]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        con('tipos').log(`typeof ${v} → "${t}"`);
        $('[data-tipo-nota]').innerHTML = v === 'null' ? NOTAS_TIPO.null : v.startsWith('[') ? NOTAS_TIPO.lista : v.startsWith('{') ? NOTAS_TIPO.objeto : NOTAS_TIPO[t];
        P.ver('tipos', v, 7, b);
    }

    /* ---------- Calculadora ---------- */
    const leer = s => {
        s = String(s).trim();
        if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
        const m = s.match(/^(['"])(.*)\1$/); if (m) return m[2];
        if (s === 'true') return true; if (s === 'false') return false;
        return undefined;
    };
    const ver = v => typeof v === 'string' ? `'${v}'` : String(v);
    const OPS = {
        '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '%': (a, b) => a % b,
        '==': (a, b) => a == b, '===': (a, b) => a === b, '!=': (a, b) => a != b, '!==': (a, b) => a !== b, '>': (a, b) => a > b, '<': (a, b) => a < b, '>=': (a, b) => a >= b, '<=': (a, b) => a <= b // eslint-disable-line eqeqeq
    };
    function calcular(b) {
        const ta = $('[data-calc="a"]').value, tb = $('[data-calc="b"]').value, op = $('[data-calc="op"]').value;
        const a = leer(ta), c = leer(tb), nota = $('[data-calc-nota]');
        if (a === undefined || c === undefined) { con('calc').log('Escribe números (10) o textos entre comillas (\'5\').', 'error'); return; }
        const r = OPS[op](a, c);
        con('calc').log(`${ver(a)} ${op} ${ver(c)} → ${ver(r)}`);
        let clave = '';
        if (op === '%') { clave = 'modulo'; nota.innerHTML = `<code>%</code> da el residuo: ${ver(a)} entre ${ver(c)} sobra <b>${ver(r)}</b>. Si <code>x % 2 === 0</code>, x es par.`; }
        else if (op === '+' && (typeof a === 'string' || typeof c === 'string')) { clave = 'concatenar'; nota.innerHTML = 'Si uno de los dos es texto, <code>+</code> <b>une</b> en vez de sumar: <code>10 + \'5\'</code> da <code>\'105\'</code>.'; }
        else if (op === '===') { clave = 'estricto'; nota.innerHTML = '<code>===</code> compara el valor <b>y el tipo</b>: un número contra un texto da <code>false</code>. Úsalo siempre.'; }
        else if (op === '==' && typeof a !== typeof c) nota.innerHTML = '<code>==</code> convierte los tipos antes de comparar: por eso <code>5 == \'5\'</code> es <code>true</code>. Ahora prueba con <code>===</code>.';
        else if (op === '!==') nota.innerHTML = '<code>!==</code> da <code>true</code> cuando son distintos en valor <b>o en tipo</b>. Sirve para repetir «mientras no sea igual».';
        else if (op === '<=') nota.innerHTML = '<code>&lt;=</code> es «menor o igual»: también da <code>true</code> cuando los dos valores son iguales.';
        if (clave) P.ver('operadores', clave, 3, b);
    }

    /* ---------- Operadores lógicos ---------- */
    const logico = { A: true, B: true };
    function pintarLogico() {
        const res = { and: logico.A && logico.B, or: logico.A || logico.B, not: !logico.A };
        Object.entries(res).forEach(([k, v]) => { const td = $(`[data-res="${k}"]`); td.textContent = String(v); td.className = v ? 'si' : 'no'; });
        $$('[data-logico]').forEach(x => { const v = logico[x.dataset.logico]; x.classList.toggle('on', v); x.setAttribute('aria-pressed', String(v)); $('b', x).textContent = String(v); });
    }
    function alternar(b) {
        logico[b.dataset.logico] = !logico[b.dataset.logico];
        pintarLogico();
        P.ver('logicos', `${logico.A}${logico.B}`, 4, b);
    }

    /* ---------- Condicionales ---------- */
    const COD_IF = n => `let nota = ${n};
if (nota >= 4.5) {
  console.log("Excelente");
} else if (nota >= 3) {
  console.log("Aprobado");
} else {
  console.log("Reprobado");
}`;
    const COD_SW = d => `let dia = ${d};
switch (dia) {
  case 1:
    console.log("Lunes");
    break;
  case 2:
    console.log("Martes");
    break;
  default:
    console.log("Otro día");
}`;
    const conLineas = (texto, activas) => texto.split('\n').map((l, i) => `<span class="linea${activas.includes(i) ? ' activa' : ''}">${P.colorear(l, 'js') || ' '}</span>`).join('');
    function probarIf(origen) {
        const n = Number($('[data-nota]').value);
        const [rama, lineas, txt] = n >= 4.5 ? ['excelente', [1, 2], 'Excelente'] : n >= 3 ? ['aprobado', [3, 4], 'Aprobado'] : ['reprobado', [5, 6], 'Reprobado'];
        $('[data-nota-valor]').textContent = n;
        $('[data-cond-if] code').innerHTML = conLineas(COD_IF(n), lineas);
        const c = con('if'); c.limpiar(); c.log(txt);
        if (origen) P.ver('condicionales', rama, 4, origen);
    }
    function probarSwitch(origen) {
        const d = Number($('[data-dia]').value);
        const [lineas, txt] = d === 1 ? [ [2, 3, 4], 'Lunes'] : d === 2 ? [ [5, 6, 7], 'Martes'] : [ [8, 9], 'Otro día'];
        $('[data-cond-switch] code').innerHTML = conLineas(COD_SW(d), lineas);
        const c = con('switch'); c.limpiar(); c.log(txt);
        if (origen) P.ver('condicionales', 'switch', 4, origen);
    }

    /* ---------- Misión 3: juego de adivinanza ---------- */
    let secreto = 0, jugando = false;
    const nuevoSecreto = () => { secreto = 1 + Math.floor(Math.random() * 10); };
    const CONDICIONES = {
        bien: '¡Esa es! Mientras el intento sea <b>distinto</b> del secreto, el ciclo sigue pidiendo. Ahora juega y acierta el número.',
        mal1: 'Así el ciclo se repetiría solo cuando aciertas: es al revés. El <code>while</code> repite <b>mientras</b> la condición sea verdadera.',
        mal2: 'Esa condición no compara con el secreto: el juego terminaría aunque falles.'
    };
    function condicion(b) {
        const k = b.dataset.condicion;
        if (jugando) return;
        if (k !== 'bien') { b.classList.add('mal'); P.sacudir(b); retro('m3', false, CONDICIONES[k]); return; }
        jugando = true;
        $$('[data-condicion]').forEach(x => { x.classList.remove('mal'); x.setAttribute('aria-pressed', String(x === b)); });
        const h = $('[data-hueco]'); h.textContent = 'intento !== secreto'; h.classList.add('lleno');
        retro('m3', true, CONDICIONES.bien);
        nuevoSecreto();
        $('[data-juego]').hidden = false;
        con('juego').log('Juego listo: adivina el número del 1 al 10.');
        $('[data-intento]').focus({ preventScroll: true });
    }
    function adivinar(b) {
        const inp = $('[data-intento]'), n = Number(inp.value), c = con('juego');
        if (!Number.isInteger(n) || n < 1 || n > 10) { c.log('Escribe un número entero del 1 al 10.', 'error'); return; }
        if (n !== secreto) { c.log(`${n} → Intenta de nuevo`); inp.select(); return; }
        c.log(`${n} → ¡Correcto, ganaste!`, 'bien');
        if (completarMision('m3', 'm3', 30, b)) retro('m3', true, '¡Ganaste! Así funciona el <code>while</code>: repite hasta que la condición deja de cumplirse.');
        nuevoSecreto();
        c.log('Elegí otro número secreto. ¿Juegas otra vez?');
    }

    /* ---------- Evaluación ---------- */
    const QUIZ = [
        { pregunta: '¿Cuál es la función principal de JavaScript en el desarrollo web?', opciones: ['Estructurar el contenido de la página', 'Dar estilo y diseño visual', 'Agregar interactividad y dinamismo', 'Gestionar bases de datos'], correcta: 2, objetivo: 'o1', bien: '¡Correcto! JavaScript agrega interactividad y dinamismo a las páginas web.' },
        { pregunta: 'En la analogía del robot, ¿qué papel cumple JavaScript?', opciones: ['Construye el esqueleto del robot', 'Le da la forma al robot', 'Le da funcionalidades como hablar y saludar', 'Almacena la información del robot'], correcta: 2, objetivo: 'o1', bien: '¡Correcto! HTML es el esqueleto, CSS la forma y JavaScript las funciones.' },
        { pregunta: '¿Cuál es la forma correcta de declarar una variable en JavaScript?', opciones: ['variable nombre = \'Juan\';', 'let nombre = \'Juan\';', 'var nombre := \'Juan\';', 'nombre == \'Juan\';'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! let es una de las formas modernas de declarar variables.' },
        { pregunta: '¿Qué tipo de dato es el valor true?', opciones: ['String', 'Number', 'Boolean', 'Undefined'], correcta: 2, objetivo: 'o2', bien: '¡Correcto! true y false son valores booleanos.' },
        { pregunta: '¿Cuál es el resultado de 10 + \'5\' en JavaScript?', opciones: ['15', '\'105\'', 'Error', 'NaN'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! Al sumar un número con un texto, JavaScript los une: \'105\'.' },
        { pregunta: '¿Qué operador verifica que dos valores sean iguales en valor y en tipo?', opciones: ['=', '==', '===', '!='], correcta: 2, objetivo: 'o2', bien: '¡Correcto! === es la igualdad estricta. = asigna y == convierte los tipos.' },
        { pregunta: '¿Qué estructura usarías para ejecutar código solo si una condición es verdadera?', opciones: ['for', 'while', 'if', 'console.log'], correcta: 2, objetivo: 'o3', bien: '¡Correcto! if ejecuta su bloque solo cuando la condición es verdadera.' },
        { pregunta: '¿Para qué se usan las estructuras condicionales?', opciones: ['Para repetir código varias veces', 'Para tomar decisiones según condiciones', 'Para declarar variables', 'Para dar estilo a la página'], correcta: 1, objetivo: 'o3', bien: '¡Correcto! Permiten que el programa responda distinto según la situación.' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.fromTo($$('.consola-portada', slide), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5, delay: 1 }))
        },
        acciones: Object.assign({}, P.acciones, {
            hola: b => { con('hola').log('¡Hola, mundo!'); descubrir('hola', b); },
            'tj-sig': b => trazasJS[b.closest('[data-trazajs]').dataset.trazajs].sig(b),
            'tj-ini': b => trazasJS[b.closest('[data-trazajs]').dataset.trazajs].ini(b),
            calcular: b => calcular(b),
            adivinar: b => adivinar(b)
        }),
        alClic: b => {
            if (P.alClic(b)) return;
            if (b.dataset.tipo) tipo(b);
            else if (b.dataset.calcPrueba) {
                const [a, op, c] = b.dataset.calcPrueba.split('|');
                $('[data-calc="a"]').value = a; $('[data-calc="op"]').value = op; $('[data-calc="b"]').value = c;
                calcular(b);
            }
            else if (b.dataset.logico) alternar(b);
            else if (b.dataset.condicion) condicion(b);
        },
        alIniciar: () => {
            P.iniciar();
            trazaJS('variables', { codigo: 'let edad = 25;\nconst PI = 3.14;\nedad = 26;\nconsole.log(edad);\nPI = 3.1416;', pasos: PASOS_VAR, desc: 'variables', inicio: 'Pulsa <b>Siguiente paso</b> y mira cómo cambian las cajas.' });
            trazaJS('ciclo', { codigo: 'for (let i = 1; i <= 5; i++) {\n  console.log("Vuelta " + i);\n}\nconsole.log("¡Listo!");', pasos: PASOS_CICLO, desc: 'ciclo', inicio: 'Pulsa <b>Siguiente paso</b> para dar las vueltas del ciclo una por una.' });
            pintarLogico();
            probarIf(); probarSwitch();
            const rango = $('[data-nota]');
            rango.addEventListener('input', () => probarIf(rango));
            const dia = $('[data-dia]');
            dia.addEventListener('change', () => probarSwitch(dia));
            $('[data-intento]').addEventListener('keydown', e => { if (e.key === 'Enter') adivinar($('[data-accion="adivinar"]')); });
            P.completarCodigo('m1', {
                respuestas: [ ['20'], ['%'], ['0']],
                pista: 'Pista: el ciclo llega hasta 20, y un número es par si el residuo de dividirlo entre 2 es 0.',
                listo: '¡Correcto! Mira la consola: solo salen los pares.',
                alAcertar: b => {
                    const c = con('m1'); c.limpiar();
                    for (let i = 1; i <= 20; i++) if (i % 2 === 0) c.log(String(i));
                    completarMision('m1', 'm1', 30, b);
                }
            });
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya tienes las bases para programar con JavaScript.' } }
    });
})();
