/* =========================================================
   OVA · Introducción a Flexbox y Grid Layout (familia Laboratorio)
   Lo común (diapositivas, XP, misiones por casos, evaluación) lo hace
   comun/motor.js. Aquí van las piezas de laboratorio y lo propio del OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-introduccion-a-flexbox-y-grid-layout-v2',
        xpMax: 180,
        descubrimientos: ['dimension', 'contenedor', 'items', 'cajas', 'grid', 'cuadricula', 'decision'],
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
        dimension: { p: 'Quieres seis fotos alineadas en filas y columnas a la vez. ¿Cuál eliges?',
            ops: [ ['Grid'], ['Flexbox', 'Con Flexbox cada fila se reparte por su cuenta y las columnas no quedan alineadas.'], ['Cualquiera: hacen lo mismo', 'Vuelve a tocar los dos modelos y compara las columnas.']],
            bien: 'Grid trabaja en dos dimensiones: filas y columnas.' }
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
    /** Página de vista previa: solo se quita el margen del navegador para que 100vh no deje barra de desplazamiento. */
    const DOC = (cuerpo, css = '') => `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><base target="_blank"><style>body{margin:0}${css}</style></head><body>${cuerpo}</body></html>`;

    /* ---------- Una dimensión o dos ---------- */
    const MODELOS = {
        flex: { codigo: '.contenedor {\n  display: flex;\n  flex-wrap: wrap;\n}', nota: '<b>Flexbox</b>: las cajas van en <b>una fila</b> y, si no caben, bajan a la siguiente; cada fila se reparte por su cuenta.' },
        grid: { codigo: '.contenedor {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n}', nota: '<b>Grid</b>: las cajas llenan una cuadrícula de <b>3 columnas</b> y <b>2 filas</b>, alineadas en ambas direcciones.' }
    };
    function modelo(b, primera) {
        const k = b ? b.dataset.modelo : 'flex', vista = $('[data-modelo-vista]'), cajas = $$('span', vista);
        const antes = cajas.map(c => c.getBoundingClientRect());
        vista.classList.toggle('flex', k === 'flex'); vista.classList.toggle('grid', k === 'grid');
        $('[data-modelo-codigo]').innerHTML = P.colorear(MODELOS[k].codigo, 'css');
        if (primera) return;
        $$('[data-modelo]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $('[data-modelo-nota]').innerHTML = MODELOS[k].nota;
        if (ova.MOVIMIENTO !== false) {
            const e = (typeof Reveal !== 'undefined' && Reveal.getScale && !ova.MOVIL) ? Reveal.getScale() : 1;
            cajas.forEach((c, i) => {
                const d = c.getBoundingClientRect();
                registrar(gsap.fromTo(c, { x: (antes[i].left - d.left) / e, y: (antes[i].top - d.top) / e }, { x: 0, y: 0, duration: .6, ease: 'power2.inOut', clearProps: 'transform' }));
            });
        }
        P.ver('dimension', k, 2, b);
    }

    /* ---------- Patios de prueba ---------- */
    const PATIOS = {
        flex: { desc: 'contenedor', total: 5, selector: '.contenedor', base: 'display: flex;' },
        item: { desc: 'items', total: 3, selector: '.caja-2' },
        grid: { desc: 'grid', total: 4, selector: '.contenedor', base: 'display: grid;' }
    };
    function patio(k, origen) {
        const cfg = PATIOS[k], raiz = $(`[data-patio="${k}"]`), vista = $(`[data-patio-vista="${k}"]`);
        const blanco = k === 'item' ? $('.elegida', vista) : vista;
        const decl = [];
        if (cfg.base) decl.push(cfg.base);
        let extra = '';
        $$('[data-p]', raiz).forEach(i => {
            if (i.dataset.p === 'span') {
                const c = $('span', vista);
                c.style.gridColumn = i.checked ? 'span 2' : '';
                if (i.checked) extra = '\n.caja-1 {\n  grid-column: span 2;\n}';
                return;
            }
            const v = i.value + (i.dataset.unidad || '');
            blanco.style.setProperty(i.dataset.p, v);
            decl.push(`${i.dataset.p}: ${v};`);
            const eti = $(`[data-p-valor="${i.dataset.p}"]`, raiz);
            if (eti) eti.textContent = v;
        });
        $(`[data-patio-codigo="${k}"]`).innerHTML = P.colorear(`${cfg.selector} {\n${decl.map(d => '  ' + d).join('\n')}\n}${extra}`, 'css');
        if (origen) P.ver(cfg.desc, origen.dataset.p, cfg.total, origen);
    }

    /* ---------- Trazas ---------- */
    const cabeza = titulo => `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${titulo}</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>`;
    const de = (a, b) => [...Array(b - a + 1).keys()].map(i => a + i);
    const tomar = (texto, idx) => { const l = texto.split('\n'); return idx.map(i => l[i]).join('\n'); };

    // Tres cajas con Flexbox
    const HTML_F = cabeza('Ejercicio Flexbox') + `
  <div class="contenedor">
    <div class="caja">Caja 1</div>
    <div class="caja">Caja 2</div>
    <div class="caja">Caja 3</div>
  </div>
</body>
</html>`;
    const CSS_F = `body {
  background-color: #f2f2f2;
  font-family: Arial, sans-serif;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}
.contenedor {
  display: flex;
  gap: 15px;
}
.caja {
  background-color: #4CAF50;
  color: white;
  padding: 15px 25px;
  border-radius: 5px;
  font-weight: bold;
  text-align: center;
}`;
    const CAJAS_F = '<div class="contenedor"><div class="caja">Caja 1</div><div class="caja">Caja 2</div><div class="caja">Caja 3</div></div>';
    const BASE_F = [...de(0, 8), 14, 15];
    const PASOS_F = [
        { archivo: 'index.html', hasta: 0, vista: DOC(''), nota: '<b>1.</b> En Visual Studio Code, crea la carpeta <code>flexbox-ejercicio</code> con dos archivos: <code>index.html</code> y <code>styles.css</code>.' },
        { archivo: 'index.html', lineas: BASE_F, activa: BASE_F, nota: '<b>2.</b> En <code>index.html</code>, la estructura base. La línea <code>&lt;link&gt;</code> conecta el HTML con <code>styles.css</code>.' },
        { archivo: 'index.html', activa: de(9, 13), vista: DOC(CAJAS_F), nota: '<b>3.</b> El <code>&lt;div class="contenedor"&gt;</code> es el <b>padre</b> de las tres cajas. Sin CSS, cada caja ocupa su propia línea.' },
        { archivo: 'styles.css', lineas: [0, 1, 2, 3, 7], activa: [1, 2, 3], vista: DOC(CAJAS_F, tomar(CSS_F, [0, 1, 2, 3, 7])), nota: '<b>4.</b> En <code>styles.css</code>, el <code>body</code> recibe fondo gris claro, la letra y el alto completo de la ventana (<code>100vh</code>).' },
        { archivo: 'styles.css', hasta: 8, activa: [4, 5, 6], vista: DOC(CAJAS_F, tomar(CSS_F, de(0, 7))), nota: '<b>5.</b> <code>display: flex</code> en el <code>body</code> centra el contenedor: <code>justify-content</code> en horizontal y <code>align-items</code> en vertical.' },
        { archivo: 'styles.css', hasta: 12, activa: de(8, 11), vista: DOC(CAJAS_F, tomar(CSS_F, de(0, 11))), nota: '<b>6.</b> <code>display: flex</code> en el <code>.contenedor</code> pone las cajas <b>una al lado de la otra</b>, separadas por <code>gap: 15px</code>.' },
        { archivo: 'styles.css', activa: de(12, 19), vista: DOC(CAJAS_F, CSS_F), nota: '<b>7.</b> La regla <code>.caja</code> da el estilo visual: verde, texto blanco en negrita, espacio interno y bordes redondeados.' },
        { archivo: 'styles.css', nota: '<b>8.</b> Guarda los dos archivos y abre <code>index.html</code> con <b>Live Server</b> o con doble clic: tres cajas verdes centradas.' }
    ];

    // Cuadrícula de 3 × 2
    const HTML_G = cabeza('Ejercicio Grid') + `
  <div class="contenedor">
    <div class="caja">1</div>
    <div class="caja">2</div>
    <div class="caja">3</div>
    <div class="caja">4</div>
    <div class="caja">5</div>
    <div class="caja">6</div>
  </div>
</body>
</html>`;
    const CSS_G = `body {
  background-color: #f2f2f2;
  font-family: Arial, sans-serif;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}
.contenedor {
  display: grid;
  grid-template-columns: repeat(3, 150px);
  grid-template-rows: repeat(2, 80px);
  gap: 15px;
}
.caja {
  background-color: #6a5af9;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  font-size: 18px;
  font-weight: bold;
}`;
    const CAJAS_G = '<div class="contenedor">' + [1, 2, 3, 4, 5, 6].map(n => `<div class="caja">${n}</div>`).join('') + '</div>';
    const BASE_G = [...de(0, 8), 17, 18];
    const PASOS_G = [
        { archivo: 'index.html', hasta: 0, vista: DOC(''), nota: '<b>1.</b> Crea la carpeta <code>grid-ejercicio</code> con dos archivos: <code>index.html</code> y <code>styles.css</code>.' },
        { archivo: 'index.html', lineas: BASE_G, activa: BASE_G, nota: '<b>2.</b> En <code>index.html</code>, la estructura base con el enlace a <code>styles.css</code>.' },
        { archivo: 'index.html', activa: de(9, 16), vista: DOC(CAJAS_G), nota: '<b>3.</b> El <code>.contenedor</code> será la cuadrícula y cada <code>.caja</code>, un elemento de ella. Sin CSS, quedan una debajo de otra.' },
        { archivo: 'styles.css', hasta: 8, activa: de(0, 7), vista: DOC(CAJAS_G, tomar(CSS_G, de(0, 7))), nota: '<b>4.</b> El <code>body</code> usa Flexbox para centrar todo en la pantalla, igual que en el ejercicio anterior.' },
        { archivo: 'styles.css', lineas: [...de(0, 10), 13], activa: [9, 10], vista: DOC(CAJAS_G, tomar(CSS_G, [...de(0, 10), 13])), nota: '<b>5.</b> <code>display: grid</code> activa la cuadrícula y <code>repeat(3, 150px)</code> crea <b>3 columnas</b> de 150 px. Las 6 cajas llenan dos filas solas.' },
        { archivo: 'styles.css', hasta: 14, activa: [11, 12], vista: DOC(CAJAS_G, tomar(CSS_G, de(0, 13))), nota: '<b>6.</b> <code>repeat(2, 80px)</code> fija <b>2 filas</b> de 80 px y <code>gap: 15px</code> separa las cajas.' },
        { archivo: 'styles.css', activa: de(14, 23), vista: DOC(CAJAS_G, CSS_G), nota: '<b>7.</b> Cada <code>.caja</code> es morada y usa Flexbox <b>solo para centrar su número</b>: Grid y Flexbox se combinan.' },
        { archivo: 'styles.css', nota: '<b>8.</b> Guarda y abre <code>index.html</code> en el navegador: seis cajas en 2 filas y 3 columnas.' }
    ];

    /* ---------- ¿Flexbox o Grid? ---------- */
    const ARBOL = {
        inicio: { p: '¿Los elementos van en una sola línea: una fila o una columna?', si: 'flex', no: 'q2' },
        q2: { p: '¿Necesitas que queden alineados en filas y columnas a la vez, como en una tabla?', si: 'grid', no: 'envolver' },
        flex: { fin: 'flex', t: 'Usa Flexbox', d: 'Una sola dimensión: menús, barras de botones o centrar algo dentro de una caja.', codigo: '.menu {\n  display: flex;\n  gap: 12px;\n}' },
        grid: { fin: 'grid', t: 'Usa Grid', d: 'Dos dimensiones: catálogos, galerías y plantillas de página.', codigo: '.catalogo {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n}' },
        envolver: { fin: 'flex', t: 'Usa Flexbox con flex-wrap', d: 'Los elementos bajan de línea cuando no caben, sin formar una cuadrícula exacta: etiquetas, chips o botones.', codigo: '.etiquetas {\n  display: flex;\n  flex-wrap: wrap;\n}' }
    };
    let camino = [];
    function pintarArbol(nodo) {
        const n = ARBOL[nodo], raiz = $('[data-arbol]');
        const previas = camino.map(c => `<li><span>${c.p}</span> <b>${c.r}</b></li>`).join('');
        let html = previas ? `<ol class="arbol-camino">${previas}</ol>` : '';
        if (n.fin) {
            html += `<div class="arbol-fin ${n.fin}"><h3>${window.icono(n.fin === 'grid' ? 'layout-grid' : 'arrow-left-right')} ${n.t}</h3><p>${n.d}</p><pre class="codigo pequeno"><code>${P.colorear(n.codigo, 'css')}</code></pre><button type="button" class="btn btn-suave" data-arbol-ir="reiniciar">${window.icono('rotate-ccw')} Volver a empezar</button></div>`;
        } else {
            html += `<div class="arbol-pregunta"><p>${n.p}</p><div class="botones-fila"><button type="button" class="btn" data-arbol-ir="si" data-nodo="${nodo}">Sí</button><button type="button" class="btn btn-suave" data-arbol-ir="no" data-nodo="${nodo}">No</button></div></div>`;
        }
        raiz.innerHTML = html;
        gsap.fromTo(raiz.lastElementChild, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .35 });
    }
    function arbol(b) {
        if (b.dataset.arbolIr === 'reiniciar') { camino = []; pintarArbol('inicio'); return; }
        const actual = ARBOL[b.dataset.nodo], sig = actual[b.dataset.arbolIr];
        camino.push({ p: actual.p, r: b.dataset.arbolIr === 'si' ? 'Sí' : 'No' });
        pintarArbol(sig);
        if (ARBOL[sig].fin) P.ver('decision', ARBOL[sig].fin, 2, b);
    }

    /* ---------- Misiones con editor ---------- */
    const lis = doc => [...doc.querySelectorAll('li')];
    const enlace = a => !!a && (a.getAttribute('href') || '').trim() !== '';
    const REQ_M1 = {
        h1: doc => { const h = doc.querySelector('h1'); return !!h && h.textContent.trim() !== ''; },
        ol: doc => { const ol = doc.querySelector('ol'); return !!ol && ol.querySelectorAll('li').length >= 5; },
        recetas: doc => { const ol = doc.querySelector('ol'), l = ol ? [...ol.querySelectorAll('li')] : []; return l.length >= 5 && l.every(li => enlace(li.querySelector('a'))); },
        video: doc => [...doc.querySelectorAll('a')].some(a => enlace(a) && !a.closest('ol')),
        img: doc => { const im = [...doc.querySelectorAll('img')]; return im.length > 0 && im.every(i => (i.getAttribute('src') || '').trim() && (i.getAttribute('alt') || '').trim()); }
    };
    const HTML_M2 = '<nav><a>Inicio</a><a>Carta</a><a>Contacto</a></nav><h1>Menú del día</h1><ol><li>Sancocho</li><li>Mote de queso</li><li>Arroz con coco</li><li>Bocachico frito</li><li>Limonada de panela</li></ol>';
    const fondo = doc => {
        const b = getComputedStyle(doc.body).backgroundColor, h = getComputedStyle(doc.documentElement).backgroundColor;
        return P.hsl(b) ? b : h;
    };
    const REQ_M2 = {
        flex: doc => { const s = getComputedStyle(doc.querySelector('nav')); return /flex$/.test(s.display) && parseFloat(s.flexDirection.startsWith('column') ? s.rowGap : s.columnGap) > 0; },
        grid: doc => { const s = getComputedStyle(doc.querySelector('ol')); return /grid$/.test(s.display) && s.gridTemplateColumns.split(' ').filter(c => parseFloat(c) > 0).length >= 2; },
        pizarra: doc => { const c = P.hsl(fondo(doc)); return !!c && c.l < .35; },
        crema: doc => lis(doc).every(li => { const c = P.hsl(getComputedStyle(li).color); return !!c && c.l > .75; }),
        margen: doc => lis(doc).every(li => { const s = getComputedStyle(li); return ['marginTop', 'marginBottom', 'marginLeft'].some(k => parseFloat(s[k]) > 0); }),
        borde: doc => lis(doc).every(li => { const s = getComputedStyle(li); return ['Top', 'Right', 'Bottom', 'Left'].some(l => parseFloat(s[`border${l}Width`]) > 0 && s[`border${l}Style`] !== 'none'); })
    };
    const SIN_MARGEN = (cuerpo, css) => `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><style>${css}</style></head><body>${cuerpo}</body></html>`;

    /* ---------- Evaluación ---------- */
    const QUIZ = [
        { pregunta: '¿Cuál de estas propiedades pertenece a Flexbox y no a Grid?', opciones: ['flex-direction', 'grid-template-columns', 'grid-area', 'grid-template-rows'], correcta: 0, objetivo: 'o1' },
        { pregunta: '¿Qué propiedad de Grid define el tamaño de las columnas?', opciones: ['grid-template-rows', 'grid-template-columns', 'grid-area', 'gap'], correcta: 1, objetivo: 'o1' },
        { pregunta: '¿Cuál es la diferencia principal entre Flexbox y Grid?', opciones: ['Flexbox trabaja en una dimensión (fila o columna) y Grid en dos (filas y columnas)', 'Son iguales: solo cambia el nombre', 'Grid solo sirve para tablas de datos', 'Flexbox solo funciona en celulares'], correcta: 0, objetivo: 'o1', bien: '¡Correcto! Por eso Flexbox brilla en menús y Grid en catálogos y plantillas.' },
        { pregunta: '¿Qué valor de flex-direction pone los ítems uno debajo del otro?', opciones: ['row', 'column', 'row-reverse', 'diagonal'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! diagonal no existe; row y row-reverse los ponen en fila.' },
        { pregunta: 'En un contenedor flex en fila, ¿qué propiedad reparte los ítems a lo largo de la fila?', opciones: ['text-align', 'vertical-align', 'justify-content', 'font-size'], correcta: 2, objetivo: 'o1', bien: '¡Correcto! justify-content trabaja en el eje principal y align-items en el cruzado.' },
        { pregunta: '¿Qué significa la unidad fr en grid-template-columns?', opciones: ['Una fracción del espacio libre del contenedor', 'Un número fijo de píxeles', 'El tamaño de la fuente', 'Una fila completa'], correcta: 0, objetivo: 'o1', bien: '¡Correcto! Con 1fr 2fr la segunda columna recibe el doble de espacio que la primera.' },
        { pregunta: '¿Qué hace grid-column: span 2 en una caja de la cuadrícula?', opciones: ['La esconde', 'Hace que ocupe dos columnas', 'La mueve a la columna 2', 'Le pone dos bordes'], correcta: 1, objetivo: 'o1' },
        { pregunta: '¿Por qué Flexbox y Grid ayudan a tener un CSS más corto y fácil de mantener?', opciones: ['Alinean y reparten el espacio con pocas propiedades, sin trucos de márgenes ni posiciones', 'Porque borran el HTML que sobra', 'Porque hacen que la página no necesite CSS', 'Porque solo funcionan con imágenes'], correcta: 0, objetivo: 'o2', bien: '¡Correcto! Menos código y más claro: menos errores y una página más liviana.' },
        { pregunta: 'En tu equipo, una persona hace el menú y otra el catálogo de la tienda. ¿Cómo evitan que sus estilos choquen?', opciones: ['Acuerdan nombres de clase claros para cada parte (.menu, .catalogo) y revisan juntos el resultado', 'Cada uno escribe los estilos directamente en las etiquetas, sin avisar', 'Usan el mismo nombre de clase para todo', 'Trabajan en archivos distintos y nunca los juntan'], correcta: 0, objetivo: 'o3', bien: '¡Correcto! Acuerdos y revisión en equipo evitan que un cambio dañe el trabajo del otro.' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.demo-portada span', slide), { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .12, ease: 'back.out(2)', delay: .4, clearProps: 'transform' }))
        },
        acciones: P.acciones,
        alClic: b => {
            if (P.alClic(b)) return;
            if (b.dataset.modelo) modelo(b);
            else if (b.dataset.arbolIr) arbol(b);
        },
        alIniciar: () => {
            P.iniciar();
            modelo(null, true);
            Object.keys(PATIOS).forEach(k => {
                patio(k);
                $$(`[data-patio="${k}"] [data-p]`).forEach(i => i.addEventListener(i.type === 'checkbox' || i.tagName === 'SELECT' ? 'change' : 'input', () => patio(k, i)));
            });
            pintarArbol('inicio');
            P.traza('cajas', {
                archivos: { 'index.html': { lang: 'html', texto: HTML_F }, 'styles.css': { lang: 'css', texto: CSS_F } },
                inicio: 'Pulsa <b>Siguiente paso</b> para organizar tres cajas con Flexbox.',
                vistaInicial: DOC(''), pasos: PASOS_F, desc: 'cajas'
            });
            P.traza('cuadricula', {
                archivos: { 'index.html': { lang: 'html', texto: HTML_G }, 'styles.css': { lang: 'css', texto: CSS_G } },
                inicio: 'Pulsa <b>Siguiente paso</b> para construir una cuadrícula de 3 columnas y 2 filas con Grid.',
                vistaInicial: DOC(''), pasos: PASOS_G, desc: 'cuadricula'
            });
            P.editor('m1', { armar: html => P.PAGINA(html), requisitos: REQ_M1, xp: 40, insignia: 'm1', fin: '¡Menú listo! Copia el código y guárdalo como <code>menu.html</code>.' });
            P.editor('m2', { armar: css => SIN_MARGEN(HTML_M2, css), requisitos: REQ_M2, xp: 40, insignia: 'm2', fin: '¡Qué menú tan provocativo! Flexbox ordena los enlaces y Grid, los platos. Copia el CSS para entregarlo.' });
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya sabes organizar una página con Flexbox y Grid.' } }
    });
})();
