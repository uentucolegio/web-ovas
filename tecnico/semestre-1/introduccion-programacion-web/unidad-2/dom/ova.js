/* =========================================================
   OVA · DOM en JavaScript (familia Laboratorio)
   Lo común (diapositivas, XP, misiones, evaluación) lo hace
   comun/motor.js. Aquí van las piezas de laboratorio y lo propio del OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-dom-javascript-v1',
        xpMax: 150,
        descubrimientos: ['arbol', 'partes', 'acceso', 'contenido', 'estilos', 'crear'],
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
        arbol: { p: '¿Cuál nodo es el padre de <code>head</code> y de <code>body</code>?',
            ops: [ ['<code>html</code>'], ['<code>document</code>', '<code>document</code> está un nivel más arriba.'], ['<code>main</code>', '<code>main</code> es hijo de <code>body</code>.']],
            bien: '<code>head</code> y <code>body</code> son hermanos: los dos cuelgan de <code>html</code>.' },
        partes: { p: 'En <code>&lt;a href="inicio.html"&gt;Inicio&lt;/a&gt;</code>, ¿qué es la palabra «Inicio»?',
            ops: [ ['Un nodo de texto'], ['Un atributo', 'El atributo es <code>href="inicio.html"</code>.'], ['Una etiqueta', 'Las etiquetas van entre los signos <code>&lt;</code> y <code>&gt;</code>.']],
            bien: 'Es un nodo de texto, hijo del elemento <code>a</code>.' },
        estilos: { p: 'Un botón debe poner y quitar la clase <code>oculto</code>. ¿Qué instrucción usas?',
            ops: [ ['<code>classList.toggle("oculto")</code>'], ['<code>style.color = "red"</code>', '<code>style</code> cambia una sola propiedad de CSS, no la clase.'], ['<code>setAttribute("href", "#")</code>', 'Eso cambia la dirección de un enlace.']],
            bien: '<code>toggle</code> pone la clase si no está y la quita si está.' }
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
    const resaltar = (el, cls = 'brilla') => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

    /* ---------- Árbol del DOM ---------- */
    const NOTAS_ARBOL = {
        document: '<code>document</code> es la raíz: desde él JavaScript llega a cualquier parte de la página.',
        html: '<code>html</code> es el único <b>elemento</b> hijo de <code>document</code> y el padre de todo lo demás.',
        head: '<code>head</code> guarda lo que no se ve: el título de la pestaña, los metadatos y los estilos.',
        body: '<code>body</code> guarda lo visible: encabezado, contenido principal y pie. Cada rama es un nodo que puedes cambiar.'
    };
    function nodo(b) {
        const abierto = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', String(abierto));
        const hijos = b.nextElementSibling;
        if (hijos) { hijos.hidden = !abierto; if (abierto) gsap.fromTo(hijos.children, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3, stagger: .06 }); }
        if (abierto) { $('[data-arbol-nota]').innerHTML = NOTAS_ARBOL[b.dataset.nodo]; P.ver('arbol', b.dataset.nodo, 4, b); }
    }

    /* ---------- Acceder a los elementos ---------- */
    const frutas = () => $('[data-frutas]');
    function marcarFrutas(lista) {
        $$('.encontrado', frutas()).forEach(x => x.classList.remove('encontrado'));
        lista.forEach(x => resaltar(x, 'encontrado'));
    }
    const ACCESO = {
        id: { sel: '#titulo', uno: true, txt: 'getElementById busca <b>un</b> elemento por su <code>id</code>. Es el más rápido cuando el elemento es único.' },
        uno: { sel: '.item', uno: true, txt: 'querySelector usa un selector de CSS y devuelve solo la <b>primera</b> coincidencia: Manzana.' },
        todos: { sel: '.item', uno: false, txt: 'querySelectorAll devuelve <b>todas</b> las coincidencias en una lista. Recórrela con <code>forEach</code>.' }
    };
    function acceso(b) {
        const k = b.dataset.acceso, a = ACCESO[k], c = con('acceso');
        const lista = a.uno ? [$(a.sel, frutas())] : $$(a.sel, frutas());
        marcarFrutas(lista);
        $$('[data-acceso]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        c.limpiar();
        c.log(a.uno ? `→ <${lista[0].tagName.toLowerCase()}> ${lista[0].textContent}` : `→ NodeList(${lista.length}): ${lista.map(x => x.textContent).join(', ')}`);
        c.log(a.txt.replace(/<[^>]+>/g, ''), 'nota');
        P.ver('acceso', k, 3, b);
    }
    function probarSelector() {
        const sel = $('[data-selector-libre]').value.trim(), c = con('acceso');
        c.limpiar();
        if (!sel) { c.log('Escribe un selector para probar.', 'error'); return; }
        let lista;
        try { lista = $$(sel, frutas()); } catch (e) { c.log('Ese selector no es válido.', 'error'); return; }
        marcarFrutas(lista);
        c.log(lista.length ? `Coincidencias: ${lista.length}` : 'No se encontraron coincidencias.', lista.length ? '' : 'error');
    }

    /* ---------- textContent o innerHTML ---------- */
    const VALOR = 'Hola <b>Ana</b>';
    const NOTAS_CONTENIDO = {
        texto: '<code>textContent</code> pone el texto <b>tal cual</b>: las etiquetas se ven como letras. Es más seguro y más rápido.',
        html: '<code>innerHTML</code> <b>interpreta</b> las etiquetas: «Ana» sale en negrita. Úsalo solo cuando de verdad necesites HTML.'
    };
    function contenido(b) {
        const k = b.dataset.contenido, caja = $(`[data-salida="${k}"]`);
        if (k === 'texto') caja.textContent = VALOR; else caja.innerHTML = VALOR;
        resaltar(caja);
        $('[data-contenido-nota]').innerHTML = NOTAS_CONTENIDO[k];
        P.ver('contenido', k, 2, b);
    }

    /* ---------- Estilos, clases y atributos ---------- */
    function cambio(b) {
        const k = b.dataset.cambio, t = $('[data-tarjeta-demo]'), a = $('[data-enlace-demo]'), c = con('cambios'), nota = $('[data-cambio-nota]');
        if (k === 'estilo') {
            const puesto = t.style.backgroundColor !== '';
            t.style.backgroundColor = puesto ? '' : '#fde68a';
            c.log(puesto ? 'style.backgroundColor = "" (vuelve al original)' : 'style.backgroundColor = "#fde68a"');
            nota.innerHTML = '<code>style</code> cambia <b>una</b> propiedad de CSS directamente. En JavaScript se escribe en camelCase: <code>backgroundColor</code>, no <code>background-color</code>.';
        } else if (k === 'clase') {
            const on = t.classList.toggle('destacada');
            c.log(`classList.toggle("destacada") → ${on}`);
            nota.innerHTML = '<code>classList.toggle</code> pone la clase si no está y la quita si está. Así cambias <b>varios estilos</b> a la vez desde el CSS.';
        } else {
            a.setAttribute('href', 'https://developer.mozilla.org/es/');
            c.log('getAttribute("href") → "https://developer.mozilla.org/es/"');
            nota.innerHTML = '<code>setAttribute</code> cambia un atributo: ahora el enlace «Ver más» lleva a MDN. Pruébalo.';
        }
        resaltar(t);
        P.ver('estilos', k, 3, b);
    }

    /* ---------- Crear y eliminar ---------- */
    let creados = 2;
    const COD_LISTA = {
        inicio: '// Pulsa Agregar o Eliminar último',
        agregar: n => `const li = document.createElement("li");\nli.textContent = "Elemento ${n}";\nlista.append(li);`,
        eliminar: '// Busca el último hijo y lo quita\nlista.lastElementChild.remove();',
        vacia: '// La lista está vacía:\n// no hay nada que eliminar'
    };
    const pintarCodigoLista = txt => { $('[data-codigo-lista] code').innerHTML = P.colorear(txt, 'js'); };
    function lista(b) {
        const ul = $('[data-lista-demo]'), k = b.dataset.lista;
        if (k === 'agregar') {
            creados++;
            const li = document.createElement('li');
            li.textContent = `Elemento ${creados}`;
            ul.append(li);
            gsap.fromTo(li, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: .3 });
            pintarCodigoLista(COD_LISTA.agregar(creados));
        } else {
            const ultimo = ul.lastElementChild;
            if (!ultimo) { pintarCodigoLista(COD_LISTA.vacia); P.sacudir(ul); return; }
            ultimo.remove();
            pintarCodigoLista(COD_LISTA.eliminar);
        }
        P.ver('crear', k, 2, b);
    }

    /* ---------- Misión 1: estados de ánimo ---------- */
    const ANIMOS = { feliz: '#fde047', triste: '#93c5fd', energetico: '#fdba74' };
    const animosVistos = new Set();
    function animo(b) {
        const k = b.dataset.animo, vista = $('[data-animo-vista]');
        vista.style.backgroundColor = ANIMOS[k];
        resaltar(vista);
        animosVistos.add(k);
        if (animosVistos.size < 3) { retro('m1', true, `¡Funciona! Llevas ${animosVistos.size} de 3 botones. Prueba los demás.`); return; }
        if (completarMision('m1', 'm1', 30, b)) retro('m1', true, '¡Listo! Cada botón cambia el fondo con <code>document.body.style.backgroundColor</code>.');
    }

    /* ---------- Misión 2: carrito ---------- */
    function llenarCarrito(b) {
        const cont = $('[data-contador]'), prod = $('[data-producto-2]');
        [1, 2, 3].forEach((n, i) => setTimeout(() => { cont.textContent = n; resaltar(cont); }, 250 * (i + 1)));
        setTimeout(() => {
            prod.textContent = 'Oferta'; prod.classList.add('oferta'); resaltar(prod);
            completarMision('m2', 'm2', 30, b);
        }, 1000);
    }

    /* ---------- Misión 3: bienvenida ---------- */
    function bienvenida(b) {
        const campo = $('[data-nombre-demo]'), msj = $('[data-mensaje-demo]');
        campo.value = ''; msj.textContent = '';
        'Ana'.split('').forEach((l, i) => setTimeout(() => { campo.value += l; }, 180 * (i + 1)));
        setTimeout(() => {
            msj.textContent = '¡Bienvenida, ' + campo.value + '!'; resaltar(msj);
            completarMision('m3', 'm3', 30, b);
        }, 900);
    }

    /* ---------- Evaluación ---------- */
    const QUIZ = [
        { pregunta: '¿Qué significa DOM?', opciones: ['Document Object Model', 'Data Object Management', 'Digital Online Method', 'Dynamic Object Module'], correcta: 0, objetivo: 'o1', bien: '¡Correcto! DOM es Document Object Model: el modelo de objetos del documento.' },
        { pregunta: '¿Cómo se representa el DOM?', opciones: ['Como una lista lineal', 'Como un árbol jerárquico', 'Como una tabla de datos', 'Como un archivo JSON'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! El DOM es un árbol: document → html → head y body → los demás elementos.' },
        { pregunta: '¿Para qué sirve la manipulación del DOM?', opciones: ['Solo para leer contenido', 'Para modificar dinámicamente el contenido y los estilos de una página', 'Para crear bases de datos', 'Para diseñar páginas estáticas'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! Con el DOM la página cambia mientras la usas.' },
        { pregunta: '¿Qué método busca un elemento por su id y recibe ese id sin el signo #?', opciones: ['document.querySelector()', 'document.getElementByClass()', 'document.getElementById()', 'document.selectById()'], correcta: 2, objetivo: 'o2', bien: '¡Correcto! Se escribe getElementById("titulo"). Con querySelector también se puede, pero lleva #: querySelector("#titulo").' },
        { pregunta: '¿Cuál es la diferencia entre innerHTML y textContent?', opciones: ['No hay diferencia', 'innerHTML interpreta las etiquetas HTML; textContent pone solo texto plano', 'textContent siempre es más lento', 'innerHTML ya no se puede usar'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! innerHTML interpreta las etiquetas; textContent las muestra como texto.' },
        { pregunta: '¿Cuáles dos formas sirven para acceder al body de una página?', opciones: ['document.body y document.querySelector("body")', 'document.getBody() y document.body', 'document.querySelector("body") y document.getBody()', 'document.page y document.body'], correcta: 0, objetivo: 'o2', bien: '¡Correcto! document.body es el atajo; querySelector("body") también lo encuentra. getBody() no existe.' },
        { pregunta: '¿Cómo se cambia el color de fondo de un elemento usando el DOM?', opciones: ['elemento.backgroundColor = "red"', 'elemento.style.backgroundColor = "red"', 'elemento.color.background = "red"', 'elemento.css.backgroundColor = "red"'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! Los estilos se cambian con style y la propiedad en camelCase.' },
        { pregunta: '¿Qué propiedad se usa para cambiar lo que hay escrito en un campo de texto (input)?', opciones: ['text', 'content', 'value', 'data'], correcta: 2, objetivo: 'o3', bien: '¡Correcto! value lee o cambia lo que hay escrito en un campo.' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => {
                const h = $('[data-portada-titulo]', slide);
                h.textContent = 'Mi página'; h.classList.remove('cambiado');
                ova.registrar(gsap.fromTo($$('.portada-demo', slide), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5, delay: .8 }));
                setTimeout(() => { h.textContent = '¡Hola, DOM!'; h.classList.add('cambiado'); P.latir(h); }, 1800);
            }
        },
        acciones: Object.assign({}, P.acciones, {
            'probar-selector': () => probarSelector()
        }),
        alClic: b => {
            if (P.alClic(b)) return;
            if (b.dataset.nodo) nodo(b);
            else if (b.dataset.acceso) acceso(b);
            else if (b.dataset.contenido) contenido(b);
            else if (b.dataset.cambio) cambio(b);
            else if (b.dataset.lista) lista(b);
            else if (b.dataset.animo) animo(b);
        },
        alIniciar: () => {
            P.iniciar();
            pintarCodigoLista(COD_LISTA.inicio);
            $('[data-selector-libre]').addEventListener('keydown', e => { if (e.key === 'Enter') probarSelector(); });
            P.completarCodigo('m1', {
                respuestas: [ ['getElementById'], ['body'], ['backgroundColor', 'background']],
                pista: 'Pista: busca por id, el fondo es del body y la propiedad de estilo va en camelCase.',
                listo: '¡Código correcto! Ahora prueba los tres botones de la página.',
                alAcertar: () => $$('[data-animo]').forEach(x => { x.disabled = false; })
            });
            P.completarCodigo('m2', {
                respuestas: [ ['textContent', 'innerHTML', 'innerText'], ['querySelectorAll'], ['Oferta']],
                pista: 'Pista: textContent cambia el texto y querySelectorAll trae todos los productos.',
                listo: '¡Correcto! Mira el carrito.',
                alAcertar: b => llenarCarrito(b)
            });
            P.completarCodigo('m3', {
                respuestas: [ ['value'], ['textContent', 'innerText', 'innerHTML'], ['value']],
                pista: 'Pista: lo escrito en un campo está en value; el mensaje se pone con textContent.',
                listo: '¡Correcto! Mira el formulario.',
                alAcertar: b => bienvenida(b)
            });
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya sabes encontrar y cambiar los elementos de una página.' } }
    });
})();
