/* =========================================================
   OVA Wireframes y prototipos
   Familia Laboratorio de código (Diseño de Interfaces, unidad 2).
   Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-di-und-2-3-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 140,                 // 3 misiones (30 + 40 + 30) + 4 descubrimientos × 10
        descubrimientos: ['funciones', 'niveles', 'comparacion', 'herramientas'],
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
        funciones: { p: 'El equipo cambió tres veces de lugar el buscador, y cada cambio tomó segundos. ¿Qué función del wireframe aprovechó?', ops: [
            ['Probar y mejorar rápido', 'Mover una caja cuesta segundos; rehacer el código, días.'],
            ['Comunicar ideas', 'Esa función trata de que todos entiendan la propuesta. Aquí lo importante es la rapidez del cambio.'],
            ['Pensar antes de crear', 'Esa función trata de decidir la estructura inicial. Aquí ya la están cambiando.']] },
        niveles: { p: '¿Cuál de estas pantallas es de media fidelidad?', ops: [
            ['Una pantalla digital en grises, con texto real', 'Es digital y detallada, pero todavía no tiene el diseño visual.'],
            ['Un boceto a lápiz en el cuaderno', 'Un boceto en papel es de baja fidelidad.'],
            ['Una pantalla con colores, fotos y animaciones', 'Con diseño visual completo ya es de alta fidelidad.']] },
        comparacion: { p: 'Tocas un botón dibujado en la pantalla y te lleva a la siguiente. ¿Es estático o interactivo?', ops: [
            ['Interactivo: es un prototipo', 'Se puede tocar y recorrer, como la app final.'],
            ['Estático: es un wireframe', 'Un wireframe estático no responde al tocarlo. Aquí sí cambió de pantalla.']] },
        herramientas: { p: 'Quieres diseñar en el navegador con una herramienta de código abierto. ¿Cuál eliges?', ops: [
            ['Penpot', 'Es de código abierto y funciona en el navegador.'],
            ['Adobe XD', 'Es de Adobe, no es de código abierto y ya no recibe funciones nuevas.'],
            ['Marvel App', 'Es sencilla para empezar, pero no es de código abierto.']] }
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
       Grupo tocable genérico: abre todas las fichas y descubre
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
    const tocarFuncion = tocables('f', 3, 'funciones');
    const tocarNivel = tocables('n', 3, 'niveles');
    const tocarHerr = tocables('h', 5, 'herramientas');

    /* =====================================================
       3.5 Wireframe vs Prototipo (panel comparativo)
       ===================================================== */
    const WP = [
        { txt: '<b>Wireframe</b> — imagen <b>estática, no interactiva</b>. Propósito: definir estructura y jerarquía. Nivel de detalle: bajo a medio. Se usa <b>al inicio</b> del proceso y se prueba con el equipo y el cliente.' },
        { txt: '<b>Prototipo</b> — <b>interactivo</b>: puedes hacer clic y navegar. En Figma se logra conectando cada botón con la pantalla a la que lleva. Propósito: simular la experiencia del usuario. Nivel de detalle: bajo a muy alto. Se usa <b>después</b> de definir la estructura y se prueba con <b>usuarios reales</b>.' }
    ];
    const abiertosW = new Set();
    function verWP(boton) {
        $$('.mar-tags [data-wp]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-wp-panel]');
        panel.innerHTML = WP[+boton.dataset.wp].txt;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosW.add(+boton.dataset.wp);
        if (abiertosW.size === WP.length) preguntar('comparacion');
    }

    /* Las misiones por casos las resuelve el motor; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: wireframe = plano estático; prototipo = simulación navegable.`;
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del original y dos casos.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es la principal función de un wireframe?',
            opciones: ['Definir los colores y tipografías de una interfaz', 'Mostrar la estructura y organización de una interfaz', 'Programar la funcionalidad de una aplicación', 'Crear animaciones y transiciones'], correcta: 1,
            bien: '¡Muy bien! El wireframe se enfoca en la estructura, jerarquía y distribución de los elementos, no en el diseño visual final.',
            mal: 'El wireframe muestra estructura y organización; no colores, programación ni animaciones.', objetivo: 'o1' },
        { pregunta: '¿Por qué se dice que un wireframe es como el «esqueleto» de una interfaz?',
            opciones: ['Porque incluye todos los colores y estilos finales', 'Porque muestra cómo se verá el producto terminado', 'Porque representa la estructura básica sin detalles visuales', 'Porque permite interactuar con la interfaz'], correcta: 2,
            bien: '¡Exacto! Así como un esqueleto da forma al cuerpo, el wireframe muestra la base estructural sin incluir detalles visuales.',
            mal: 'Es «esqueleto» porque representa la estructura básica sin detalles visuales.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes NO es una función de los wireframes?',
            opciones: ['Pensar la estructura antes del diseño visual', 'Comunicar ideas entre el equipo', 'Probar y mejorar rápidamente', 'Programar la aplicación final'], correcta: 3,
            bien: '¡Correcto! Los wireframes no se utilizan para programar, sino para planificar, comunicar y validar ideas.',
            mal: 'Los wireframes sirven para planificar, comunicar y validar ideas, no para programar la aplicación final.', objetivo: 'o1' },
        { pregunta: '¿Cuál es la principal diferencia entre un wireframe y un prototipo?',
            opciones: ['El wireframe es interactivo y el prototipo no', 'El prototipo es estático y el wireframe interactivo', 'El wireframe muestra estructura y el prototipo permite interacción', 'No existe diferencia entre ellos'], correcta: 2,
            bien: '¡Muy bien! El wireframe define la estructura, mientras que el prototipo permite simular la experiencia del usuario mediante interacción.',
            mal: 'Es al contrario: el wireframe es estático y muestra estructura; el prototipo permite interacción.', objetivo: 'o3' },
        { pregunta: '¿Cuál es una ventaja de los prototipos de baja fidelidad?',
            opciones: ['Son altamente realistas', 'Permiten impresionar a clientes fácilmente', 'Son rápidos de crear y fáciles de modificar', 'Incluyen animaciones avanzadas'], correcta: 2,
            bien: '¡Correcto! Los prototipos de baja fidelidad son ideales para explorar ideas rápidamente sin invertir mucho tiempo.',
            mal: 'La gran ventaja de la baja fidelidad es la rapidez: se crean y modifican en minutos.', objetivo: 'o3' },
        { pregunta: 'Vas a dibujar el wireframe de una app para pedir almuerzos. ¿Qué ubicas en el lugar más visible del inicio?',
            opciones: ['La historia del restaurante.', 'Los enlaces a las redes sociales.', 'El menú del día con el botón de pedir.', 'Los colores de la marca.'], correcta: 2,
            bien: 'Quien abre la app quiere ver qué hay y pedirlo. La estructura parte de lo que el usuario necesita primero.',
            mal: 'Pregúntate qué busca primero la persona que abre la app con hambre.', objetivo: 'o2' },
        { pregunta: 'Dibujaste en Figma las pantallas «Inicio» y «Carrito». ¿Qué falta para que sean un prototipo navegable?',
            opciones: ['Ponerles los colores de la marca.', 'Conectar el botón del carrito con la pantalla «Carrito».', 'Exportar las dos pantallas como imágenes.', 'Escribir el código de las dos pantallas.'], correcta: 1,
            bien: 'Lo que convierte las pantallas en prototipo es la interacción: tocar un botón y llegar a otra pantalla.',
            mal: 'Recuerda qué tiene un prototipo que no tiene un wireframe.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.resp !== undefined) return responder(b);
        if (b.closest('[data-funciones]')) return tocarFuncion(b);
        if (b.closest('[data-niveles]')) return tocarNivel(b);
        if (b.dataset.wp !== undefined) return verWP(b);
        if (b.closest('[data-herramientas]')) return tocarHerr(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.wf-mini > *', slide), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .35, stagger: .12, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform,opacity' }))
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Piensas primero en la estructura y pruebas antes de programar: eso es diseñar.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
