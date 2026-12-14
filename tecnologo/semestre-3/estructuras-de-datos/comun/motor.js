/* =========================================================
   Motor común de los OVAs en diapositivas (todas las familias)

   Se encarga de lo que es igual en todos los OVAs:
   - Diapositivas con Reveal.js en escritorio y tableta; página con
     scroll en celular (menos de 700 px), con la clase .modo-movil.
   - Barra de navegación por secciones ([data-ir]).
   - Animación de entrada de cada diapositiva (.entra y data-anim).
   - Gamificación: XP, descubrimientos, misiones e insignias, guardados
     en el navegador (localStorage).
   - El cuestionario de la evaluación (una pregunta a la vez), con
     preguntas de opción múltiple o de completar.
   - Las misiones por casos, declaradas solo con HTML (ver resolverCaso).
   - Respeta prefers-reduced-motion: sin movimiento, todo termina de
     inmediato.

   Requiere, antes de este archivo: reveal.js, gsap y comun/iconos.js.

   Uso (en el ova.js de cada OVA):

     const ova = OVA.crear({
         clave: 'ova-simple-present-v1',   // única por OVA: guarda el progreso
         xpMax: 140,
         descubrimientos: ['tercera', 'oraciones']
     });
     const { $, $$, I, descubrir, completarMision, retro, registrar } = ova;
     ... código propio del OVA ...
     ova.arrancar({
         animaciones: { portada: slide => { ... } },     // por data-anim
         acciones: { m1: boton => { ... } },            // por data-accion
         alClic: boton => { ... },                      // otros botones
         alIniciar: () => { ... },                      // pintar lo inicial
         alEntrar: slide => { ... },                    // antes de animar cada lámina
         alVisible: (slide, visible) => { ... },        // celular: entra o sale de pantalla
         reveal: { ... },                               // opciones extra de Reveal
         alReveal: Reveal => { ... },                   // eventos extra de Reveal
         quiz: { preguntas: [...], mensajes: { alto, medio, bajo } }
     });

   Eventos que emite en document (para registro.js y para módulos aparte):
     ova:diapositiva  { slide }                     al mostrarse una lámina
     ova:descubrimiento { id }
     ova:mision       { id, xp }
     ova:respuesta    { indice, correcta, objetivo } en la evaluación
     ova:evaluacion   { aciertos, total, porcentaje } al terminarla
   Y escucha:
     ova:descubrir    { id, origen }                para módulos aparte
   ========================================================= */
(() => {
    'use strict';

    const MOVIMIENTO = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // En celular no hay diapositivas: el OVA es una página con scroll.
    const MOVIL = window.matchMedia('(max-width: 699px)').matches;

    const $ = (sel, raiz = document) => raiz.querySelector(sel);
    const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
    /** Ícono Lucide como SVG (para HTML generado por código). */
    const I = (nombre, clase = '') => (window.icono ? window.icono(nombre, clase) : '');
    const tiene = (obj, k) => !!obj && Object.prototype.hasOwnProperty.call(obj, k);
    const avisar = (nombre, detail) => document.dispatchEvent(new CustomEvent(nombre, { detail }));
    const mezclar = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(p => p[1]);
    const normalizar = s => String(s).trim().toLowerCase().replace(/[’`´]/g, "'").replace(/\s+/g, ' ');

    function crear(cfg) {
        const opc = Object.assign({
            clave: 'ova',
            xpMax: 100,
            descubrimientos: [],          // los que cuentan para la insignia de explorador
            xpDescubrimiento: 10,
            insigniaExplorador: 'explorador',
            textoInsignia: '¡Insignia!',
            iconoDescubrimientos: null,   // p. ej. 'search' para mostrarlo en el chip
            colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac'],
            umbralMovil: 0.25
        }, cfg);

        if (!MOVIMIENTO) gsap.globalTimeline.timeScale(1000);

        /* ---------- Estado guardado en el navegador ---------- */
        const nuevoEstado = () => ({ xp: 0, misiones: {}, descubrimientos: {}, insignias: {} });
        const estado = (() => {
            try { return Object.assign(nuevoEstado(), JSON.parse(localStorage.getItem(opc.clave)) || {}); }
            catch { return nuevoEstado(); }
        })();
        const guardar = () => { try { localStorage.setItem(opc.clave, JSON.stringify(estado)); } catch { /* sin almacenamiento */ } };
        const total = opc.descubrimientos.length;
        const cuantosDescubrimientos = () => opc.descubrimientos.filter(d => tiene(estado.descubrimientos, d)).length;

        function refrescarProgreso() {
            $$('[data-xp]').forEach(e => { e.textContent = estado.xp; });
            $$('[data-xp-barra]').forEach(e => { e.style.width = Math.min(100, estado.xp / opc.xpMax * 100) + '%'; });
            const n = cuantosDescubrimientos();
            const chip = (opc.iconoDescubrimientos ? I(opc.iconoDescubrimientos) + ' ' : '') + `Descubrimientos ${n}/${total}`;
            $$('[data-desc-cuenta]').forEach(e => { e.innerHTML = chip; });
            $$('[data-desc-numero]').forEach(e => { e.textContent = n; });
            $$('[data-insignia]').forEach(e => e.classList.toggle('ganada', !!estado.insignias[e.dataset.insignia]));
            $$('[data-mision-estado]').forEach(e => {
                const id = e.dataset.misionEstado;
                e.classList.toggle('hecha', id === 'desc' ? n === total : !!estado.misiones[id]);
            });
        }

        /** Texto que sube desde un elemento (+10 XP, ¡Insignia!) con chispas de colores. */
        function celebrar(origen, texto) {
            const r = (origen && origen.getBoundingClientRect) ? origen.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
            const x = r.left + r.width / 2, y = r.top;
            const f = document.createElement('div');
            f.className = 'flotante'; f.textContent = texto;
            f.style.left = x + 'px'; f.style.top = y + 'px';
            document.body.appendChild(f);
            gsap.fromTo(f, { xPercent: -50, y: 0, opacity: 0, scale: .6 },
                { y: -70, opacity: 1, scale: 1, duration: .5, ease: 'back.out(2)', onComplete: () => gsap.to(f, { opacity: 0, y: -110, duration: .6, delay: .5, onComplete: () => f.remove() }) });
            if (!MOVIMIENTO) return;
            for (let k = 0; k < 18; k++) {
                const c = document.createElement('div');
                c.className = 'chispa'; c.style.background = opc.colores[k % opc.colores.length];
                c.style.left = x + 'px'; c.style.top = y + 'px';
                document.body.appendChild(c);
                const ang = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 90;
                gsap.to(c, { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist - 30, rotation: Math.random() * 360, opacity: 0, duration: .9 + Math.random() * .4, ease: 'power2.out', onComplete: () => c.remove() });
            }
        }

        function sumarXP(n, origen) { estado.xp += n; guardar(); refrescarProgreso(); celebrar(origen, `+${n} XP`); }
        function ganarInsignia(id, origen) {
            if (estado.insignias[id]) return;
            estado.insignias[id] = true; guardar(); refrescarProgreso();
            setTimeout(() => celebrar(origen, opc.textoInsignia), 700);
        }
        /** Marca un descubrimiento. Si no está en la lista, se guarda pero no da XP. */
        function descubrir(id, origen) {
            if (tiene(estado.descubrimientos, id)) return;
            estado.descubrimientos[id] = true;
            if (!opc.descubrimientos.includes(id)) { guardar(); return; }
            sumarXP(opc.xpDescubrimiento, origen);
            avisar('ova:descubrimiento', { id });
            if (cuantosDescubrimientos() === total) ganarInsignia(opc.insigniaExplorador, origen);
        }
        document.addEventListener('ova:descubrir', e => descubrir(e.detail.id, e.detail.origen));
        /** Completa una misión una sola vez. Devuelve false si ya estaba hecha. */
        function completarMision(id, insignia, xp, origen) {
            if (estado.misiones[id]) return false;
            estado.misiones[id] = true; guardar();
            sumarXP(xp, origen); if (insignia) ganarInsignia(insignia, origen);
            avisar('ova:mision', { id, xp });
            return true;
        }
        /** Muestra la retroalimentación de una misión en su [data-retro="id"]. */
        function retro(id, ok, html) {
            const r = $(`[data-retro="${id}"]`); if (!r) return;
            r.className = 'retro ' + (ok ? 'ok' : 'mal'); r.innerHTML = html;
            gsap.from(r, { y: 10, opacity: 0, duration: .35 });
        }

        /* ---------- Misión por casos (sin código propio) ----------
           <div class="casos" data-mision-casos="m2" data-puntos="30" data-insignia="detective"
                data-fin="¡Resolviste los cuatro casos!">
             <div class="m3-caso" data-correcta="b"><p>Situación…</p>
               <div><button type="button" data-opcion="a">…</button><button type="button" data-opcion="b">…</button></div>
             </div> …
           </div>
           <p class="retro" data-retro="m2" aria-live="polite"></p>
           Solo se activa si el contenedor trae data-puntos (los pilotos antiguos usan su propio código). */
        function resolverCaso(boton, grupo) {
            const c = boton.closest('.m3-caso'), id = grupo.dataset.misionCasos;
            if (!c || c.classList.contains('resuelto')) return;
            $$('button', c).forEach(b => b.classList.remove('mal'));
            if (boton.dataset.opcion === c.dataset.correcta) {
                boton.classList.add('ok'); c.classList.add('resuelto');
                gsap.fromTo(c, { scale: 1.04 }, { scale: 1, duration: .4 });
            } else {
                boton.classList.add('mal');
                gsap.fromTo(c, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            }
            const total = $$('.m3-caso', grupo).length, resueltos = $$('.m3-caso.resuelto', grupo).length;
            if (resueltos === total) {
                const nueva = completarMision(id, grupo.dataset.insignia, +grupo.dataset.puntos || 0, boton);
                retro(id, true, nueva ? (grupo.dataset.fin || '¡Misión completada!') : '¡Correcto! Ya habías completado esta misión.');
            } else retro(id, boton.classList.contains('ok'), `${resueltos} de ${total} casos resueltos.`);
        }

        /* ---------- Animaciones de la diapositiva visible ---------- */
        let activas = [];
        const registrar = tl => { if (tl) activas.push(tl); return tl; };
        const detenerActivas = () => { activas.forEach(t => t.kill()); activas = []; };

        /* ---------- Navegación ---------- */
        const SECCIONES = $$('.reveal .slides > section');
        function irA(h) {
            if (MOVIL) SECCIONES[h].scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'start' });
            else Reveal.slide(h, 0);
        }
        function marcarNav(h) { $$('.barra-nav button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.ir === h))); }

        /* ---------- Evaluación ---------- */
        const quiz = { def: null, preguntas: [], k: 0, aciertos: 0, resultados: [], puntos: null, tarjeta: null };
        const MENSAJES = { alto: '¡Excelente! Dominas el tema.', medio: 'Vas bien: repasa las preguntas en las que fallaste.', bajo: 'Repasa el contenido y vuelve a intentarlo.' };
        const quizPuntos = () => {
            quiz.puntos.innerHTML = quiz.preguntas.map((_, n) => `<span class="${quiz.resultados[n] !== undefined ? (quiz.resultados[n] ? 'ok' : 'mal') : (n === quiz.k ? 'actual' : '')}"></span>`).join('');
        };
        function quizIniciar() {
            if (!quiz.tarjeta) return;
            quiz.k = 0; quiz.aciertos = 0; quiz.resultados = [];
            // Las opciones se mezclan por pregunta si la evaluación lo pide
            quiz.preguntas = quiz.def.preguntas.map(q => {
                if (!q.opciones) return q;
                const ops = q.opciones.map((t, i) => ({ t, ok: i === q.correcta }));
                return Object.assign({}, q, { ops: quiz.def.mezclarOpciones ? mezclar(ops) : ops });
            });
            quizMostrar();
        }
        function quizMostrar() {
            quizPuntos();
            if (quiz.k >= quiz.preguntas.length) return quizFinal();
            const q = quiz.preguntas[quiz.k];
            quiz.tarjeta.innerHTML = '';
            const h = document.createElement('h3');
            const pie = document.createElement('div'); pie.className = 'fila-centro';
            pie.innerHTML = '<p class="retro" data-quiz-retro aria-live="polite"></p>';
            if (q.respuesta !== undefined) {
                // Completar: la pregunta trae ___ donde va la respuesta
                h.innerHTML = `${quiz.k + 1}. Completa: <span class="quiz-frase">${q.pregunta.replace('___', '<input type="text" class="quiz-hueco" data-quiz-hueco aria-label="Palabra que falta" autocomplete="off">')}</span>`;
                const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Comprobar';
                quiz.tarjeta.append(h, pie); pie.prepend(b);
                const inp = $('[data-quiz-hueco]', quiz.tarjeta);
                const aceptadas = [].concat(q.respuesta).map(normalizar);
                b.addEventListener('click', () => quizResponder(aceptadas.includes(normalizar(inp.value)), b));
                inp.addEventListener('keydown', e => { if (e.key === 'Enter') b.click(); });
            } else {
                h.textContent = `${quiz.k + 1}. ${q.pregunta}`;
                const ops = document.createElement('div'); ops.className = 'quiz-opciones';
                q.ops.forEach((o, n) => {
                    const b = document.createElement('button'); b.type = 'button'; b.className = 'quiz-opcion';
                    b.textContent = `${String.fromCharCode(65 + n)}. ${o.t}`; b.dataset.correcta = String(o.ok);
                    b.addEventListener('click', () => quizResponder(o.ok, b));
                    ops.appendChild(b);
                });
                quiz.tarjeta.append(h, ops, pie);
            }
            gsap.fromTo(quiz.tarjeta, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: .45, ease: 'power2.out' });
        }
        function quizResponder(ok, boton) {
            const q = quiz.preguntas[quiz.k];
            let correcta;
            if (q.respuesta !== undefined) {
                const inp = $('[data-quiz-hueco]', quiz.tarjeta);
                inp.disabled = true; inp.classList.add(ok ? 'ok' : 'mal'); boton.remove();
                correcta = [].concat(q.respuesta)[0];
            } else {
                const ops = $$('.quiz-opcion', quiz.tarjeta);
                ops.forEach(b => { b.disabled = true; if (b.dataset.correcta === 'true') b.classList.add('ok'); });
                correcta = 'la ' + String.fromCharCode(65 + q.ops.findIndex(o => o.ok));
                if (!ok) { boton.classList.add('mal'); gsap.fromTo(boton, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }); }
                else gsap.fromTo(boton, { scale: 1.04 }, { scale: 1, duration: .4 });
            }
            quiz.resultados[quiz.k] = ok; if (ok) quiz.aciertos++;
            avisar('ova:respuesta', { indice: quiz.k, correcta: ok, objetivo: q.objetivo || null });
            const r = $('[data-quiz-retro]', quiz.tarjeta);
            r.className = 'retro ' + (ok ? 'ok' : 'mal');
            r.textContent = ok ? (q.bien || '¡Correcto!') : `${q.mal ? q.mal + ' ' : ''}La respuesta correcta es ${correcta}.`;
            const sig = document.createElement('button'); sig.type = 'button'; sig.className = 'btn';
            sig.textContent = quiz.k === quiz.preguntas.length - 1 ? 'Ver resultado' : 'Siguiente →';
            sig.addEventListener('click', () => { quiz.k++; quizMostrar(); });
            r.parentElement.appendChild(sig); sig.focus();
            quizPuntos();
        }
        function quizFinal() {
            const n = quiz.preguntas.length, pct = Math.round(quiz.aciertos / n * 100);
            const estrellas = pct >= 80 ? 3 : pct >= 60 ? 2 : pct > 0 ? 1 : 0;
            const m = Object.assign({}, MENSAJES, quiz.def.mensajes);
            quiz.tarjeta.innerHTML = `<div class="quiz-final">
                <div class="estrellas" aria-label="${estrellas} de 3 estrellas">${[0, 1, 2].map(i => I('star', i < estrellas ? 'llena' : 'apagada')).join('')}</div>
                <h3>Obtuviste ${quiz.aciertos} de ${n} (${pct}%)</h3>
                <p>${pct >= 80 ? m.alto : pct >= 60 ? m.medio : m.bajo}</p>
                <button type="button" class="btn" data-quiz-otra>${I('rotate-ccw')} Intentar de nuevo</button></div>`;
            $('[data-quiz-otra]', quiz.tarjeta).addEventListener('click', quizIniciar);
            gsap.from($$('.quiz-final > *', quiz.tarjeta), { y: 30, opacity: 0, duration: .5, stagger: .12, ease: 'back.out(1.6)' });
            if (pct >= 60) celebrar($('.estrellas', quiz.tarjeta), `${pct}%`);
            avisar('ova:evaluacion', { aciertos: quiz.aciertos, total: n, porcentaje: pct });
        }

        /* ---------- Arranque ---------- */
        function arrancar(def = {}) {
            const ANIM = def.animaciones || {};
            const animar = slide => { const fn = tiene(ANIM, slide.dataset.anim) ? ANIM[slide.dataset.anim] : null; if (fn) fn(slide); };

            function alEntrar(slide) {
                detenerActivas();
                // Primero el OVA limpia lo suyo (pausar, reiniciar botones…), después se anima
                if (def.alEntrar) def.alEntrar(slide);
                const entra = $$('.entra', slide);
                // fromTo (y no from): si la animación anterior se cortó a medias, igual termina visible.
                if (entra.length) registrar(gsap.fromTo(entra, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .08, ease: 'power2.out', clearProps: 'transform,opacity' }));
                animar(slide);
                avisar('ova:diapositiva', { slide });
            }

            document.addEventListener('click', e => {
                const b = e.target.closest('button'); if (!b) return;
                if (b.dataset.ir !== undefined) return irA(+b.dataset.ir);
                if (b.dataset.accion && def.acciones && tiene(def.acciones, b.dataset.accion)) return def.acciones[b.dataset.accion](b, e);
                const grupo = b.dataset.opcion !== undefined && b.closest('[data-mision-casos][data-puntos]');
                if (grupo) return resolverCaso(b, grupo);
                if (def.alClic) def.alClic(b, e);
            });

            if (def.quiz) {
                quiz.def = def.quiz;
                quiz.puntos = $('[data-quiz-puntos]'); quiz.tarjeta = $('[data-quiz-tarjeta]');
            }
            const comun = () => { refrescarProgreso(); quizIniciar(); if (def.alIniciar) def.alIniciar(); };

            if (MOVIL) {
                document.body.classList.add('modo-movil');
                // Sin fragmentos: todo el contenido visible desde el principio
                $$('.fragment').forEach(f => f.classList.add('visible'));
                comun(); marcarNav(0);
                // Cada lámina se anima la primera vez que entra en pantalla
                const vista = new WeakSet();
                const laminas = $$('.reveal .slides section').filter(s => !s.querySelector(':scope > section'));
                const io = new IntersectionObserver(entradas => entradas.forEach(e => {
                    const s = e.target;
                    if (def.alVisible) def.alVisible(s, e.isIntersecting);
                    if (!e.isIntersecting) return;
                    marcarNav(SECCIONES.indexOf(s.closest('.slides > section')));
                    if (!vista.has(s)) { vista.add(s); animar(s); }
                    avisar('ova:diapositiva', { slide: s });
                }), { threshold: opc.umbralMovil });
                laminas.forEach(s => io.observe(s));
            } else {
                Reveal.initialize(Object.assign({
                    embedded: true, hash: true, width: 1280, height: 720, margin: 0.04, center: false,
                    controls: true, controlsTutorial: true, progress: true,
                    transition: MOVIMIENTO ? 'slide' : 'none', backgroundTransition: MOVIMIENTO ? 'fade' : 'none',
                    scrollActivationWidth: 700
                }, def.reveal)).then(() => {
                    comun();
                    marcarNav(Reveal.getIndices().h);
                    alEntrar(Reveal.getCurrentSlide());
                });
                Reveal.on('slidechanged', e => { marcarNav(e.indexh); alEntrar(e.currentSlide); });
                if (def.alReveal) def.alReveal(Reveal);
            }
        }

        return {
            MOVIMIENTO, MOVIL, $, $$, I, mezclar, normalizar,
            estado, guardar, refrescarProgreso, celebrar, sumarXP, ganarInsignia, descubrir, completarMision, retro,
            registrar, detenerActivas, irA, arrancar
        };
    }

    window.OVA = { crear };
})();
