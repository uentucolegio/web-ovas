/* =========================================================
   OVA · CSS básico: selectores y propiedades (familia Laboratorio)
   Lo común (diapositivas, XP, misiones por casos, evaluación) lo hace
   comun/motor.js. Aquí van las piezas de laboratorio y lo propio del OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-css-basico-selectores-y-propiedades-v1',
        xpMax: 170,
        descubrimientos: ['aplicar', 'regla', 'selectores', 'propiedades', 'sobremi', 'cascada'],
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
        aplicar: { p: 'Al aplicar CSS, ¿qué cambió en la página de Ana?',
            ops: [ ['El aspecto: fondo, letra y colores'], ['El texto del párrafo', 'Compara: dice lo mismo antes y después.'], ['Las etiquetas HTML', 'El HTML sigue igual.']],
            bien: 'El HTML y el texto son los mismos; CSS solo cambia cómo se ven.' },
        regla: { p: 'En <code>p { font-size: 18px; }</code>, ¿cuál es la propiedad?',
            ops: [ ['<code>font-size</code>'], ['<code>p</code>', '<code>p</code> dice a quién se aplica la regla: es el selector.'], ['<code>18px</code>', '<code>18px</code> dice cuánto: es el valor.']],
            bien: 'Es lo que se cambia: el tamaño de la letra. <code>p</code> es el selector y <code>18px</code>, el valor.' }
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
    /** Página sin los estilos base del navegador simulado: así se ve el «antes» real. */
    const CRUDA = (cuerpo, css = '') => `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><style>${css}</style></head><body>${cuerpo}</body></html>`;

    /* ---------- HTML estructura, CSS da estilo ---------- */
    const ANA = '<h1>Hola, soy Ana</h1><p>Me gusta la programación y aprender cosas nuevas.</p>';
    const CSS_ANA = 'body { background-color: #f0f8ff; font-family: Arial, sans-serif; } h1 { color: #2c3e50; } p { color: #34495e; }';
    let conEstilo = false;
    function pintarAna() {
        P.mostrar($('[data-aplicar-vista]'), CRUDA(ANA, conEstilo ? CSS_ANA : ''));
        $('[data-aplicar-txt]').textContent = conEstilo ? 'Quitar CSS' : 'Aplicar CSS';
    }

    /* ---------- Tres formas de seleccionar ---------- */
    const TIENDA = '<h1>Camisetas</h1><p class="destacado">¡Nueva colección!</p><p id="precio">Precio: $35.000</p><p>Envíos a toda Córdoba.</p><p class="destacado">Paga contra entrega.</p>';
    const QUE = { elemento: 'todas las etiquetas de ese tipo', clase: 'todos los elementos que tienen esa clase', id: 'el único elemento con ese id' };
    function probarSelector(b) {
        const sel = b.dataset.selector, marco = $('[data-selector-vista]');
        $$('[data-selector]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        P.mostrar(marco, P.PAGINA(TIENDA, `${sel} { background: #fde68a; outline: 2px solid #f59e0b; }`));
        marco.addEventListener('load', () => {
            const n = marco.contentDocument.querySelectorAll(sel).length;
            $('[data-selector-nota]').innerHTML = `<code>${P.esc(sel)} { … }</code> elige ${QUE[b.dataset.tipo]}: aquí, <b>${n}</b> elemento${n === 1 ? '' : 's'}.`;
        }, { once: true });
        P.ver('selectores', b.dataset.tipo, 3, b);
    }

    /* ---------- Propiedades más comunes ---------- */
    function pintarPropiedades(origen) {
        const decl = $$('[data-prop]').map(i => `  ${i.dataset.prop}: ${i.value}${i.dataset.unidad || ''};`).join('\n');
        const css = `.caja {\n${decl}\n}`;
        $('[data-props-codigo] code').innerHTML = P.colorear(css, 'css');
        P.mostrar($('[data-props-vista]'), CRUDA('<div class="caja">Camisetas personalizadas con tu diseño</div>', 'body{margin:0;padding:10px;background:#f1f5f9;font-family:Arial,sans-serif}' + css));
        if (origen) P.ver('propiedades', origen.dataset.prop, 7, origen);
    }

    /* ---------- «Sobre mí», paso a paso ---------- */
    const HTML = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8">
    <title>Sobre mí</title>
    <link rel="stylesheet" href="estilos.css">
  </head>
  <body>
    <h1>Hola, soy Ana</h1>
    <p>Me gusta la programación y aprender cosas nuevas.</p>
  </body>
</html>`;
    const CSS = `body {
  background-color: #f0f8ff;
  font-family: Arial, sans-serif;
}
h1 {
  color: #2c3e50;
}
p {
  color: #34495e;
}`;
    const H1 = '<h1>Hola, soy Ana</h1>', PA = '<p>Me gusta la programación y aprender cosas nuevas.</p>';
    const PASOS = [
        { archivo: 'index.html', hasta: 0, vista: CRUDA(''), nota: '<b>1.</b> Crea una carpeta para el proyecto, por ejemplo <code>sobre-mi</code>, y dentro dos archivos: <code>index.html</code> y <code>estilos.css</code>.' },
        { archivo: 'index.html', lineas: [0, 1, 2, 6, 7, 10, 11], activa: [0, 1, 2, 6, 7, 10, 11], nota: '<b>2.</b> En <code>index.html</code>, escribe la estructura base de HTML5: <code>&lt;!DOCTYPE html&gt;</code>, <code>&lt;html&gt;</code>, <code>&lt;head&gt;</code> y <code>&lt;body&gt;</code>.' },
        { archivo: 'index.html', lineas: [0, 1, 2, 6, 7, 10, 11], activa: [1], nota: '<b>3.</b> Configura el idioma en la etiqueta <code>&lt;html lang="es"&gt;</code>.' },
        { archivo: 'index.html', lineas: [0, 1, 2, 3, 6, 7, 10, 11], activa: [3], nota: '<b>4.</b> En el <code>&lt;head&gt;</code>, agrega la codificación con <code>&lt;meta charset="UTF-8"&gt;</code>: así se ven bien las tildes y la ñ.' },
        { archivo: 'index.html', lineas: [0, 1, 2, 3, 4, 6, 7, 10, 11], activa: [4], nota: '<b>5.</b> Coloca el título de la pestaña: <code>&lt;title&gt;Sobre mí&lt;/title&gt;</code>.' },
        { archivo: 'index.html', lineas: [0, 1, 2, 3, 4, 5, 6, 7, 10, 11], activa: [5], nota: '<b>6.</b> Vincula el archivo CSS con <code>&lt;link rel="stylesheet" href="estilos.css"&gt;</code>. Todavía está vacío.' },
        { archivo: 'index.html', lineas: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11], activa: [8], vista: CRUDA(H1), nota: '<b>7.</b> Agrega el encabezado <code>&lt;h1&gt;Hola, soy Ana&lt;/h1&gt;</code>. Sin CSS, el navegador usa su letra y colores por defecto.' },
        { archivo: 'index.html', activa: [9], vista: CRUDA(H1 + PA), nota: '<b>8.</b> Agrega el párrafo. Guarda y abre <code>index.html</code> en el navegador: funciona, pero se ve plano.' },
        { archivo: 'estilos.css', hasta: 4, activa: [0, 1, 2, 3], vista: CRUDA(H1 + PA, 'body { background-color: #f0f8ff; font-family: Arial, sans-serif; }'), nota: '<b>9.</b> En <code>estilos.css</code>, la regla <code>body</code> pinta toda la página de AliceBlue y define la letra. Todo el texto <b>hereda</b> esa fuente; si no hay Arial, usa otra <i>sans-serif</i>.' },
        { archivo: 'estilos.css', hasta: 7, activa: [4, 5, 6], vista: CRUDA(H1 + PA, 'body { background-color: #f0f8ff; font-family: Arial, sans-serif; } h1 { color: #2c3e50; }'), nota: '<b>10.</b> La regla <code>h1</code> pone el título en un azul grisáceo oscuro: destaca más que el resto del texto.' },
        { archivo: 'estilos.css', activa: [7, 8, 9], vista: CRUDA(H1 + PA, CSS_ANA), nota: '<b>11.</b> La regla <code>p</code> usa un azul grisáceo un poco más claro: el texto es legible y el título sigue destacando.' },
        { archivo: 'estilos.css', nota: '<b>12.</b> Guarda ambos archivos con <kbd>Ctrl</kbd> + <kbd>S</kbd> y recarga el navegador: ese es el resultado del CSS sobre tu HTML.' }
    ];

    /* ---------- Misiones con editor ---------- */
    const HTML_M1 = '<h1>Ana Pérez</h1><p>Estudio programación web y me encanta el diseño.</p>';
    const HTML_M2 = '<h1>Menú del día</h1><ol><li>Sancocho</li><li>Mote de queso</li><li>Arroz con coco</li><li>Bocachico frito</li><li>Limonada de panela</li></ol>';
    const fondo = doc => {
        const b = getComputedStyle(doc.body).backgroundColor, h = getComputedStyle(doc.documentElement).backgroundColor;
        return P.hsl(b) ? b : h;
    };
    const REQ_M1 = {
        h1: doc => P.esTono(P.estilo(doc, 'h1', 'color'), 'azul'),
        p: doc => P.esTono(P.estilo(doc, 'p', 'color'), 'verde'),
        fondo: doc => P.esTono(fondo(doc), 'amarillo')
    };
    const lis = doc => [...doc.querySelectorAll('li')];
    const REQ_M2 = {
        pizarra: doc => { const c = P.hsl(fondo(doc)); return !!c && c.l < .35; },
        crema: doc => lis(doc).every(li => { const c = P.hsl(getComputedStyle(li).color); return !!c && c.l > .75; }),
        margen: doc => lis(doc).every(li => { const s = getComputedStyle(li); return ['marginTop', 'marginBottom', 'marginLeft'].some(k => parseFloat(s[k]) > 0); }),
        borde: doc => lis(doc).every(li => { const s = getComputedStyle(li); return ['Top', 'Right', 'Bottom', 'Left'].some(l => parseFloat(s[`border${l}Width`]) > 0 && s[`border${l}Style`] !== 'none'); })
    };

    /* ---------- Evaluación ---------- */
    const QUIZ = [
        { pregunta: '¿Qué significa CSS?', opciones: ['Cascading Style Sheets (hojas de estilo en cascada)', 'Computer Style System', 'Coding Style Sheets', 'Creative Screen Sections'], correcta: 0, objetivo: 'o1' },
        { pregunta: '¿Cuál es la función principal de CSS?', opciones: ['Estructurar el contenido de una página web', 'Dar estilo y presentación visual a los elementos HTML', 'Guardar los datos de los usuarios', 'Crear la base de datos de la tienda'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! HTML estructura y CSS da estilo.' },
        { pregunta: 'En la tienda hay un párrafo con id="precio". ¿Qué selector lo elige solo a él?', opciones: ['.precio', '#precio', 'precio', 'p.precio'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! El numeral (#) selecciona por id; el punto (.) por clase.' },
        { pregunta: '¿Qué propiedad CSS cambia el color del texto?', opciones: ['text-color', 'font-color', 'color', 'background-color'], correcta: 2, objetivo: 'o1' },
        { pregunta: '¿Cuál es la diferencia entre margin y padding?', opciones: ['margin es el espacio interno y padding el externo', 'margin es el espacio externo y padding el interno', 'No hay diferencia, son lo mismo', 'margin es para textos y padding para imágenes'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! margin separa el elemento de los demás; padding separa el contenido de su borde.' },
        { pregunta: 'Dos reglas con el mismo selector le dan colores distintos a un párrafo. ¿Cuál se aplica?', opciones: ['La primera que aparece en el archivo', 'La que aparece más abajo en el archivo', 'Ninguna: el texto queda negro', 'El navegador elige una al azar'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! Si empatan en especificidad, gana la última: eso es la cascada.' },
        { pregunta: '¿Cuál es la forma correcta de escribir una declaración CSS?', opciones: ['propiedad: valor;', 'propiedad = valor', 'propiedad -> valor', 'valor: propiedad;'], correcta: 0, objetivo: 'o2', bien: '¡Correcto! Dos puntos entre propiedad y valor, y punto y coma al final.' },
        { pregunta: 'La tienda de Pedrito tiene diez páginas con el mismo diseño. ¿Dónde conviene escribir los estilos?', opciones: ['Con el atributo style dentro de cada etiqueta de cada página', 'En un archivo .css enlazado con link desde todas las páginas', 'En el title de cada página', 'No hace falta: el navegador los adivina'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! Un solo archivo se descarga una vez y se cambia en un solo lugar.' },
        { pregunta: 'Tres compañeros editan el mismo archivo estilos.css. ¿Qué les ayuda a trabajar sin enredarse?', opciones: ['Usar nombres de clase claros y comentarios que expliquen cada sección', 'Escribir todas las reglas en una sola línea', 'Que cada uno repita las reglas de los otros', 'No usar clases ni id'], correcta: 0, objetivo: 'o3', bien: '¡Correcto! El código ordenado y comentado se entiende y se revisa en equipo.' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: Object.assign({}, P.acciones, {
            aplicar: b => { conEstilo = !conEstilo; pintarAna(); if (conEstilo) descubrir('aplicar', b); }
        }),
        alClic: b => {
            if (P.alClic(b)) return;
            if (b.dataset.selector) probarSelector(b);
        },
        alIniciar: () => {
            P.iniciar();
            pintarAna();
            P.mostrar($('[data-selector-vista]'), P.PAGINA(TIENDA));
            pintarPropiedades();
            $$('[data-prop]').forEach(i => i.addEventListener('input', () => pintarPropiedades(i)));
            P.traza('sobremi', {
                archivos: { 'index.html': { lang: 'html', texto: HTML }, 'estilos.css': { lang: 'css', texto: CSS } },
                inicio: 'Pulsa <b>Siguiente paso</b> para crear la página «Sobre mí» de Ana y darle estilo.',
                vistaInicial: CRUDA(''), pasos: PASOS, desc: 'sobremi'
            });
            P.editor('m1', { armar: css => CRUDA(HTML_M1, css), requisitos: REQ_M1, xp: 40, insignia: 'm1', fin: '¡Tu página es colorida! Copia el CSS y guárdalo como <code>estilos.css</code>.' });
            P.editor('m2', { armar: css => CRUDA(HTML_M2, css), requisitos: REQ_M2, xp: 40, insignia: 'm2', fin: '¡Qué menú tan provocativo! Copia el CSS para entregarlo.' });
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya sabes seleccionar y dar estilo con CSS.' } }
    });
})();
