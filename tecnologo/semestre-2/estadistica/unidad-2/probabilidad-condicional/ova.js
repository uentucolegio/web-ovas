/* =========================================================
   OVA Probabilidad condicional e independencia · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-probabilidad-condicional-v1',
        xpMax: 200,   // misiones 30 + 30 + 30 + 40 y siete descubrimientos de 10
        descubrimientos: ['laplace', 'condicion', 'contingencia', 'independencia', 'multiplicacion', 'servidores', 'aplicaciones'],
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { $, $$, descubrir, completarMision, retro, estado, mezclar } = ova;
    const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');
    const NS = 'http://www.w3.org/2000/svg';

    /* ---------- Comprobación breve ----------
       Al terminar de explorar una lámina aparece una pregunta en su [data-comprueba];
       el descubrimiento se gana al responderla bien. La primera opción es la correcta. */
    const PREGUNTAS = {
        laplace: { pregunta: 'Con un dado, ¿cuál es P(sale menos de 3)?', opciones: ['2/6 ≈ 0,33', '3/6 = 0,5', '1/6 ≈ 0,17'], bien: 'Las caras favorables son 1 y 2: dos de seis.', mal: 'Menos de 3 no incluye el 3. Marca las caras y cuéntalas.' },
        condicion: { pregunta: 'Se tira el dado y te dicen que salió más de 3. ¿Cuál es P(sale 6)?', opciones: ['1/3', '1/6', '1/2'], bien: 'El espacio se redujo a {4, 5, 6} y solo una cara sirve.', mal: 'Escribe primero qué caras son mayores que 3: ese es el nuevo espacio.' },
        independencia: { pregunta: 'P(compra) = 0,10 y P(compra | vio el anuncio) = 0,10. ¿Cómo son los eventos?', opciones: ['Independientes', 'Dependientes', 'Excluyentes'], bien: 'Ver el anuncio no cambió la probabilidad de comprar.', mal: 'Compara las dos probabilidades: ¿cambió algo al saber que vio el anuncio?' },
        multiplicacion: { pregunta: 'Sin reemplazo, ¿cuál es P(las dos son azules)?', opciones: ['2/5 · 1/4 = 10 %', '2/5 · 2/5 = 16 %', '2/5 + 1/4 = 65 %'], bien: 'Al sacar una azul queda 1 azul entre 4 bolas.', mal: 'Las dos deben ocurrir, así que se multiplica, y la primera bola no vuelve a la bolsa.' },
        aplicaciones: { pregunta: 'De los 120 correos spam, 80 contienen «gratis». ¿Cuál es P(«gratis» | spam)?', opciones: ['80/120 ≈ 67 %', '80/100 = 80 %', '80/500 = 16 %'], bien: 'La condición es «spam», así que se divide entre los 120. No es lo mismo que P(spam | «gratis»).', mal: 'Se divide entre el total de la condición, lo que va después de la barra.' }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), q = PREGUNTAS[id];
        if (estado.descubrimientos[id] || caja.children.length) return;
        const opciones = mezclar(q.opciones.map((texto, i) => ({ texto, ok: i === 0 })));
        caja.innerHTML = `<div class="m3-caso"><p><b>Comprueba:</b> ${q.pregunta}</p><div>${opciones.map(op => `<button type="button" data-responde="${op.ok ? 'si' : 'no'}">${op.texto}</button>`).join('')}</div><p class="retro"></p></div>`;
        gsap.fromTo(caja, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35, clearProps: 'transform,opacity' });
    }
    function responder(b) {
        const caja = b.closest('[data-comprueba]'), id = caja.dataset.comprueba, q = PREGUNTAS[id], r = $('.retro', caja), ok = b.dataset.responde === 'si';
        if ($('.resuelto', caja)) return;
        $$('button', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.textContent = ok ? `¡Correcto! ${q.bien}` : `Todavía no. ${q.mal} Inténtalo otra vez.`;
        if (ok) { $('.m3-caso', caja).classList.add('resuelto'); descubrir(id, b); }
    }

    /* ---------- Ayudas comunes de los OVAs de Estadística ---------- */
    function ver(b) {
        const g = b.closest('[data-explora]'); if (!g) return false;
        $$('[data-ver]', g).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $$('[data-ficha]', g).forEach(f => { f.hidden = f.dataset.ficha !== b.dataset.ver; });
        const f = $(`[data-ficha="${b.dataset.ver}"]`, g);
        if (f) gsap.fromTo(f, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35 });
        b.classList.add('visto');
        if ($$('[data-ver]', g).every(x => x.classList.contains('visto'))) preguntar(g.dataset.explora);
        return true;
    }
    const leerNumero = s => { const t = String(s).trim().replace('%', '').replace(',', '.'); return t === '' || isNaN(+t) ? null : +t; };
    function comprobarRetos(b) {
        const g = $('[data-mision-retos]', b.closest('section')), id = g.dataset.misionRetos;
        const campos = $$('input[data-respuesta]', g);
        let bien = 0, pista = '';
        campos.forEach(inp => {
            const v = leerNumero(inp.value), ok = v !== null && Math.abs(v - +inp.dataset.respuesta) <= +(inp.dataset.tol || 0.01);
            inp.classList.toggle('ok', ok); inp.classList.toggle('mal', !ok);
            if (ok) bien++; else if (!pista) pista = inp.dataset.pista || '';
        });
        if (bien === campos.length) {
            const nueva = completarMision(id, g.dataset.insignia, +g.dataset.puntos, b);
            retro(id, true, nueva ? g.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
        } else retro(id, false, `${bien} de ${campos.length} correctas.${pista ? ' Pista: ' + pista : ''}`);
    }
    function svgEl(tag, attrs, texto) {
        const e = document.createElementNS(NS, tag);
        Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
        if (texto !== undefined) e.textContent = texto;
        return e;
    }
    const celda = k => $(`[data-c="${k}"]`);

    /* ---------- Laplace ---------- */
    const valoresVistos = new Set();
    function marcarCara(b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
        const k = $$('[data-laplace] button[aria-pressed="true"]').length, p = k / 6;
        $('[data-laplace-formula]').textContent = `P(A) = ${k}/6 = ${k % 6 === 0 ? k / 6 : (k === 3 ? '0,5' : '≈ ' + fmt(p))}`;
        gsap.to('[data-marcador]', { attr: { cx: 40 + p * 520 }, duration: .5, ease: 'back.out(1.4)' });
        $('[data-laplace-texto]').textContent = k === 0 ? 'Ninguna cara: evento imposible.' : k === 6 ? 'Todas las caras: evento seguro.' : k === 3 ? 'Tres de seis: tan probable como improbable.' : k < 3 ? 'Poco probable: menos de la mitad.' : 'Más probable que improbable.';
        valoresVistos.add(k);
        if (valoresVistos.size >= 4) preguntar('laplace');
    }

    /* ---------- Saber algo cambia todo ---------- */
    let condicionada = false;
    function condicionar(b) {
        condicionada = !condicionada;
        $$('[data-dado-condicion] span').forEach((s, i) => s.classList.toggle('tachada', condicionada && (i + 1) % 2 === 1));
        $('[data-condicion-formula]').textContent = condicionada ? 'P(sale 2 | salió par) = 1/3 ≈ 0,33' : 'P(sale 2) = 1/6 ≈ 0,17';
        $('[data-condicion-boton]').textContent = condicionada ? 'Olvidar la información' : 'Sabemos que salió par';
        if (condicionada) {
            $('[data-condicion-texto]').innerHTML = 'El espacio se redujo a {2, 4, 6}. La información <b>duplicó</b> la probabilidad: de 1/6 a 1/3.';
            preguntar('condicion');
        }
    }

    /* ---------- Tabla de contingencia ---------- */
    function pintarTabla(e) {
        const fa = +$('[data-fallos-a]').value, fi = +$('[data-fallos-i]').value, ft = fa + fi;
        celda('sa').textContent = fa; celda('si').textContent = fi;
        celda('fa').textContent = fa; celda('na').textContent = 120 - fa;
        celda('fi').textContent = fi; celda('ni').textContent = 80 - fi;
        celda('ft').textContent = ft; celda('nt').textContent = 200 - ft;
        const pa = fa / 120, pi = fi / 80;
        celda('pf').textContent = `${ft}/200 = ${fmt(ft / 200)}`;
        celda('pa').textContent = `${fa}/120 = ${fmt(pa)}`;
        celda('pi').textContent = `${fi}/80 = ${fmt(pi)}`;
        const indep = Math.abs(pa - pi) < 0.005;
        celda('veredicto').textContent = indep ? '¡Independientes! P(falló | Android) = P(falló): el celular no influye.' : 'Dependientes: el celular sí influye.';
        celda('veredicto').classList.toggle('tiza-verde', indep);
        if (e && indep) descubrir('contingencia', e.target);
    }

    /* ---------- Regla de la multiplicación ---------- */
    const BOLSA = {
        sin: { p: ['3/5', '2/5', '2/4', '2/4', '3/4', '1/4'], r: ['6/20', '6/20', '6/20', '2/20'], texto: 'Sin devolver, la segunda extracción depende de la primera: P(ambas rojas) = 3/5 · 2/4 = 6/20 = 30 %. Las cuatro ramas suman 20/20 = 1.' },
        con: { p: ['3/5', '2/5', '3/5', '2/5', '3/5', '2/5'], r: ['9/25', '6/25', '6/25', '4/25'], texto: 'Devolviendo la bola, las extracciones son independientes: P(ambas rojas) = 3/5 · 3/5 = 9/25 = 36 %. Las cuatro ramas suman 25/25 = 1.' }
    };
    const modosBolsa = new Set();
    function dibujarBolsa(modo) {
        const s = $('[data-svg-bolsa]'), m = BOLSA[modo]; s.innerHTML = '';
        s.append(svgEl('text', { x: 14, y: 157, class: 't-amarilla' }, 'Bolsa'));
        const n1 = [[210, 80, 'R'], [210, 220, 'A']], n2 = [[380, 40, 'R'], [380, 120, 'A'], [380, 180, 'R'], [380, 260, 'A']];
        n1.forEach(([x, y, l], i) => {
            s.append(svgEl('line', { x1: 80, y1: 150, x2: x - 8, y2: y, class: 'linea' }));
            s.append(svgEl('text', { x: 125, y: (150 + y) / 2 + (i ? 22 : -8), class: 't-chica' }, m.p[i]));
            s.append(svgEl('text', { x, y: y + 8, class: l === 'R' ? 't-rosa' : 't-celeste' }, l));
        });
        n2.forEach(([x, y, l], j) => {
            const [px, py] = n1[j < 2 ? 0 : 1];
            s.append(svgEl('line', { x1: px + 22, y1: py, x2: x - 8, y2: y, class: 'linea' }));
            s.append(svgEl('text', { x: (px + x) / 2 + 4, y: (py + y) / 2 + (j % 2 ? 20 : -6), class: 't-chica' }, m.p[j + 2]));
            s.append(svgEl('text', { x, y: y + 8, class: l === 'R' ? 't-rosa' : 't-celeste' }, l));
            s.append(svgEl('text', { x: 420, y: y + 8, class: j === 0 ? 't-amarilla' : '' }, `${n1[j < 2 ? 0 : 1][2]}${l}: ${m.r[j]}`));
        });
        gsap.from(s.children, { opacity: 0, duration: .4, stagger: .02 });
        $('[data-bolsa-texto]').textContent = m.texto;
    }
    function cambiarBolsa(b) {
        $$('[data-bolsa]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        dibujarBolsa(b.dataset.bolsa); modosBolsa.add(b.dataset.bolsa);
        if (modosBolsa.size === 2) preguntar('multiplicacion');
    }

    /* ---------- Dos servidores ---------- */
    function pintarServidores() {
        const a = +$('[data-p-a]').value, b = +$('[data-p-b]').value;
        celda('oa').textContent = fmt(a); celda('ob').textContent = fmt(b);
        celda('pab').textContent = `P(ambos) = ${fmt(a)} × ${fmt(b)} = ${fmt(a * b, 3)} = ${fmt(a * b * 100, 1)} %`;
    }
    function simular(btn) {
        const a = +$('[data-p-a]').value, b = +$('[data-p-b]').value, r = $('[data-rejilla]');
        let ambos = 0; r.innerHTML = '';
        for (let i = 0; i < 100; i++) {
            const fa = Math.random() < a, fb = Math.random() < b, s = document.createElement('span');
            if (fa && fb) { s.className = 'ambos'; ambos++; } else if (fa || fb) s.className = 'uno';
            r.append(s);
        }
        gsap.from(r.children, { scale: 0, duration: .25, stagger: .006 });
        $('[data-simulacion]').textContent = `La página se cayó ${ambos} de 100 días; la regla predice ${fmt(a * b * 100, 1)}. Con más días, la frecuencia se acerca a la probabilidad.`;
        descubrir('servidores', btn);
    }

    /* =====================================================
       EVALUACIÓN: las diez preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Según la regla de Laplace, la probabilidad de un evento A se calcula como:', opciones: ['Casos favorables entre casos posibles', 'Casos posibles entre casos favorables', 'La suma de todos los resultados', 'El complemento del espacio muestral'], correcta: 0, bien: 'Correcto: P(A) = favorables ÷ posibles.', mal: 'El resultado debe quedar entre 0 y 1.', objetivo: 'o1' },
        { pregunta: 'Si P(A) = 0, esto significa que el evento A es:', opciones: ['Imposible', 'Seguro', 'Muy probable', 'Independiente'], correcta: 0, bien: 'Sí: 0 es el extremo de lo imposible.', mal: 'Recuerda la escala: 0 imposible, 1 seguro.', objetivo: 'o1' },
        { pregunta: 'La fórmula de la probabilidad condicional P(A|B) es:', opciones: ['P(A ∩ B) / P(B)', 'P(A) · P(B)', 'P(A) + P(B)', 'P(A ∩ B) / P(A)'], correcta: 0, bien: 'Correcto: de los casos de B, ¿qué fracción también es A?', mal: 'Se divide entre la probabilidad de la condición, B.', objetivo: 'o2' },
        { pregunta: 'En la tabla de fallos de una app, P(falló) = 0,20 pero P(falló | Android) = 0,25. Los eventos «usar Android» y «la app falla» son:', opciones: ['Dependientes', 'Independientes', 'Mutuamente excluyentes', 'Iguales'], correcta: 0, bien: 'Sí: saber que es Android cambia la probabilidad.', mal: 'Compara 0,25 con 0,20: ¿son iguales?', objetivo: 'o3' },
        { pregunta: 'Dos eventos A y B son independientes cuando se cumple que:', opciones: ['P(A|B) = P(A)', 'P(A ∩ B) = 0', 'P(A) = P(B)', 'P(A|B) = 1'], correcta: 0, bien: 'Correcto: saber B no cambia nada sobre A.', mal: 'P(A ∩ B) = 0 describe eventos excluyentes, que es otra cosa.', objetivo: 'o3' },
        { pregunta: 'Al lanzar una moneda dos veces, el resultado del primer lanzamiento y el del segundo son eventos:', opciones: ['Independientes', 'Dependientes', 'Mutuamente excluyentes', 'Imposibles'], correcta: 0, bien: 'Sí: la moneda no tiene memoria.', mal: '¿El primer lanzamiento cambia la moneda?', objetivo: 'o3' },
        { pregunta: 'Si A y B son independientes, la regla de la multiplicación establece que:', opciones: ['P(A ∩ B) = P(A) · P(B)', 'P(A ∩ B) = P(A) + P(B)', 'P(A ∩ B) = P(A) − P(B)', 'P(A ∩ B) = P(A|B)'], correcta: 0, bien: 'Correcto. La regla general P(A) · P(B|A) vale siempre; con independencia, P(B|A) = P(B).', mal: 'Parte de la regla general, P(A) · P(B|A): con independencia, P(B|A) = P(B).', objetivo: 'o4' },
        { pregunta: 'Al sacar dos cartas de una baraja sin devolver la primera, la probabilidad de la segunda depende de la primera. Esto es un ejemplo de eventos:', opciones: ['Dependientes', 'Independientes', 'Mutuamente excluyentes', 'Con la misma probabilidad siempre'], correcta: 0, bien: 'Sí: la baraja cambió.', mal: 'Recuerda la bolsa: sin reemplazo, 2/4 en vez de 3/5.', objetivo: 'o3' },
        { pregunta: 'Un sistema tiene dos servidores independientes que fallan con probabilidad 0,1 cada uno. La probabilidad de que fallen los dos a la vez es:', opciones: ['0,01', '0,2', '0,1', '1,0'], correcta: 0, bien: 'Correcto: 0,1 × 0,1 = 0,01.', mal: 'Para «los dos a la vez» se multiplica, no se suma.', objetivo: 'o4' },
        { pregunta: 'Un filtro de spam que calcula P(spam | contiene ciertas palabras) está aplicando:', opciones: ['Probabilidad condicional', 'Solo la regla de Laplace', 'La regla de la multiplicación para eventos independientes', 'El complemento de un evento'], correcta: 0, bien: 'Sí: la barra «|» significa «dado que».', mal: 'Fíjate en la barra vertical de la expresión.', objetivo: 'o5' }
    ];

    function alClic(b) {
        if (b.dataset.responde) return responder(b);
        if (b.dataset.cara) return marcarCara(b);
        if (b.dataset.bolsa) return cambiarBolsa(b);
        if (b.dataset.ver) ver(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.fromTo($$('.pizarra', slide), { rotation: -3, opacity: 0, scale: .9 }, { rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: { condicion: condicionar, simular, comprobar: comprobarRetos },
        alClic,
        alIniciar: () => {
            pintarTabla(); dibujarBolsa('sin'); modosBolsa.add('sin'); pintarServidores();
            $('[data-fallos-a]').addEventListener('input', pintarTabla);
            $('[data-fallos-i]').addEventListener('input', pintarTabla);
            $('[data-p-a]').addEventListener('input', pintarServidores);
            $('[data-p-b]').addEventListener('input', pintarServidores);
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes cuándo la información cambia las probabilidades.' }
        }
    });
})();
