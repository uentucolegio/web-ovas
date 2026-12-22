/* =========================================================
   OVA · Validación de formularios en JavaScript (familia Laboratorio)
   Lo común (diapositivas, XP, misiones, evaluación) lo hace
   comun/motor.js. Aquí van las piezas de laboratorio y lo propio del OVA.
   Ningún formulario de este OVA envía ni guarda lo que se escribe.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-validacion-formularios-v1',
        xpMax: 140,
        descubrimientos: ['piezas', 'tipos', 'html', 'js', 'cuando'],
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
        piezas: { p: 'Un cliente va a escribir una opinión de varias líneas. ¿Qué pieza usas?',
            ops: [ ['<code>textarea</code>'], ['<code>input</code>', '<code>input</code> es de una sola línea.'], ['<code>select</code>', '<code>select</code> es para elegir de una lista, no para escribir.']],
            bien: '<code>textarea</code> recibe texto de varias líneas.' },
        tipos: { p: 'Una encuesta deja elegir <b>una sola</b> talla entre S, M y L. ¿Qué <code>type</code> usas?',
            ops: [ ['<code>radio</code>'], ['<code>checkbox</code>', '<code>checkbox</code> permite marcar varias a la vez.'], ['<code>text</code>', 'Con <code>text</code> cada quien escribiría cualquier cosa.']],
            bien: 'Con <code>radio</code> se elige una sola opción del grupo.' }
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
    const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const pintar = (inp, ok) => { inp.classList.toggle('ok', ok); inp.classList.toggle('mal', !ok); };
    const decir = (el, ok, txt) => { el.textContent = txt; el.classList.toggle('ok', ok); el.classList.toggle('mal', !ok); };

    /* ---------- Tipos de input ---------- */
    const TIPOS = {
        text: ['Nombre', 'Ej.: Laura', '<b>text</b>: cualquier texto de una línea.'],
        email: ['Correo', 'usuario@dominio.com', '<b>email</b>: el navegador exige una arroba y, en el celular, muestra un teclado con @.'],
        password: ['Contraseña', 'Mínimo 8 caracteres', '<b>password</b>: oculta lo que escribes.'],
        number: ['Edad', 'Ej.: 17', '<b>number</b>: solo acepta números y muestra flechas para subir o bajar.'],
        checkbox: ['Acepto los términos', '', '<b>checkbox</b>: una casilla que se marca o se desmarca.'],
        radio: ['Opción A', '', '<b>radio</b>: para elegir una sola opción de un grupo.']
    };
    let tipoActual = 'text';
    function pintarTipo() {
        const [etiqueta, ayuda] = TIPOS[tipoActual], req = $('[data-atributo="required"]').checked, conAyuda = $('[data-atributo="placeholder"]');
        const casilla = tipoActual === 'checkbox' || tipoActual === 'radio';
        conAyuda.disabled = casilla;
        const ph = conAyuda.checked && !casilla;
        const inp = document.createElement('input');
        inp.type = tipoActual; inp.autocomplete = tipoActual === 'password' ? 'new-password' : 'off'; inp.required = req; if (ph) inp.placeholder = ayuda;
        $('[data-tipo-vista]').replaceChildren(inp);
        $('[data-tipo-etiqueta]').textContent = etiqueta + (req ? ' *' : '');
        $('[data-tipo-codigo] code').innerHTML = P.colorear(`<input type="${tipoActual}"${ph ? `\n       placeholder="${ayuda}"` : ''}${req ? '\n       required' : ''}>`, 'html');
    }
    function elegirTipo(b) {
        tipoActual = b.dataset.tipoInput;
        $$('[data-tipo-input]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        pintarTipo();
        $('[data-tipo-nota]').innerHTML = TIPOS[tipoActual][2];
        P.ver('tipos', tipoActual, 6, b);
    }
    function atributo(e) {
        pintarTipo();
        $('[data-tipo-nota]').innerHTML = e.target.dataset.atributo === 'required'
            ? '<code>required</code> vuelve el campo <b>obligatorio</b>: el formulario no se envía si está vacío.'
            : '<code>placeholder</code> muestra un <b>texto de ayuda</b> que desaparece al escribir. No reemplaza la etiqueta.';
    }

    /* ---------- Validar con HTML: el navegador revisa ---------- */
    function prepararHtml() {
        const f = $('[data-form-html]');
        f.addEventListener('invalid', e => {
            con('html').log(`${e.target.name}: ${e.target.validationMessage}`, 'error');
            P.ver('html', 'invalido', 2, f);
        }, true);
        f.addEventListener('submit', e => {
            e.preventDefault();
            con('html').log('Todo cumple: el navegador dejaría enviar.', 'bien');
            P.ver('html', 'valido', 2, f);
        });
    }

    /* ---------- Validar con JavaScript: reglas en vivo ---------- */
    function prepararJs() {
        const campo = k => $(`[data-js="${k}"]`);
        const reglas = {
            usuario: () => campo('usuario').value.length >= 4 && !/\s/.test(campo('usuario').value),
            correo: () => CORREO.test(campo('correo').value),
            clave: () => campo('clave').value.length >= 8,
            confirmar: () => campo('confirmar').value !== '' && campo('confirmar').value === campo('clave').value
        };
        $('[data-form-js]').addEventListener('input', e => {
            let bien = 0;
            Object.entries(reglas).forEach(([k, f]) => {
                const ok = f(), inp = campo(k);
                if (ok) bien++;
                $(`[data-regla="${k}"]`).classList.toggle('ok', ok);
                if (inp.value) pintar(inp, ok); else inp.classList.remove('ok', 'mal');
            });
            decir($('[data-js-estado]'), bien === 4, bien === 4 ? '¡Registro válido! Se revisó mientras escribías.' : '');
            if (bien === 4) descubrir('js', e.target);
        });
    }

    /* ---------- ¿En tiempo real o al enviar? ---------- */
    function prepararMomentos() {
        const vivo = $('[data-momento="input"]'), alFinal = $('[data-momento="submit"]'), c = con('momento');
        vivo.addEventListener('input', () => {
            const ok = CORREO.test(vivo.value);
            pintar(vivo, ok);
            c.log(`input → "${vivo.value}" ${ok ? 'válido' : 'todavía no'}`, ok ? 'bien' : '');
            P.ver('cuando', 'input', 2, vivo);
        });
        alFinal.addEventListener('input', () => alFinal.classList.remove('ok', 'mal'));
        $('[data-form-momento]').addEventListener('submit', e => {
            e.preventDefault();
            const ok = CORREO.test(alFinal.value);
            pintar(alFinal, ok);
            c.log(`submit → "${alFinal.value}" ${ok ? 'válido: se enviaría' : 'no válido: envío detenido'}`, ok ? 'bien' : 'error');
            P.ver('cuando', 'submit', 2, alFinal);
        });
    }

    /* ---------- Misión 2: inscripción ---------- */
    const habilitar = f => $$('input, select, button', f).forEach(x => { x.disabled = false; });
    function inscribir(e) {
        e.preventDefault();
        if (!P.completar.m2.listo) return;
        const edad = $('[data-m2="edad"]'), curso = $('[data-m2="curso"]'), m = $('[data-m2-mensaje]');
        const edadOk = edad.value !== '' && Number(edad.value) >= 14, cursoOk = curso.value !== '';
        pintar(edad, edadOk); pintar(curso, cursoOk);
        if (!edadOk || !cursoOk) { decir(m, false, !edadOk ? (edad.value === '' ? 'Falta la edad.' : 'Debes tener 14 años o más.') : 'Selecciona un curso de la lista.'); return; }
        decir(m, true, '¡Inscripción confirmada!');
        if (completarMision('m2', 'm2', 30, $('button', e.target))) retro('m2', true, '¡Listo! Prueba también con 13 años o sin curso: tus reglas lo detienen.');
    }

    /* ---------- Misión 3: pago ---------- */
    function pagar(e) {
        e.preventDefault();
        if (!P.completar.m3.listo) return;
        const n = $('[data-m3="numero"]'), f = $('[data-m3="fecha"]'), v = $('[data-m3="cvv"]'), m = $('[data-m3-mensaje]');
        const nOk = /^\d{16}$/.test(n.value), fOk = f.value !== '', vOk = /^\d{3}$/.test(v.value);
        pintar(n, nOk); pintar(f, fOk); pintar(v, vOk);
        if (!nOk || !fOk || !vOk) { decir(m, false, !nOk ? `El número debe tener 16 dígitos (hay ${n.value.length}).` : !fOk ? 'Falta la fecha de vencimiento.' : 'El CVV debe tener 3 dígitos.'); return; }
        decir(m, true, '¡Pago procesado con éxito!');
        if (completarMision('m3', 'm3', 30, $('button', e.target))) retro('m3', true, '¡Listo! Cada error tiene su propio mensaje: así el usuario sabe qué corregir.');
    }
    function datosPrueba() {
        const n = $('[data-m3="numero"]'), f = $('[data-m3="fecha"]'), v = $('[data-m3="cvv"]');
        n.value = '1234567812345678'; f.value = `${new Date().getFullYear() + 2}-12`; v.value = '12';
        [n, f, v].forEach(x => x.classList.remove('ok', 'mal'));
        decir($('[data-m3-mensaje]'), false, 'Ojo: uno de los datos no cumple. Pulsa «Pagar» y corrígelo.');
    }

    /* ---------- Evaluación ---------- */
    const QUIZ = [
        { pregunta: '¿Qué es la validación de formularios?', opciones: ['Un proceso para dar estilo a los formularios', 'Un proceso para verificar que los datos ingresados sean correctos', 'Una forma de enviar datos al servidor', 'Un método para crear formularios'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! Es el filtro que revisa los datos antes de aceptarlos.' },
        { pregunta: '¿Por qué es importante validar formularios?', opciones: ['Para hacer la página más bonita', 'Para evitar que se envíe información incorrecta o incompleta', 'Para aumentar el tamaño del código', 'Para eliminar campos del formulario'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! Protege los datos y ayuda al usuario a corregir a tiempo.' },
        { pregunta: '¿Qué tipo de validación ocurre en el navegador antes de enviar datos al servidor?', opciones: ['Validación del servidor', 'Validación del cliente', 'Validación de base de datos', 'Validación automática'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! El navegador es el cliente. Como se puede desactivar, valida también en el servidor.' },
        { pregunta: '¿Cómo se obtiene la longitud de un texto en JavaScript?', opciones: ['texto.size', 'texto.length', 'texto.count', 'texto.chars'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! length cuenta los caracteres.' },
        { pregunta: '¿Qué se usa para validar el formato de un correo electrónico?', opciones: ['Expresiones regulares (regex)', 'Operadores matemáticos', 'Variables constantes', 'Bucles for'], correcta: 0, objetivo: 'o2', bien: '¡Correcto! Una expresión regular describe la forma que debe tener el texto.' },
        { pregunta: 'Si una contraseña debe tener mínimo 8 caracteres, ¿qué condición usarías?', opciones: ['clave.length == 8', 'clave.length >= 8', 'clave.length <= 8', 'clave.length > 8'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! Mínimo 8 incluye el 8: mayor o igual.' },
        { pregunta: '¿Cómo se detiene el envío de un formulario si la validación falla?', opciones: ['event.stop()', 'event.preventDefault()', 'event.cancel()', 'event.block()'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! preventDefault evita la acción normal del navegador, que es enviar.' },
        { pregunta: '¿Cuál es una buena práctica al validar formularios?', opciones: ['Mostrar mensajes claros de error al usuario', 'Ocultar todos los errores', 'Validar solo en el servidor', 'Permitir cualquier dato'], correcta: 0, objetivo: 'o3', bien: '¡Correcto! Un mensaje claro dice qué falló y cómo arreglarlo.' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.fromTo($$('.portada-demo p', slide), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .4, delay: 1.2 }))
        },
        acciones: Object.assign({}, P.acciones, { 'm3-prueba': () => datosPrueba() }),
        alClic: b => {
            if (P.alClic(b)) return;
            if (b.dataset.tipoInput) elegirTipo(b);
        },
        alIniciar: () => {
            P.iniciar();
            pintarTipo(); prepararHtml(); prepararJs(); prepararMomentos();
            $$('[data-atributo]').forEach(x => x.addEventListener('change', atributo));
            $('[data-form-m2]').addEventListener('submit', inscribir);
            $('[data-form-m3]').addEventListener('submit', pagar);
            P.completarCodigo('m2', {
                respuestas: [ ['>='], ['14'], ['value']],
                pista: 'Pista: 14 también vale, así que es «mayor o igual»; la opción elegida está en value.',
                listo: '¡Reglas correctas! Ahora llena el formulario e inscribe a alguien.',
                alAcertar: () => habilitar($('[data-form-m2]'))
            });
            P.completarCodigo('m3', {
                respuestas: [ ['16'], ['!==', '!='], ['length']],
                pista: 'Pista: la tarjeta tiene 16 dígitos, la fecha debe ser distinta de vacío y length mide el texto.',
                listo: '¡Reglas correctas! Pulsa «Datos de prueba» y haz el pago.',
                alAcertar: () => habilitar($('[data-form-m3]'))
            });
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Tus formularios ya tienen un buen guardián.' } }
    });
})();
