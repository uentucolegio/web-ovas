/* =========================================================
   OVA Experimentos aleatorios, eventos y espacio muestral · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-experimentos-aleatorios-v1',
        xpMax: 200,   // misiones 30 + 30 + 30 + 40 y siete descubrimientos de 10
        descubrimientos: ['condiciones', 'moneda', 'espacio', 'arbol', 'dado', 'eventos', 'venn'],
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { $, $$, descubrir, estado, mezclar } = ova;
    const NS = 'http://www.w3.org/2000/svg';

    /* ---------- Comprobación breve ----------
       Al terminar de explorar una lámina aparece una pregunta en su [data-comprueba];
       el descubrimiento se gana al responderla bien. La primera opción es la correcta. */
    const PREGUNTAS = {
        condiciones: { pregunta: '¿Cuál es un experimento aleatorio?', opciones: ['Ver si el próximo mensaje llega con error', 'Convertir 10 km a metros', 'Calcular el 19 % de un precio'], bien: 'Se puede repetir, conoces los resultados posibles y no sabes cuál saldrá.', mal: 'Descarta los que dan siempre el mismo resultado.' },
        espacio: { pregunta: '¿Cuál tiene un espacio muestral infinito?', opciones: ['Contar los intentos hasta conectarse al wifi', 'Elegir una carta de una baraja', 'Ver si un mensaje fue leído'], bien: 'S = {1, 2, 3, …}: la lista no termina.', mal: 'Intenta escribir la lista completa de resultados: ¿en cuál no terminas?' },
        arbol: { pregunta: 'Lanzas una moneda y luego un dado. ¿Cuántos resultados tiene el espacio muestral?', opciones: ['12', '8', '6'], bien: '2 ramas de la moneda, y cada una se abre en 6: 2 × 6 = 12.', mal: 'Dibuja el árbol: 2 ramas y de cada una salen 6.' },
        eventos: { pregunta: 'Con los mismos códigos, ¿qué tipo de evento es «el código es mayor que 300»?', opciones: ['Compuesto', 'Simple', 'Seguro'], bien: 'Es {301, 404, 500}: tiene varios resultados, pero no todo S.', mal: 'Escribe qué códigos de S lo cumplen y cuéntalos.' },
        venn: { pregunta: '¿Qué resultados del dado no están ni en A ni en B?', opciones: ['{1, 3}', '{1, 3, 5}', '{6}'], bien: 'Es lo que queda fuera de A ∪ B = {2, 4, 5, 6}.', mal: 'Colorea A ∪ B y mira qué números quedan fuera.' }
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
    function svgEl(tag, attrs, texto) {
        const e = document.createElementNS(NS, tag);
        Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
        if (texto !== undefined) e.textContent = texto;
        return e;
    }

    /* ---------- Veinte lanzamientos ---------- */
    let caras = 0, sellos = 0;
    function lanzarMoneda(b) {
        if (caras + sellos >= 20) { caras = sellos = 0; $('[data-racha]').textContent = ''; }
        const cara = Math.random() < .5;
        cara ? caras++ : sellos++;
        const m = $('[data-moneda]');
        m.textContent = cara ? 'CARA' : 'SELLO'; m.classList.toggle('sello', !cara);
        gsap.fromTo(m, { rotationY: 0 }, { rotationY: 360, duration: .45 });
        $('[data-racha]').textContent += cara ? 'C' : 'S';
        const n = caras + sellos;
        $('[data-lanzamientos]').textContent = n; $('[data-caras]').textContent = caras; $('[data-sellos]').textContent = sellos;
        if (n === 20) {
            $('[data-moneda-texto]').textContent = `Cara salió ${caras} de 20 veces (${Math.round(caras / 20 * 100)} %). Ningún lanzamiento se pudo predecir, pero el resultado siempre estuvo en S = {cara, sello}. Pulsa otra vez para una serie nueva.`;
            descubrir('moneda', b);
        } else $('[data-moneda-texto]').textContent = `Van ${n}. Ninguno se pudo adivinar.`;
    }

    /* ---------- El árbol de dos monedas ---------- */
    const ARBOL = [
        { texto: 'Primera moneda: dos ramas, C o S.', ramas: [[70, 150, 220, 80, 'C'], [70, 150, 220, 220, 'S']] },
        { texto: 'Segunda moneda: cada rama se abre otra vez en C o S.', ramas: [[240, 80, 380, 45, 'C'], [240, 80, 380, 115, 'S'], [240, 220, 380, 185, 'C'], [240, 220, 380, 255, 'S']] },
        { texto: 'De la raíz a cada hoja: S = {CC, CS, SC, SS}, 4 resultados. Con tres monedas serían 2 × 2 × 2 = 8.', hojas: [[45, 'CC'], [115, 'CS'], [185, 'SC'], [255, 'SS']] }
    ];
    let etapaArbol = 0;
    function dibujarRaiz() {
        const s = $('[data-svg-arbol]'); s.innerHTML = '';
        s.append(svgEl('text', { x: 20, y: 157, class: 't-amarilla' }, 'Inicio'));
    }
    function crecerArbol(b) {
        const s = $('[data-svg-arbol]'), e = ARBOL[etapaArbol]; if (!e) return;
        const nuevos = [];
        (e.ramas || []).forEach(([x1, y1, x2, y2, l]) => {
            nuevos.push(svgEl('line', { x1: x1 + 20, y1, x2: x2 - 6, y2, class: 'linea' }), svgEl('text', { x: x2, y: y2 + 8, class: l === 'C' ? 't-amarilla' : 't-celeste' }, l));
        });
        (e.hojas || []).forEach(([y, t]) => {
            nuevos.push(svgEl('line', { x1: 405, y1: y, x2: 490, y2: y, class: 'linea tenue' }), svgEl('text', { x: 500, y: y + 8, class: 't-verde' }, t));
        });
        nuevos.forEach(n => s.append(n));
        gsap.from(nuevos, { opacity: 0, duration: .5, stagger: .06 });
        $('[data-arbol-texto]').textContent = e.texto;
        etapaArbol++;
        if (etapaArbol === ARBOL.length) {
            b.disabled = true;
            const t = $('[data-tabla-doble]'); t.hidden = false; gsap.from(t, { y: 12, opacity: 0, duration: .4 });
            preguntar('arbol');
        }
    }

    /* ---------- El dado ---------- */
    let tiradas = 0; const vistas = new Set();
    function tirarDado(b) {
        const c = 1 + Math.floor(Math.random() * 6), chips = $$('[data-caras-dado] span');
        tiradas++; vistas.add(c);
        chips.forEach((s, i) => { s.classList.toggle('ahora', i + 1 === c); s.classList.toggle('salio', vistas.has(i + 1)); });
        gsap.fromTo(chips[c - 1], { scale: 1.3 }, { scale: 1, duration: .35 });
        $('[data-tiradas]').textContent = tiradas; $('[data-vistas]').textContent = vistas.size;
        if (vistas.size === 6) {
            $('[data-dado-texto]').textContent = `Necesitaste ${tiradas} tiradas para ver las seis caras. Cada tirada fue impredecible, pero ninguna salió de S.`;
            descubrir('dado', b);
        } else $('[data-dado-texto]').textContent = `Salió ${c}. Faltan ${6 - vistas.size} caras por aparecer.`;
    }

    /* ---------- Operaciones con eventos (Venn) ---------- */
    const A = 'cx="240" cy="165" r="105"', B = 'cx="360" cy="165" r="105"';
    const VENN = {
        union: { zona: `<g class="zona"><circle ${A}/><circle ${B}/></g>`, texto: 'A ∪ B = {2, 4, 5, 6}: ocurre A, ocurre B o ambos. «Sale par o mayor que 4».' },
        inter: { zona: `<circle ${A} class="zona" clip-path="url(#venn-en-b)"/>`, texto: 'A ∩ B = {6}: ocurren los dos a la vez. «Sale par y mayor que 4».' },
        comp: { zona: `<rect x="20" y="20" width="560" height="285" rx="10" class="zona" mask="url(#venn-sin-a)"/>`, texto: 'Aᶜ = {1, 3, 5}: todo lo de S que no está en A. «No sale par».' },
        soloa: { zona: `<circle ${A} class="zona" mask="url(#venn-sin-b)"/>`, texto: 'Solo A = {2, 4}: pares que no son mayores que 4.' }
    };
    const opVistas = new Set();
    function operar(b) {
        $$('[data-venn]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        const op = VENN[b.dataset.venn], g = $('[data-venn-zona]');
        g.innerHTML = op.zona;
        gsap.from(g.children, { opacity: 0, duration: .4 });
        $('[data-venn-texto]').textContent = op.texto;
        opVistas.add(b.dataset.venn);
        if (['union', 'inter', 'comp'].every(o => opVistas.has(o))) preguntar('venn');
    }

    /* =====================================================
       EVALUACIÓN: las diez preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál de las siguientes situaciones es un experimento aleatorio?', opciones: ['Lanzar un dado y observar el número que sale', 'Calcular el área de un cuadrado de 4 cm de lado', 'Sumar 5 + 3 en una calculadora', 'Soltar un objeto y observar que cae'], correcta: 0, bien: 'Correcto: se conocen los resultados posibles, pero no cuál saldrá.', mal: 'Las otras tres dan siempre el mismo resultado: son deterministas.', objetivo: 'o1' },
        { pregunta: 'El espacio muestral de lanzar una moneda es:', opciones: ['S = {cara, sello}', 'S = {1, 2}', 'S = {sí, no, tal vez}', 'S = ∅'], correcta: 0, bien: 'Sí: los dos resultados posibles.', mal: 'S es la lista de todo lo que puede salir.', objetivo: 'o2' },
        { pregunta: 'Al lanzar dos monedas, ¿cuántos resultados tiene el espacio muestral?', opciones: ['4', '2', '3', '8'], correcta: 0, bien: 'Correcto: {CC, CS, SC, SS}.', mal: 'Recorre el árbol: 2 ramas que se abren en 2.', objetivo: 'o2' },
        { pregunta: 'Un evento que contiene un solo resultado del espacio muestral se llama:', opciones: ['Evento simple', 'Evento compuesto', 'Evento seguro', 'Evento imposible'], correcta: 0, bien: 'Sí, como {200} o {3}.', mal: 'Compuesto tiene dos o más; seguro es todo S.', objetivo: 'o3' },
        { pregunta: 'Al tirar un dado, el evento «sale un número menor que 7» es:', opciones: ['Evento seguro', 'Evento simple', 'Evento imposible', 'Evento compuesto pero no seguro'], correcta: 0, bien: 'Correcto: contiene todo S, así que siempre ocurre.', mal: '¿Qué caras del dado son menores que 7?', objetivo: 'o3' },
        { pregunta: 'Si A = {2, 4, 6} y B = {5, 6} al tirar un dado, A ∩ B es:', opciones: ['{6}', '{2, 4, 5, 6}', '{2, 4}', '∅'], correcta: 0, bien: 'Sí: el único elemento que comparten.', mal: '{2, 4, 5, 6} es la unión, no la intersección.', objetivo: 'o4' },
        { pregunta: 'El complemento de un evento A contiene:', opciones: ['Todos los elementos del espacio muestral que no están en A', 'Los mismos elementos que A', 'Solo el primer elemento de A', 'El conjunto vacío'], correcta: 0, bien: 'Correcto: Aᶜ es «todo lo demás».', mal: 'Recuerda Aᶜ = {1, 3, 5} cuando A = {2, 4, 6}.', objetivo: 'o4' },
        { pregunta: 'Dos eventos son mutuamente excluyentes cuando:', opciones: ['Su intersección es el conjunto vacío', 'Su unión es el espacio muestral completo', 'Tienen el mismo número de elementos', 'Uno es obligatoriamente el complemento del otro'], correcta: 0, bien: 'Sí: no pueden ocurrir a la vez.', mal: 'Par y {5} son excluyentes y su unión no es todo S.', objetivo: 'o4' },
        { pregunta: 'En el monitoreo de una API, el espacio muestral de los códigos de respuesta S = {200, 301, 404, 500} es un ejemplo de espacio muestral:', opciones: ['Finito', 'Infinito', 'Vacío', 'Determinista'], correcta: 0, bien: 'Correcto: tiene 4 elementos.', mal: '¿La lista de resultados termina? Si termina, es finito.', objetivo: 'o2' },
        { pregunta: 'En una prueba de software, los eventos «la prueba pasa» y «la prueba falla» son:', opciones: ['Complementarios y mutuamente excluyentes', 'Independientes pero no excluyentes', 'El mismo evento', 'Eventos compuestos'], correcta: 0, bien: 'Exacto: no pueden ocurrir juntos y entre los dos cubren S.', mal: 'Si la prueba pasa, ¿puede fallar a la vez?', objetivo: 'o4' }
    ];

    function alClic(b) {
        if (b.dataset.responde) return responder(b);
        if (b.dataset.venn) return operar(b);
        if (b.dataset.ver) ver(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.fromTo($$('.pizarra', slide), { rotation: -3, opacity: 0, scale: .9 }, { rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: { moneda: lanzarMoneda, arbol: crecerArbol, dado: tirarDado },
        alClic,
        alIniciar: dibujarRaiz,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya hablas el lenguaje de la probabilidad.' }
        }
    });
})();
