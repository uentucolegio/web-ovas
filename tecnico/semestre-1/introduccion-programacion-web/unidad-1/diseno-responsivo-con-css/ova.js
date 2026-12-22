/* =========================================================
   OVA · Diseño responsivo con CSS (familia Laboratorio)
   Lo común (diapositivas, XP, misiones por casos, evaluación) lo hace
   comun/motor.js. Aquí van las piezas de laboratorio y lo propio del OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-diseno-responsivo-con-css-v2',
        xpMax: 160,
        descubrimientos: ['pantallas', 'tecnicas', 'viewport', 'media', 'laura'],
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
        pantallas: { p: 'Las tarjetas de Laura pasaron de dos columnas a una. ¿Por qué?',
            ops: [ ['Cambió el ancho de la pantalla'], ['Se abrió otra página hecha para celular', 'Es el mismo archivo en los tres dispositivos.'], ['Se borró una tarjeta', 'Las dos siguen ahí, una debajo de la otra.']],
            bien: 'Es la misma página: con 768 px o menos se reacomoda sola.' },
        tecnicas: { p: 'Una foto de 900 px se sale por el borde del celular. ¿Qué técnica lo arregla?',
            ops: [ ['Imágenes flexibles'], ['Consultas de medios', 'Aplican reglas según el ancho, pero la foto necesita un límite propio.'], ['Grillas fluidas', 'Reparten las columnas, pero no limitan la foto.']],
            bien: 'Con <code>max-width: 100%</code> la foto nunca es más ancha que su contenedor.' }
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

    /* ---------- Un navegador de cualquier ancho ----------
       El iframe mide de verdad el ancho elegido (así se activan las consultas de medios)
       y se encoge con transform para caber en su caja. */
    const anchos = new Map();
    function ajustar(marco, ancho) {
        if (ancho) anchos.set(marco, ancho); else ancho = anchos.get(marco);
        const caja = marco.parentElement, w = caja.clientWidth, h = caja.clientHeight;
        if (!ancho || !w) return;
        const e = Math.min(1, w / ancho);
        Object.assign(marco.style, {
            width: ancho + 'px', height: Math.round(h / e) + 'px', transform: `scale(${e})`,
            marginLeft: Math.max(0, Math.round((w - ancho * e) / 2)) + 'px'
        });
    }
    const vigia = new ResizeObserver(entradas => entradas.forEach(en => { const m = $('iframe', en.target); if (m) ajustar(m); }));

    /* ---------- La página de Laura ---------- */
    const HTML = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Página Personal</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="encabezado">
    <h1>Hola, soy Laura</h1>
    <p>Desarrolladora web en formación</p>
  </header>
  <main>
    <section class="contenedor">
      <article class="tarjeta">
        <h2>Sobre mí</h2>
        <p>Me apasiona la tecnología, el diseño y la creación de sitios web modernos.</p>
      </article>
      <article class="tarjeta">
        <h2>Contacto</h2>
        <p>Email: <a href="mailto:laura@example.com">laura@example.com</a></p>
      </article>
    </section>
  </main>
</body>
</html>`;
    const CSS = `* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  font-family: Arial, sans-serif;
  background: #f5f7fa;
  color: #333;
  line-height: 1.5;
}
.encabezado {
  background: #4a90e2;
  color: #fff;
  text-align: center;
  padding: 48px 20px;
}
.contenedor {
  max-width: 1100px;
  margin: 24px auto;
  padding: 0 20px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}
.tarjeta {
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0,0,0,.1);
}
@media (max-width: 768px) {
  .encabezado { padding: 32px 16px; }
  .contenedor { grid-template-columns: 1fr; gap: 16px; }
}`;
    const CSS_L = CSS.split('\n');
    const hastaCss = n => CSS_L.slice(0, n).join('\n');
    const CABEZA = '<header class="encabezado"><h1>Hola, soy Laura</h1><p>Desarrolladora web en formación</p></header>';
    const CUERPO = CABEZA + '<main><section class="contenedor"><article class="tarjeta"><h2>Sobre mí</h2><p>Me apasiona la tecnología, el diseño y la creación de sitios web modernos.</p></article><article class="tarjeta"><h2>Contacto</h2><p>Email: <a href="mailto:laura@example.com">laura@example.com</a></p></article></section></main>';
    const DOC = (cuerpo, css = '') => `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><base target="_blank"><style>${css}</style></head><body>${cuerpo}</body></html>`;
    const LAURA = DOC(CUERPO, CSS);

    /* ---------- Una página, muchas pantallas ---------- */
    function pantalla(b) {
        const ancho = Number(b.dataset.pantalla);
        $$('[data-pantalla]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        ajustar($('[data-pantalla-vista]'), ancho);
        $('[data-pantalla-txt]').innerHTML = `${ancho} px · <b>${ancho <= 768 ? '1 columna' : '2 columnas'}</b>`;
        P.ver('pantallas', ancho, 3, b);
    }

    /* ---------- Meta viewport ---------- */
    const NOTAS_VP = {
        sin: 'Sin viewport, el celular dibuja la página como si midiera <b>980 px</b> y la encoge: letra diminuta y dos columnas apretadas.',
        con: 'Con viewport, el celular usa su ancho real (<b>375 px</b>): se activa la consulta de medios, queda una columna y el texto se lee bien.'
    };
    function viewport(b) {
        const k = b.dataset.viewport;
        $$('[data-viewport]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        ajustar($('[data-viewport-vista]'), k === 'sin' ? 980 : 375);
        $('[data-viewport-nota]').innerHTML = NOTAS_VP[k];
        P.ver('viewport', k, 2, b);
    }

    /* ---------- Consultas de medios en acción ---------- */
    function probarMedia(rango) {
        const v = Number(rango.value), una = v <= 768;
        ajustar($('[data-media-vista]'), v);
        $('[data-media-ancho]').textContent = v + ' px';
        $('[data-media-barra]').textContent = `laura/index.html · ${v} px`;
        $('[data-regla="base"]').classList.toggle('activa', !una);
        $('[data-regla="768"]').classList.toggle('activa', una);
        return una ? 'una' : 'dos';
    }

    /* ---------- La página de Laura, paso a paso ---------- */
    const BASE = [0, 1, 2, 3, 5, 6, 7, 8, 25, 26];
    const conLineas = (...rangos) => [...new Set([...BASE, 4, ...rangos.flat()])].sort((a, b) => a - b);
    const de = (a, b) => [...Array(b - a + 1).keys()].map(i => a + i);
    const PASOS = [
        { archivo: 'index.html', hasta: 0, vista: DOC(''), ancho: 1000, nota: '<b>1.</b> En Visual Studio Code, crea la carpeta <code>responsive-ejercicio</code> y dentro dos archivos en la <b>misma carpeta</b>: <code>index.html</code> y <code>styles.css</code>.' },
        { archivo: 'index.html', lineas: BASE, activa: BASE, nota: '<b>2.</b> Escribe la estructura base: <code>&lt;!DOCTYPE html&gt;</code>, el idioma español, la codificación, el título y el enlace a <code>styles.css</code>.' },
        { archivo: 'index.html', lineas: conLineas(), activa: [4], nota: '<b>3.</b> Agrega la <b>meta viewport</b>: le dice al celular que use su ancho real. Sin ella, nada de lo responsivo funciona bien.' },
        { archivo: 'index.html', lineas: conLineas(de(9, 12)), activa: de(9, 12), vista: DOC(CABEZA), nota: '<b>4.</b> El <code>&lt;header class="encabezado"&gt;</code> lleva el título principal y un subtítulo corto.' },
        { archivo: 'index.html', activa: de(13, 24), vista: DOC(CUERPO), nota: '<b>5.</b> En <code>&lt;main&gt;</code>, la <code>&lt;section class="contenedor"&gt;</code> agrupa dos <code>&lt;article class="tarjeta"&gt;</code>. Será la grilla que ajustaremos con CSS. El enlace <code>mailto:</code> abre el correo.' },
        { archivo: 'styles.css', hasta: 7, activa: de(0, 6), vista: DOC(CUERPO, hastaCss(7)), nota: '<b>6.</b> En <code>styles.css</code>, el <b>reset</b> (<code>*</code>) quita márgenes por defecto y <code>body</code> define letra, fondo gris claro y color base.' },
        { archivo: 'styles.css', hasta: 13, activa: de(7, 12), vista: DOC(CUERPO, hastaCss(13)), nota: '<b>7.</b> El encabezado: fondo azul, texto blanco, centrado y con espacio interno amplio.' },
        { archivo: 'styles.css', hasta: 21, activa: de(13, 20), vista: DOC(CUERPO, hastaCss(21)), nota: '<b>8.</b> <code>display: grid</code> convierte el contenedor en una cuadrícula y <code>repeat(2, 1fr)</code> crea <b>dos columnas iguales</b>, que crecen o se encogen con la pantalla.' },
        { archivo: 'styles.css', hasta: 27, activa: de(21, 26), vista: DOC(CUERPO, hastaCss(27)), nota: '<b>9.</b> Las tarjetas: fondo blanco, espacio interno, bordes redondeados y una sombra suave.' },
        { archivo: 'styles.css', activa: de(27, 30), vista: LAURA, nota: '<b>10.</b> La consulta de medios: si la pantalla mide <b>768 px o menos</b>, la grilla pasa a <b>una columna</b> y los espacios se reducen. En el computador aún no cambia nada.' },
        { archivo: 'styles.css', activa: [29], ancho: 375, nota: '<b>11.</b> Ahora mira la página en un celular de 375 px: la consulta de medios se activa y las tarjetas quedan <b>una debajo de la otra</b>. ¡Es responsiva!' }
    ];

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
    // Foto ancha a propósito: sin max-width se sale de la pantalla del celular
    const PLATO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 300"><rect width="900" height="300" fill="#fde68a"/><ellipse cx="450" cy="165" rx="260" ry="90" fill="#fff"/><ellipse cx="450" cy="155" rx="190" ry="58" fill="#f59e0b"/><circle cx="390" cy="150" r="24" fill="#fef3c7"/><circle cx="470" cy="165" r="28" fill="#fef3c7"/><circle cx="535" cy="145" r="20" fill="#16a34a"/></svg>');
    const HTML_M2 = '<h1>Menú del día</h1><img src="' + PLATO + '" width="900" height="300" alt="Plato de mote de queso"><ol><li>Sancocho</li><li>Mote de queso</li><li>Arroz con coco</li><li>Bocachico frito</li><li>Limonada de panela</li></ol>';
    const fondo = doc => {
        const b = getComputedStyle(doc.body).backgroundColor, h = getComputedStyle(doc.documentElement).backgroundColor;
        return P.hsl(b) ? b : h;
    };
    /* Mide la página de la vista previa con otro ancho y la deja como estaba */
    function conAncho(win, ancho, medir) {
        const marco = win.frameElement, antes = marco.style.width;
        marco.style.width = ancho + 'px';
        try { return win.innerWidth ? medir() : null; } finally { marco.style.width = antes; }
    }
    const PROPS = ['display', 'flexDirection', 'textAlign', 'color', 'backgroundColor', 'columnCount', 'fontSize', 'paddingTop', 'paddingLeft', 'marginTop', 'marginBottom', 'marginLeft', 'borderTopWidth', 'borderBottomWidth'];
    const foto = doc => [doc.body, ...doc.querySelectorAll('h1, img, ol, li')].map(el => {
        const s = getComputedStyle(el);
        return PROPS.map(p => s[p]).concat(s.gridTemplateColumns.split(' ').length);
    });
    // Lo fluido (%, vw) casi no varía entre 769 y 767 px; una regla @media sí da un salto
    const salto = (a, b) => {
        const x = parseFloat(a), y = parseFloat(b);
        return /px$/.test(a) && /px$/.test(b) ? Math.abs(x - y) > 1.2 : a !== b;
    };
    const REQ_M2 = {
        foto: (doc, css, win) => conAncho(win, 375, () => {
            const i = doc.querySelector('img'), c = i.getBoundingClientRect();
            return getComputedStyle(i).maxWidth === '100%' && c.width > 40 && c.width <= doc.documentElement.clientWidth && Math.abs(c.width / c.height - 3) < .2;
        }),
        media: (doc, css, win) => {
            const grande = conAncho(win, 769, () => foto(doc)), chico = conAncho(win, 767, () => foto(doc));
            return grande.some((fila, i) => fila.some((v, j) => salto(String(v), String(chico[i][j]))));
        },
        pizarra: doc => { const c = P.hsl(fondo(doc)); return !!c && c.l < .35; },
        crema: doc => lis(doc).every(li => { const c = P.hsl(getComputedStyle(li).color); return !!c && c.l > .75; }),
        margen: doc => lis(doc).every(li => { const s = getComputedStyle(li); return ['marginTop', 'marginBottom', 'marginLeft'].some(k => parseFloat(s[k]) > 0); }),
        borde: doc => lis(doc).every(li => { const s = getComputedStyle(li); return ['Top', 'Right', 'Bottom', 'Left'].some(l => parseFloat(s[`border${l}Width`]) > 0 && s[`border${l}Style`] !== 'none'); })
    };

    /* ---------- Evaluación ---------- */
    const QUIZ = [
        { pregunta: '¿Qué es el diseño responsivo?', opciones: ['Una técnica para que la página se adapte sola al tamaño de cada pantalla', 'Hacer una página distinta para cada dispositivo', 'Mantener la misma apariencia fija en todos los dispositivos', 'Una forma de que la página cargue sin internet'], correcta: 0, objetivo: 'o1', bien: '¡Correcto! Una sola página que se ve bien en computador, tableta y celular.' },
        { pregunta: '¿Qué herramienta de CSS aplica reglas solo cuando la pantalla cumple una condición, como medir 768 px o menos?', opciones: ['Las animaciones CSS', 'Las consultas de medios (@media)', 'El atributo alt', 'La etiqueta title'], correcta: 1, objetivo: 'o1' },
        { pregunta: 'En diseño responsivo, ¿qué tipo de pantalla suele representar el punto de quiebre de 768 px?', opciones: ['Relojes inteligentes', 'Tabletas', 'Televisores', 'Proyectores'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! 320 px suele ser un celular pequeño, 768 px una tableta, 1024 px un portátil y 1200 px un computador de escritorio.' },
        { pregunta: '¿En qué consiste la estrategia mobile first?', opciones: ['Diseñar primero para el celular y luego ampliar para pantallas grandes', 'Hacer solo la versión para celular', 'Diseñar primero para el computador y luego recortar', 'Probar la página solo en un celular'], correcta: 0, objetivo: 'o1' },
        { pregunta: '¿Qué unidades se adaptan mejor al tamaño de la pantalla?', opciones: ['Solo píxeles fijos (px)', '%, fr, rem y vw', 'Centímetros (cm)', 'Puntos de impresión (pt)'], correcta: 1, objetivo: 'o1', bien: '¡Correcto! Son proporcionales: crecen o se encogen con la pantalla o con la letra.' },
        { pregunta: '¿Qué reglas evitan que una imagen se salga de la pantalla del celular o se deforme?', opciones: ['width: 900px; height: 600px', 'max-width: 100%; height: auto', 'position: fixed', 'display: none'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! Nunca es más ancha que su contenedor y conserva su proporción.' },
        { pregunta: 'La tienda de Pedrito carga lento en los celulares. ¿Qué ayuda a que cargue más rápido?', opciones: ['Subir las fotos en la mayor resolución posible', 'Optimizar las imágenes y cargarlas solo cuando se van a ver (lazy loading)', 'Repetir el mismo CSS en cada página', 'Agregar más animaciones'], correcta: 1, objetivo: 'o2', bien: '¡Correcto! Imágenes más livianas y cargadas a tiempo: menos datos y más velocidad.' },
        { pregunta: '¿Cómo pruebas tu página en varios tamaños de pantalla sin tener muchos equipos?', opciones: ['Con el modo responsive de las herramientas de desarrollador (F12)', 'Cambiando el zoom del sistema operativo', 'Imprimiendo la página', 'No se puede probar sin los equipos'], correcta: 0, objetivo: 'o1' },
        { pregunta: 'En tu equipo, una persona ve la página bien en su celular y otra la ve mal en el suyo. ¿Qué conviene hacer?', opciones: ['Que cada uno arregle el CSS a su manera, sin avisar', 'Acordar los puntos de quiebre y probar juntos en varios tamaños antes de entregar', 'Ignorarlo: lo importante es que se vea bien en el computador', 'Hacer una página distinta para cada celular'], correcta: 1, objetivo: 'o3', bien: '¡Correcto! Acuerdos claros y pruebas en equipo evitan sorpresas.' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: P.acciones,
        alClic: b => {
            if (P.alClic(b)) return;
            if (b.dataset.pantalla) pantalla(b);
            else if (b.dataset.viewport) viewport(b);
            else if (b.dataset.anchoM2) {
                $$('[data-ancho-m2]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
                ajustar($('[data-editor="m2"] iframe'), Number(b.dataset.anchoM2));
            }
        },
        alIniciar: () => {
            P.iniciar();
            $$('.marco-ancho').forEach(c => vigia.observe(c));
            const vp = $('[data-pantalla-vista]'), vv = $('[data-viewport-vista]'), vm = $('[data-media-vista]');
            P.mostrar(vp, LAURA); ajustar(vp, 1100);
            P.mostrar(vv, LAURA.replace('<style>', '<style>body{font-size:16px}')); ajustar(vv, 980);
            P.mostrar(vm, LAURA);
            const rango = $('[data-media-rango]');
            probarMedia(rango);
            rango.addEventListener('input', () => P.ver('media', probarMedia(rango), 2, rango));
            const marcoLaura = $('[data-traza="laura"] iframe');
            P.traza('laura', {
                archivos: { 'index.html': { lang: 'html', texto: HTML }, 'styles.css': { lang: 'css', texto: CSS } },
                inicio: 'Pulsa <b>Siguiente paso</b> para construir la página personal de Laura y volverla responsiva.',
                vistaInicial: DOC(''), pasos: PASOS, desc: 'laura',
                alPaso: (k, p) => {
                    const ancho = k < 0 ? 1000 : (PASOS.slice(0, k + 1).reverse().find(x => x.ancho) || {}).ancho || 1000;
                    ajustar(marcoLaura, ancho);
                    $('[data-laura-barra]').textContent = `responsive-ejercicio/index.html · ${ancho} px`;
                }
            });
            P.editor('m1', { armar: html => P.PAGINA(html), requisitos: REQ_M1, xp: 40, insignia: 'm1', fin: '¡Menú listo! Copia el código y guárdalo como <code>menu.html</code>.' });
            P.editor('m2', { armar: css => DOC(HTML_M2, css), requisitos: REQ_M2, xp: 40, insignia: 'm2', fin: '¡Qué menú tan provocativo! Y se adapta a cualquier pantalla. Copia el CSS para entregarlo.' });
            ajustar($('[data-editor="m2"] iframe'), 1000);
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya sabes hacer páginas que se adaptan a cualquier pantalla.' } }
    });
})();
