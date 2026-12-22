/* =========================================================
   OVA Bucles iterativos · Familia Laboratorio de código
   Basado en piloto/bucles-iterativos. Reveal.js + GSAP + comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    gsap.registerPlugin(MotionPathPlugin);

    /* =====================================================
       MOTOR COMÚN (comun/motor.js): progreso, XP, insignias,
       navegación, modo celular y evaluación
       ===================================================== */
    const ova = OVA.crear({
        clave: 'ova-bucles-iterativos-v1',
        xpMax: 160,
        // 'formas' es solo de visita: se guarda pero no cuenta; cuentan los 6 interactivos.
        // La escena 3D (escalera-3d.js) descubre 'escalera' con el evento ova:descubrir.
        descubrimientos: ['para', 'escalera', 'mientras', 'repetir', 'comparar', 'arbol'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac'],
        umbralMovil: 0.4
    });
    const { MOVIMIENTO, MOVIL, $, $$, I, descubrir, completarMision, retro, registrar, detenerActivas } = ova;

    /* =====================================================
       ANIMACIONES POR DIAPOSITIVA
       ===================================================== */
    function animPortada(slide) {
        const ruta = $('#anillo', slide), bola = $('.anillo-bola', slide), numero = $('[data-portada-i]', slide);
        let i = 1; numero.textContent = i;
        registrar(gsap.to(bola, {
            motionPath: { path: ruta, align: ruta, alignOrigin: [0.5, 0.5] },
            duration: 2.4, ease: 'none', repeat: -1,
            onRepeat: () => { i = i >= 9 ? 1 : i + 1; numero.textContent = i; gsap.fromTo(numero, { opacity: .15 }, { opacity: 1, duration: .45, ease: 'power2.out' }); }
        }));
        registrar(gsap.fromTo($('.portada-bucle', slide), { scale: .7, rotation: -40, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 1, ease: 'back.out(1.6)' }));
    }

    function animUsos(slide) {
        registrar(gsap.fromTo($$('.uso', slide), { scale: .5, opacity: 0, y: 40 }, { scale: 1, opacity: 1, y: 0, duration: .6, stagger: .15, ease: 'back.out(1.8)', delay: .2, clearProps: 'transform,opacity' }));
    }

    function animFormas(slide) {
        // Reinicio visual
        $$('.caja, .rombo', slide).forEach(c => c.classList.remove('on'));
        $$('.vaso', slide).forEach(v => v.classList.remove('lleno'));
        const txt = $('[data-iter-txt]', slide); txt.textContent = 'Persona 0 de 5';
        const tl = registrar(gsap.timeline({ delay: .4 }));

        // Secuencial: la ficha baja por el costado, de caja en caja, una sola vez
        const fs = $('[data-ficha="sec"]', slide);
        gsap.set(fs, { attr: { cy: 24 } });
        [24, 84, 144].forEach((cy, k) => {
            tl.to(fs, { attr: { cy }, duration: k ? .6 : .01, ease: 'power2.inOut' }, k ? '>' : 0)
              .add(() => $(`[data-sec="${k}"]`, slide).classList.add('on'));
        });

        // Condicional: de la pregunta, por la flecha, hasta el camino "Sí" (sin tapar el texto)
        const fc = $('[data-ficha="cond"]', slide);
        gsap.set(fc, { attr: { cx: 30, cy: 44 } }); // vértice izquierdo del rombo: no tapa la pregunta
        tl.add(() => $('[data-cond="rombo"]', slide).classList.add('on'), 0)
          .to(fc, { attr: { cx: 14 }, duration: .6, ease: 'power1.inOut' }, .5)
          .to(fc, { attr: { cy: 118 }, duration: .6, ease: 'power1.inOut' })
          .add(() => $('[data-cond="si"]', slide).classList.add('on'));

        // Iterativa: cinco vueltas, un vaso por vuelta
        const fi = $('[data-ficha="iter"]', slide), ruta = $('#ruta-iter', slide), vasos = $$('.vaso', slide);
        vasos.forEach((v, k) => {
            tl.to(fi, { motionPath: { path: ruta, align: ruta, alignOrigin: [0.5, 0.5] }, duration: .9, ease: 'none' }, k ? '>' : 0)
              .add(() => {
                  v.classList.add('lleno');
                  txt.textContent = `Persona ${k + 1} de 5`;
                  gsap.fromTo(v, { scaleY: .2, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .35, ease: 'back.out(2)' });
              });
        });
        tl.add(() => descubrir('formas'));
    }

    function animAnatomia(slide) {
        $$('[data-parte]', slide).forEach(p => p.classList.remove('on'));
    }

    const ANIMACIONES = { portada: animPortada, usos: animUsos, 'tres-formas': animFormas, anatomia: animAnatomia };

    /* =====================================================
       VISUALIZADOR PASO A PASO (traza de ejecución)
       ===================================================== */
    const PROGRAMAS = {
        'para-tabla5': {
            lineas: [
                '<span class="kw">Para</span> i ← 1 <span class="kw">Hasta</span> 10 <span class="kw">Con Paso</span> 1 <span class="kw">Hacer</span>',
                '    <span class="kw">Escribir</span> <span class="str">"5 x "</span>, i, <span class="str">" = "</span>, 5 * i',
                '<span class="kw">FinPara</span>'
            ],
            condicion: i => `¿${i} ≤ 10?`,
            pasos() {
                const p = [];
                for (let i = 1; ; i++) {
                    const ok = i <= 10;
                    p.push({ linea: 0, vars: { i }, cond: ok, nota: i === 1 ? 'i empieza en 1. ¿1 ≤ 10? Sí: entra al ciclo.' : (ok ? `El actualizador suma 1: i = ${i}. ¿${i} ≤ 10? Sí.` : 'i = 11. ¿11 ≤ 10? No: el ciclo termina.') });
                    if (!ok) break;
                    p.push({ linea: 1, vars: { i }, salida: `5 x ${i} = ${5 * i}`, vuelta: i, nota: `Vuelta ${i}: escribe 5 x ${i} = ${5 * i}.` });
                }
                p.push({ linea: 2, vars: { i: 11 }, fin: true, nota: 'Fin: el ciclo dio exactamente 10 vueltas, como indicaba «Hasta 10».' });
                return p;
            }
        },
        'mientras-1a5': {
            lineas: [
                '<span class="kw">Inicio</span>',
                'i ← 1',
                '<span class="kw">Mientras</span> i &lt;= 5 <span class="kw">Hacer</span>',
                '    <span class="kw">Escribir</span> <span class="str">"Número: "</span>, i',
                '    i ← i + 1',
                '<span class="kw">FinMientras</span>',
                '<span class="kw">Fin</span>'
            ],
            condicion: i => `¿${i} ≤ 5?`,
            pasos() {
                const p = [{ linea: 0, nodo: 'inicio', vars: {}, nota: 'Comienza el algoritmo.' }, { linea: 1, nodo: 'asig', vars: { i: 1 }, nota: 'i toma el valor 1.' }];
                let i = 1;
                for (;;) {
                    const ok = i <= 5;
                    p.push({ linea: 2, nodo: 'cond', vars: { i }, cond: ok, nota: ok ? `¿${i} ≤ 5? Sí: entra al bloque.` : `¿${i} ≤ 5? No: sale del ciclo.` });
                    if (!ok) break;
                    p.push({ linea: 3, nodo: 'cuerpo', vars: { i }, salida: `Número: ${i}`, vuelta: i, nota: `Escribe «Número: ${i}».` });
                    i++;
                    p.push({ linea: 4, nodo: 'incr', vars: { i }, nota: `i aumenta a ${i} y vuelve a la condición.` });
                }
                p.push({ linea: 6, nodo: 'fin', vars: { i }, fin: true, nota: 'Fin: con i = 6 la condición fue falsa.' });
                return p;
            }
        }
    };

    class Traza {
        constructor(raiz) {
            this.raiz = raiz;
            this.prog = PROGRAMAS[raiz.dataset.programa];
            this.flujo = raiz.closest('section').querySelector('[data-flujo]');
            this.codigo = $('[data-codigo]', raiz);
            this.codigo.innerHTML = this.prog.lineas.map((l, n) => `<span class="linea" data-n="${n}">${l}</span>`).join('');
            this.temporizador = null;
            $$('[data-traza]', raiz).forEach(b => b.addEventListener('click', () => this[b.dataset.traza]()));
            this.reiniciar();
        }
        reiniciar() {
            this.pausar();
            this.pasos = this.prog.pasos(); this.k = 0;
            $$('.linea', this.codigo).forEach(l => l.classList.remove('activa'));
            $('[data-var="i"]', this.raiz).textContent = '—';
            const c = $('[data-cond]', this.raiz); c.className = ''; c.textContent = this.prog.condicion('i');
            const v = $('[data-vuelta]', this.raiz); if (v) v.textContent = '0';
            $('[data-consola]', this.raiz).innerHTML = '';
            $('[data-nota]', this.raiz).innerHTML = 'Pulsa <b>Paso</b> para ejecutar una instrucción o <b>Reproducir</b> para verlo completo.';
            if (this.flujo) { $$('.nodo', this.flujo).forEach(n => n.classList.remove('on', 'si', 'no')); this.moverFicha('inicio', true); }
            $('[data-traza="paso"]', this.raiz).disabled = false;
        }
        paso() {
            if (this.k >= this.pasos.length) return;
            const s = this.pasos[this.k++];
            $$('.linea', this.codigo).forEach(l => l.classList.toggle('activa', +l.dataset.n === s.linea));
            const linea = $(`.linea[data-n="${s.linea}"]`, this.codigo);
            gsap.fromTo(linea, { x: -6 }, { x: 0, duration: .3, ease: 'power2.out' });
            if (s.vars.i !== undefined) {
                const vi = $('[data-var="i"]', this.raiz);
                if (vi.textContent !== String(s.vars.i)) { vi.textContent = s.vars.i; gsap.fromTo(vi, { scale: 1.8, color: '#f59e0b' }, { scale: 1, color: '#166534', duration: .5, ease: 'back.out(3)' }); }
            }
            const c = $('[data-cond]', this.raiz);
            if (s.cond !== undefined) { c.textContent = `${this.prog.condicion(s.vars.i)} ${s.cond ? '✔' : '✘'}`; c.className = s.cond ? 'si' : 'no'; gsap.fromTo(c, { scale: 1.25 }, { scale: 1, duration: .4 }); }
            if (s.vuelta) { const v = $('[data-vuelta]', this.raiz); if (v) v.textContent = s.vuelta; }
            if (s.salida) {
                const consola = $('[data-consola]', this.raiz);
                const d = document.createElement('div'); d.textContent = '> ' + s.salida; consola.appendChild(d);
                consola.scrollTop = consola.scrollHeight;
                gsap.from(d, { x: 30, opacity: 0, duration: .35, ease: 'power2.out' });
            }
            $('[data-nota]', this.raiz).textContent = s.nota;
            if (this.flujo && s.nodo) this.marcarNodo(s);
            if (s.fin) {
                this.pausar();
                $('[data-traza="paso"]', this.raiz).disabled = true;
                descubrir(this.raiz.dataset.descubrimiento, $('[data-nota]', this.raiz));
            }
        }
        reproducir() {
            if (this.temporizador) { this.pausar(); return; }
            if (this.k >= this.pasos.length) this.reiniciar();
            $('[data-traza="reproducir"]', this.raiz).innerHTML = `${I('pause')} Pausar`;
            this.paso();
            this.temporizador = setInterval(() => this.paso(), MOVIMIENTO ? 750 : 400);
        }
        pausar() {
            clearInterval(this.temporizador); this.temporizador = null;
            const b = $('[data-traza="reproducir"]', this.raiz); if (b) b.innerHTML = `${I('play')} Reproducir`;
        }
        moverFicha(nodo, inmediato) {
            const n = $(`[data-nodo="${nodo}"]`, this.flujo), f = $('[data-ficha="flujo"]', this.flujo);
            if (!n) return;
            const b = n.getBBox();
            // Al costado izquierdo del nodo, para no tapar su texto
            const destino = { cx: b.x - 12, cy: b.y + b.height / 2 };
            if (inmediato) gsap.set(f, { attr: destino }); else gsap.to(f, { attr: destino, duration: .45, ease: 'power2.inOut' });
        }
        marcarNodo(s) {
            $$('.nodo', this.flujo).forEach(n => n.classList.remove('on', 'si', 'no'));
            const n = $(`[data-nodo="${s.nodo}"]`, this.flujo);
            n.classList.add(s.cond === undefined ? 'on' : (s.cond ? 'si' : 'no'));
            this.moverFicha(s.nodo);
        }
    }
    const trazas = $$('.traza').map(t => new Traza(t));

    /* ---------- Resaltar las partes del ciclo Para con los fragmentos ---------- */
    function resaltarParte(frag, encender) {
        const parte = frag.dataset.resalta; if (!parte) return;
        const span = $(`[data-parte="${parte}"]`, frag.closest('section'));
        if (!span) return;
        span.classList.toggle('on', encender);
        if (encender) gsap.fromTo(span, { scale: 1.25 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
    }

    /* =====================================================
       SIMULADOR: REPETIR MIENTRAS QUE
       ===================================================== */
    const rep = {
        entrada: $('[data-rep-entrada]'), consola: $('[data-rep-consola]'), vueltas: $('[data-rep-vueltas]'), n: 0, listo: false,
        nodo(id, clase) { const e = $(`[data-rnodo="${id}"]`); e.classList.add(clase); setTimeout(() => e.classList.remove(clase), 1100); },
        linea(t) { const d = document.createElement('div'); d.textContent = t; this.consola.appendChild(d); this.consola.scrollTop = this.consola.scrollHeight; gsap.from(d, { x: 30, opacity: 0, duration: .35 }); },
        enviar(boton) {
            if (this.listo) return;
            const v = this.entrada.value.trim();
            if (v === '') { this.entrada.focus(); this.entrada.classList.add('mal'); return; }
            const numero = Number(v);
            this.n++; this.vueltas.textContent = this.n;
            gsap.fromTo(this.vueltas, { scale: 1.8 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
            this.linea(`> Ingrese un número mayor que cero: ${numero}`);
            this.nodo('leer', 'on');
            setTimeout(() => {
                if (numero > 0) {
                    this.nodo('cond', 'si'); this.nodo('valido', 'si');
                    this.linea(`> Número válido ingresado: ${numero}`);
                    this.entrada.classList.remove('mal'); this.entrada.classList.add('ok');
                    this.listo = true;
                    descubrir('repetir', boton);
                } else {
                    this.nodo('cond', 'no'); this.nodo('vuelta', 'on');
                    this.entrada.classList.add('mal');
                    this.linea(`  (¿${numero} > 0? No → el ciclo se repite)`);
                    this.entrada.select();
                }
            }, MOVIMIENTO ? 500 : 0);
        },
        reiniciar() { this.n = 0; this.listo = false; this.vueltas.textContent = '0'; this.consola.innerHTML = ''; this.entrada.value = ''; this.entrada.classList.remove('ok', 'mal'); }
    };
    rep.entrada.addEventListener('keydown', e => { if (e.key === 'Enter') rep.enviar(e.target); });

    /* =====================================================
       COMPARATIVA: MIENTRAS vs REPETIR
       ===================================================== */
    function comparar(boton) {
        const m = $('[data-carril="mientras"]'), r = $('[data-carril="repetir"]');
        $$('.carril-pasos span').forEach(s => s.className = '');
        $$('[data-ejec]').forEach(e => { e.textContent = '…'; });
        const concl = $('[data-comparar-conclusion]'); concl.hidden = true;
        boton.disabled = true;
        const p = (c, paso) => $(`[data-paso="${paso}"]`, c);
        const tl = registrar(gsap.timeline());
        tl.add(() => p(m, 'cond').classList.add('no'))
          .from(p(m, 'cond'), { scale: 1.3, duration: .4 }, '<')
          .add(() => p(m, 'cuerpo').classList.add('salta'), '+=.3')
          .add(() => { $('[data-ejec]', m).textContent = '0'; }, '+=.2')
          .add(() => p(r, 'cuerpo').classList.add('si'), '+=.4')
          .from(p(r, 'cuerpo'), { scale: 1.3, duration: .4 }, '<')
          .add(() => p(r, 'cond').classList.add('si'), '+=.4')
          .from(p(r, 'cond'), { scale: 1.3, duration: .4 }, '<')
          .add(() => { $('[data-ejec]', r).textContent = '1'; }, '+=.2')
          .add(() => { concl.hidden = false; gsap.from(concl, { y: 20, opacity: 0, duration: .5 }); }, '+=.3');
        // Se cuenta con un temporizador: así no depende de que la animación termine
        setTimeout(() => { concl.hidden = false; $('[data-ejec]', m).textContent = '0'; $('[data-ejec]', r).textContent = '1'; boton.disabled = false; descubrir('comparar', boton); }, MOVIMIENTO ? Math.ceil(tl.duration() * 1000) + 100 : 0);
    }

    /* =====================================================
       ÁRBOL DE DECISIÓN
       ===================================================== */
    const RESULTADOS = {
        para: `${I('hash')} Usa el ciclo <b>Para</b>: el número de repeticiones se conoce de antemano.`,
        mientras: `${I('repeat')} Usa el ciclo <b>Mientras</b>: depende de una condición y puede que no se ejecute nunca.`,
        repetir: `${I('repeat-1')} Usa <b>Repetir Mientras Que</b>: garantiza al menos una ejecución antes de validar.`
    };
    function arbol(boton) {
        const op = boton.dataset.arbol;
        const paso2 = $('[data-arbol-paso="2"]'), res = $('[data-arbol-resultado]'), otra = $('[data-arbol="reiniciar"]');
        if (op === 'reiniciar') { paso2.hidden = true; res.hidden = true; otra.hidden = true; return; }
        if (op === '2') { paso2.hidden = false; gsap.from(paso2, { x: -40, opacity: 0, duration: .45, ease: 'power2.out' }); return; }
        res.innerHTML = RESULTADOS[op]; res.hidden = false; otra.hidden = false;
        gsap.from(res, { scale: .8, opacity: 0, duration: .5, ease: 'back.out(2)' });
        comprobar('arbol');
    }

    /* =====================================================
       COMPROBACIÓN BREVE: después de explorar una lámina aparece una pregunta
       en ella. El descubrimiento se gana al responder bien, no por tocar.
       COMPROBAR[id] = [{ p, ops: [[texto, pista]…], bien }]; la opción sin pista es la correcta.
       ===================================================== */
    const COMPROBAR = {
        arbol: [
            { p: 'La cooperativa suma los kilos de ñame que entregan 30 productores de Cereté. ¿Qué ciclo usa?', ops: [['Para'], ['Mientras', 'Primera pregunta del árbol: ¿sabes de antemano cuántos productores son?'], ['Repetir', 'Primera pregunta del árbol: ¿sabes de antemano cuántos productores son?']], bien: 'Son 30 productores: conoces el número de vueltas.' },
            { p: 'Sacar baldes de agua de un tanque mientras quede agua; puede estar vacío desde el principio.', ops: [['Para', '¿Sabes cuántos baldes van a salir?'], ['Mientras'], ['Repetir', 'Repetir sacaría un balde antes de mirar si queda agua.']], bien: 'La condición se revisa antes: si el tanque está vacío, no hay ninguna vuelta.' },
            { p: 'Pedir la clave del cajero y volver a pedirla hasta que sea correcta.', ops: [['Para', '¿Sabes cuántos intentos hará la persona?'], ['Mientras', 'La clave hay que pedirla al menos una vez antes de revisarla.'], ['Repetir']], bien: 'Primero se pide la clave y después se revisa: al menos una vuelta.' }
        ]
    };
    function comprobar(id) {
        const caja = $(`[data-comprueba="${id}"]`), lista = COMPROBAR[id];
        if (!caja || !caja.hidden) return;
        const mostrar = (k, enfocar) => {
            const q = lista[k];
            let resuelta = false;
            caja.innerHTML = `<p><b>${I('circle-help')} Comprueba${lista.length > 1 ? ` (${k + 1} de ${lista.length})` : ''}:</b> ${q.p}</p><div class="comprueba-ops"></div><p class="comprueba-r"></p>`;
            const ops = $('.comprueba-ops', caja), r = $('.comprueba-r', caja);
            q.ops.forEach(([texto, pista]) => {
                const b = document.createElement('button');
                b.type = 'button'; b.className = 'btn btn-suave'; b.innerHTML = texto;
                b.addEventListener('click', () => {
                    if (resuelta) return;
                    $$('.btn', ops).forEach(x => x.classList.remove('mal'));
                    resuelta = !pista;
                    b.classList.add(pista ? 'mal' : 'ok');
                    r.className = 'comprueba-r ' + (pista ? 'mal' : 'ok');
                    r.innerHTML = pista ? `${I('lightbulb')} ${pista} Intenta otra vez.` : `${I('circle-check')} ${q.bien}`;
                    if (pista) return;
                    if (k === lista.length - 1) { descubrir(id, b); return; }
                    const sig = document.createElement('button');
                    sig.type = 'button'; sig.className = 'btn'; sig.textContent = 'Siguiente →';
                    sig.addEventListener('click', () => mostrar(k + 1, true));
                    ops.appendChild(sig);
                });
                ops.appendChild(b);
            });
            if (enfocar) $('.btn', ops).focus();
        };
        caja.hidden = false;
        mostrar(0, false);
        gsap.fromTo(caja, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .4, clearProps: 'transform,opacity' });
    }

    /* =====================================================
       MISIONES
       ===================================================== */
    const norm = s => s.replace(/\s+/g, '').replace(/×/g, '*').toLowerCase();

    function mision1(boton) {
        const esperado = { ini: v => norm(v) === '1', fin: v => norm(v) === '10', paso: v => norm(v) === '1', expr: v => ['7*i', 'i*7'].includes(norm(v)) };
        let bien = 0;
        $$('[data-m1]').forEach(inp => { const ok = esperado[inp.dataset.m1](inp.value); inp.classList.toggle('ok', ok); inp.classList.toggle('mal', !ok); if (ok) bien++; else gsap.fromTo(inp, { x: -6 }, { x: 0, duration: .4, ease: 'elastic.out(1, .3)' }); });
        if (bien === 4) {
            const nueva = completarMision('m1', 'contador', 30, boton);
            retro('m1', true, nueva ? '¡Perfecto! El ciclo va de 1 a 10 con paso 1 y escribe 7 * i.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m1', false, `Tienes ${bien} de 4. Pista: la tabla va del 1 al 10 y en cada vuelta se escribe 7 multiplicado por i.`);
    }

    function mision2(boton) {
        const resp = [5, 5, 3]; let bien = 0;
        // Mientras no acierta ve una pista; la explicación con la respuesta sale al acertar
        const pistas = [
            'Pista: escribe los valores que toma i: empieza en 2 y sube de 2 en 2 sin pasar de 10. Luego cuéntalos.',
            'Pista: escribe el valor de x antes de cada vuelta y detente cuando ya no cumpla x &lt;= 20.',
            'Pista: escribe el valor de n después de cada vuelta y mira cuándo se cumple n &gt;= 3.'
        ];
        $$('[data-m2]').forEach(inp => {
            const k = +inp.dataset.m2, ok = inp.value !== '' && Number(inp.value) === resp[k];
            inp.classList.toggle('ok', ok); inp.classList.toggle('mal', !ok); if (ok) bien++;
            const ex = $(`[data-explica="${k}"]`); ex.dataset.completa = ex.dataset.completa || ex.innerHTML;
            if (inp.value !== '') { ex.innerHTML = ok ? ex.dataset.completa : pistas[k]; ex.hidden = false; }
        });
        if (bien === 3) {
            const nueva = completarMision('m2', 'detective', 30, boton);
            retro('m2', true, nueva ? '¡Excelente rastreo de vueltas!' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m2', false, `Tienes ${bien} de 3. Sigue la pista de cada caso y vuelve a intentarlo.`);
    }

    function mision3(boton) {
        const caso = boton.closest('.m3-caso');
        if (caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(b => b.classList.remove('mal'));
        if (boton.dataset.m3 === caso.dataset.correcta) {
            boton.classList.add('ok'); caso.classList.add('resuelto');
            gsap.fromTo(caso, { scale: 1.04 }, { scale: 1, duration: .4 });
        } else {
            boton.classList.add('mal');
            gsap.fromTo(caso, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        }
        const resueltos = $$('.m3-caso.resuelto').length;
        if (resueltos === 4) {
            const nueva = completarMision('m3', 'arquitecto', 40, boton);
            retro('m3', true, nueva ? '¡Elegiste bien los cuatro ciclos!' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m3', boton.classList.contains('ok'), `${resueltos} de 4 situaciones resueltas.`);
    }

    /* =====================================================
       EVALUACIÓN (cuestionario del OVA original, una pregunta a la vez)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'En programación, una iteración se utiliza principalmente para:', opciones: ['Garantizar que una instrucción se ejecute solo una vez', 'Repetir un conjunto de instrucciones hasta cumplir una condición', 'Declarar variables dentro de un bloque de código', 'Establecer una relación entre dos valores lógicos'], correcta: 1, bien: 'Correcto: iterar es repetir de forma controlada hasta cumplir una condición.', mal: 'Recuerda el ejemplo del jugo para cinco personas: ¿qué pasaba con el proceso?', objetivo: 'o1' },
        { pregunta: 'Analiza: Para i = 1 Hasta 5 Con Paso 1 Hacer: resultado = 3 * i; Escribir i, resultado. ¿Cuántas veces se ejecutará el ciclo y cuál será la última línea mostrada?', opciones: ['4 veces: 3 x 4 = 12', '5 veces: 3 x 5 = 15', '6 veces: 3 x 6 = 18', '3 veces: 3 x 3 = 9'], correcta: 1, bien: 'Exacto: i toma los valores 1 a 5, y en la última vuelta 3 * 5 = 15.', mal: 'Cuenta los valores que toma i desde 1 hasta 5.', objetivo: 'o3' },
        { pregunta: '¿Qué ocurrirá con un ciclo Mientras x <= 4 Hacer que escribe x y luego hace x = x + 1, iniciando en x = 1?', opciones: ['Imprimirá los números del 1 al 3', 'Imprimirá los números del 1 al 4', 'Se ejecutará infinitamente', 'No imprimirá nada'], correcta: 1, bien: 'Correcto: escribe 1, 2, 3 y 4; con x = 5 la condición es falsa.', mal: 'Sigue el valor de x vuelta a vuelta y revisa la condición antes de cada una.', objetivo: 'o3' },
        { pregunta: '¿Cuál es la característica principal de un ciclo Repetir Mientras Que?', opciones: ['Se ejecuta solo si la condición inicial es verdadera', 'Evalúa la condición antes de ejecutar el bloque', 'Se ejecuta al menos una vez antes de verificar la condición', 'No puede incluir lecturas de datos'], correcta: 2, bien: 'Así es: la condición se revisa al final, por eso hay al menos una vuelta.', mal: 'Recuerda la prueba de fuego con x = 10: ¿cuál de los dos ciclos se ejecutó?', objetivo: 'o3' },
        { pregunta: '¿Cuál de los siguientes ciclos es más adecuado si no se sabe cuántas veces se repetirá la acción, pero debe ejecutarse mientras una condición siga siendo verdadera?', opciones: ['Ciclo Para', 'Ciclo Mientras', 'Secuencia sin ciclo', 'Condicional Si-Entonces'], correcta: 1, bien: 'Correcto: Mientras repite según una condición, sin un número fijo de vueltas.', mal: 'Repasa el árbol de decisión: ¿sabes de antemano cuántas veces se repite?', objetivo: 'o4' },
        { pregunta: '¿Por qué las estructuras iterativas ayudan a automatizar procesos repetitivos?', opciones: ['Porque eliminan la necesidad de usar variables', 'Porque ejecutan las mismas instrucciones muchas veces sin tener que escribirlas una y otra vez', 'Porque hacen que el algoritmo se ejecute una sola vez', 'Porque reemplazan a las estructuras condicionales'], correcta: 1, bien: 'Exacto: un ciclo escribe la instrucción una vez y la repite las veces necesarias, con menos errores.', mal: 'Piensa en la tabla del 5: ¿cuántas veces escribiste la instrucción Escribir?', objetivo: 'o2' },
        { pregunta: 'Una tienda quiere sumar las ventas de los 30 días del mes. ¿Qué ciclo es el más adecuado?', opciones: ['Para, porque se conoce de antemano el número de repeticiones', 'Mientras, porque puede que no se ejecute nunca', 'Repetir Mientras Que, porque valida un dato', 'Ninguno: basta con una estructura secuencial'], correcta: 0, bien: 'Correcto: son exactamente 30 días, así que el ciclo Para es el indicado.', mal: 'Pregúntate primero: ¿sabes cuántas veces se repite?', objetivo: 'o4' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.arbol) return arbol(b);
        if (b.dataset.m3) return mision3(b);
    }

    /* =====================================================
       ARRANQUE
       ===================================================== */
    ova.arrancar({
        animaciones: ANIMACIONES,
        acciones: {
            'repetir-formas': b => { detenerActivas(); animFormas(b.closest('section')); },
            'repetir-enviar': b => rep.enviar(b),
            'repetir-reiniciar': () => rep.reiniciar(),
            comparar,
            m1: mision1,
            m2: mision2
        },
        alClic,
        // Al cambiar de diapositiva se pausan los visualizadores paso a paso
        alEntrar: () => trazas.forEach(t => t.pausar()),
        // En celular no hay fragmentos: las partes del ciclo Para se ven resaltadas
        alIniciar: () => { if (MOVIL) $$('[data-resalta]').forEach(f => resaltarParte(f, true)); },
        reveal: { autoAnimate: MOVIMIENTO, autoAnimateDuration: 0.8 },
        alReveal: Reveal => {
            Reveal.on('fragmentshown', e => resaltarParte(e.fragment, true));
            Reveal.on('fragmenthidden', e => resaltarParte(e.fragment, false));
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Dominas los bucles iterativos!', medio: 'Vas bien: repasa los ciclos en los que fallaste.' }
        }
    });
})();
