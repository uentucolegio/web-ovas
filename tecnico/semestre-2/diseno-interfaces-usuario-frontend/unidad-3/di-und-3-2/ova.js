/* =========================================================
   OVA Diseño responsivo
   Familia Laboratorio de código (Diseño de Interfaces, unidad 3).
   Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-di-und-3-2-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 140,                 // 2 misiones (40 + 60) + 4 descubrimientos × 10
        descubrimientos: ['quiebre', 'rangos', 'adaptacion', 'patrones'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, descubrir, registrar } = ova;

    /* =====================================================
       DESCUBRIMIENTOS: al terminar de explorar aparece una pregunta
       breve en la misma lámina; el XP llega al responderla bien.
       La primera opción es la correcta (se mezclan al mostrarlas).
       ===================================================== */
    const COMPRUEBA = {
        quiebre: { p: 'Una tienda se ve bien a 390 px, pero a 700 px los textos se cortan. ¿Cuál fue el error?', ops: [
            ['Se diseñó para un solo celular, no para un rango', 'El diseño debe funcionar también en los anchos intermedios.'],
            ['Se usaron demasiados puntos de quiebre', 'Al contrario: faltó pensar qué pasa entre un ancho y otro.'],
            ['Faltó un panel lateral', 'A 700 px todavía no sobra espacio para un panel. El problema es otro.']] },
        rangos: { p: 'Con los rangos de esta lámina, ¿dónde ubicas los anchos de 600, 800 y 1300 px?', ops: [
            ['600 móvil, 800 tablet, 1300 escritorio', '600 es menor que 768, 800 está entre 768 y 1023, y 1300 pasa de 1024.'],
            ['600 tablet, 800 tablet, 1300 escritorio', 'Revisa el 600: la tablet empieza en 768 px.'],
            ['600 móvil, 800 escritorio, 1300 escritorio', 'Revisa el 800: el escritorio empieza en 1024 px.']] },
        adaptacion: { p: 'Un catálogo tiene cuatro columnas en escritorio. ¿Qué haces en el celular?', ops: [
            ['Apilo los productos en una columna', 'Se leen sin acercar la pantalla y se recorren con el pulgar.'],
            ['Encojo las cuatro columnas hasta que quepan', 'Los textos quedarían ilegibles y los botones, diminutos.'],
            ['Quito productos hasta que quepan', 'El usuario perdería información. Se reorganiza, no se elimina.']] },
        patrones: { p: 'Una app de escritorio tiene ocho secciones y le sobra espacio a los lados. ¿Qué patrón le conviene?', ops: [
            ['Sidebar', 'Muestra todas las secciones siempre, sin clics extra.'],
            ['Menú hamburguesa', 'Escondería las secciones aunque hay espacio para mostrarlas.'],
            ['Bottom Navigation Bar', 'Está pensada para el pulgar y para 3 a 5 íconos, no para ocho secciones.']] }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`);
        if (caja.dataset.lista) return;
        caja.dataset.lista = 'si';
        const ops = ova.mezclar(COMPRUEBA[id].ops.map((o, n) => `<button type="button" class="btn btn-suave" data-resp="${n}">${o[0]}</button>`));
        caja.innerHTML = `<p class="comprueba-p">${COMPRUEBA[id].p}</p><div class="comprueba-ops">${ops.join('')}</div><p class="comprueba-r"></p>`;
    }
    function responder(boton) {
        const caja = boton.closest('[data-comprueba]'), id = caja.dataset.comprueba;
        if (caja.dataset.lista === 'resuelta') return;
        const n = +boton.dataset.resp, bien = n === 0;
        $$('[data-resp]', caja).forEach(b => b.classList.remove('mal'));
        boton.classList.add(bien ? 'ok' : 'mal');
        $('.comprueba-r', caja).innerHTML = `${I(bien ? 'circle-check' : 'circle-help')} <b>${bien ? 'Correcto.' : 'Todavía no.'}</b> ${COMPRUEBA[id].ops[n][1]}`;
        if (bien) { caja.dataset.lista = 'resuelta'; descubrir(id, boton); }
    }

    /* =====================================================
       3.1 Tarjeta de ejemplo Spotify (tocable)
       ===================================================== */
    let quiebreVisto = false;
    function tocarQuiebre(boton) {
        if (quiebreVisto) return;
        boton.classList.add('visto');
        quiebreVisto = true;
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        preguntar('quiebre');
    }

    /* =====================================================
       Grupo tocable genérico
       ===================================================== */
    function tocables(atributo, total, clave) {
        const abiertos = new Set();
        return boton => {
            boton.classList.add('abierto');
            abiertos.add(+boton.dataset[atributo]);
            if (MOVIMIENTO) {
                const p = $('p', boton);
                if (p) registrar(gsap.from(p, { opacity: 0, y: 8, duration: .35 }));
            }
            if (abiertos.size === total) preguntar(clave);
        };
    }
    const tocarRango = tocables('r', 3, 'rangos');
    const tocarAdapta = tocables('a', 3, 'adaptacion');
    const tocarPatron = tocables('n', 3, 'patrones');

    /* Las misiones por casos las resuelve el motor; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: el pulgar manda en móvil; el espacio horizontal manda en escritorio.`;
    }

    /* =====================================================
       EVALUACIÓN: las 6 preguntas del original y un caso de construcción.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es un «punto de quiebre» en diseño responsive?',
            opciones: ['Un error visual en la interfaz.', 'Un ancho de pantalla donde el diseño debe cambiar.', 'Una animación en CSS al cargar la página.', 'Un componente fijo que siempre aparece en escritorio.'], correcta: 1,
            bien: 'Exacto, un breakpoint es un ancho específico (en píxeles) donde el layout se ajusta para seguir siendo usable.',
            mal: 'Un breakpoint no es un error, ni una animación, ni un componente; es un umbral planificado (ancho específico) para cambiar de estructura.', objetivo: 'o1' },
        { pregunta: 'Según el texto, ¿qué rango corresponde comúnmente a la vista Tablet?',
            opciones: ['320–767px', '768–1023px', '1024px+', '0–319px'], correcta: 1,
            bien: 'Bien: la tablet es el rango intermedio antes del escritorio.',
            mal: 'El rango 768–1023px corresponde a tablet. Los valores menores son para móvil y mayores a 1024px para escritorio.', objetivo: 'o1' },
        { pregunta: '¿Qué error frecuente se menciona al diseñar para breakpoints?',
            opciones: ['Hacer usando solo componentes nativos.', 'Diseñar para el modelo exacto de un celular y no para rangos.', 'Usar demasiados colores en la interfaz.', 'No tener un menú hamburguesa en móvil.'], correcta: 1,
            bien: 'Correcto, el error es fijarse en 390px (un iPhone) y no pensar en 320–767.',
            mal: 'El error más común es enfocarse en el tamaño exacto de un solo dispositivo en lugar de diseñar pensando en rangos flexibles de pantalla.', objetivo: 'o1' },
        { pregunta: '¿Qué adapta la UI al pasar de un celular a un escritorio según el ejemplo de YouTube?',
            opciones: ['Cambiar valores de tipografía sin reorganizar.', 'Usar la misma columna vertical siempre.', 'Ajustar la estructura a más columnas y aprovechar el ancho.', 'Reducir el contenido para que todo quepa.'], correcta: 2,
            bien: 'Exacto, en escritorio se expande a 4–5 columnas, no se encoge.',
            mal: 'Al pasar a escritorio, la interfaz no solo cambia texto ni se reduce, sino que se reorganiza en más columnas para aprovechar el espacio horizontal.', objetivo: 'o2' },
        { pregunta: 'En móvil, ¿qué patrón de navegación es «estándar de oro» y por qué?',
            opciones: ['Sidebar, porque ocupa poco espacio.', 'Bottom Nav Bar, porque está al alcance del pulgar.', 'Hamburger menu, porque siempre es visible.', 'Menú contextual con hover.'], correcta: 1,
            bien: '¡Sí! En celular lo ideal es la barra inferior accesible con el pulgar.',
            mal: 'La barra inferior es la ideal en dispositivos móviles por la comodidad que ofrece al alcance natural del pulgar.', objetivo: 'o3' },
        { pregunta: '¿Qué recomendación da el texto para acciones vitales de negocio?',
            opciones: ['Ocultarlas en menú hamburguesa.', 'Hacerlas secundarias al final del contenido.', 'Dejarlas siempre visibles, no en desplegable.', 'Cambiar de lugar según dispositivo.'], correcta: 2,
            bien: 'Correcto, un carrito o acción clave debe verse sin pasos extra.',
            mal: 'Las acciones clave (vitales para el negocio) siempre deben estar a simple vista en cualquier dispositivo, sin requerir pasos extra como abrir un menú.', objetivo: 'o3' },
        { pregunta: 'Vas a mostrar en Figma la misma pantalla en móvil y en escritorio. ¿Cómo la construyes?',
            opciones: ['Diseño la de escritorio y la encojo hasta que quepa en el celular.', 'Hago un solo marco con el tamaño de mi propio celular.', 'Hago dos marcos, uno angosto y uno ancho, y reorganizo el contenido en cada uno.', 'Hago dos marcos y dejo la misma columna, estirada en el más ancho.'], correcta: 2,
            bien: 'Adaptar es reorganizar: apilas en el marco angosto y repartes en columnas en el ancho.',
            mal: 'Recuerda el «efecto miniatura»: encoger o estirar no es adaptar.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.resp !== undefined) return responder(b);
        if (b.dataset.q !== undefined) return tocarQuiebre(b);
        if (b.closest('[data-rangos]')) return tocarRango(b);
        if (b.closest('[data-adapta]')) return tocarAdapta(b);
        if (b.closest('[data-patrones]')) return tocarPatron(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.dev', slide), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .5, stagger: .25, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya piensas en ecosistemas fluidos, no en pantallas estáticas.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
