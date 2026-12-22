/* =========================================================
   OVA Fundamentos visuales del diseño de interfaz
   Familia Laboratorio de código (Diseño de Interfaces, unidad 3).
   Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-di-und-3-1-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 120,                 // 2 misiones (30 + 50) + 4 descubrimientos × 10
        descubrimientos: ['mapa', 'base', 'composicion', 'errores'],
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
        mapa: { p: 'Un letrero tiene un nombre enorme, una frase mediana y un horario pequeño, como la portada de un periódico. ¿Qué principio usa?', ops: [
            ['Jerarquía visual', 'El tamaño dice qué leer primero, segundo y tercero.'],
            ['Espaciado', 'El espaciado se parece a las pausas al hablar. Aquí lo que cambia es el tamaño.'],
            ['Ritmo visual', 'El ritmo repite un patrón igual, como un compás. Aquí cada texto es distinto.']] },
        base: { p: 'En una lista de contactos, cada nombre está muy cerca de su foto y lejos del contacto siguiente. ¿Qué principio muestra que van juntos?', ops: [
            ['Espaciado', 'La cercanía indica que dos elementos están relacionados.'],
            ['Alineación', 'La alineación los pone sobre una misma línea, pero no dice cuáles van juntos.'],
            ['Rejillas', 'La rejilla divide la pantalla en columnas y filas. Aquí la clave es la distancia.']] },
        composicion: { p: 'Cada producto de una lista repite foto, nombre y precio en el mismo orden y tamaño. ¿Qué principio aplica?', ops: [
            ['Ritmo visual', 'La repetición permite anticipar dónde está cada dato.'],
            ['Jerarquía visual', 'La jerarquía destaca lo más importante. Aquí se repite un mismo patrón.'],
            ['Balance', 'El balance reparte el peso visual. Aquí se repite un mismo patrón.']] },
        errores: { p: 'Un párrafo de ocho líneas está centrado y cansa leerlo. ¿Qué corriges primero?', ops: [
            ['Lo alineo a la izquierda', 'Cada línea empieza en el mismo punto y el ojo no se pierde.'],
            ['Le subo el tamaño y el color', 'Seguiría sin un borde fijo donde empezar cada línea.'],
            ['Le quito los márgenes', 'Se vería más saturado y las líneas seguirían centradas.']] }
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
       3.1 Mapa de principios (tocables)
       ===================================================== */
    const abiertosM = new Set();
    function tocarPrincipio(boton) {
        boton.classList.add('abierto');
        abiertosM.add(+boton.dataset.p);
        if (MOVIMIENTO) registrar(gsap.from($('span', boton), { opacity: 0, y: 6, duration: .3 }));
        if (abiertosM.size === 6) preguntar('mapa');
    }

    /* =====================================================
       3.2 / 3.3 Paneles de principios (detalle completo)
       ===================================================== */
    const BASE = [
        { txt: '<b>Rejillas (grids)</b><br>Sistema estructural de líneas verticales y horizontales que divide la pantalla en columnas y filas.<br><br><b>Ejemplo — Instagram:</b> la rejilla de 3 columnas restringe las dimensiones de las fotos; todo el contenido se ajusta a esos bloques exactos, creando un mosaico simétrico.<br><br><em>Sin una rejilla, el diseño es decoración. Con rejilla, el diseño es arquitectura.</em>' },
        { txt: '<b>Alineación</b><br>Colocación de elementos visuales a lo largo de un eje o línea de referencia común.<br><br><b>Ejemplo — WhatsApp:</b> en la lista de chats, los nombres están alineados a la izquierda y las horas a la derecha. Esa separación de ejes acelera la velocidad de lectura.<br><br><em>Una sola línea de referencia invisible puede unificar toda una pantalla.</em>' },
        { txt: '<b>Espaciado</b><br>La distancia matemática entre los elementos de la interfaz; la proximidad indica relación.<br><br><b>Ejemplo — Spotify:</b> en «Tu biblioteca», la distancia entre portada y título es mínima (mismo grupo), mientras que el espacio antes del siguiente álbum es mayor.<br><br><em>El espacio vacío no es espacio perdido; es espacio que respira y guía al usuario.</em>' }
    ];
    const COMP = [
        { txt: '<b>Jerarquía visual</b><br>Determina el orden de importancia de los elementos mediante el contraste de tamaño, color o grosor tipográfico.<br><br><b>Ejemplo — YouTube:</b> el título del video usa mayor tamaño y peso (negrita); el nombre del canal tiene tamaño menor y color gris, dictando un recorrido visual estricto.<br><br><em>Define un único elemento principal por pantalla.</em>' },
        { txt: '<b>Ritmo visual</b><br>La repetición controlada de elementos, espacios o patrones para guiar el movimiento del ojo de forma predecible.<br><br><b>Ejemplo — X (antes Twitter):</b> el ritmo es invariable: avatar → nombre → bloque de texto → iconos. Esa repetición sistemática facilita la asimilación rápida de muchas publicaciones.<br><br><em>La consistencia visual genera confianza en el usuario.</em>' },
        { txt: '<b>Balance</b><br>La distribución equilibrada del peso visual (tamaño, color o densidad tipográfica) a lo largo de la interfaz.<br><br><b>Ejemplo — Netflix:</b> la zona superior presenta un póster grande (alto peso visual); la inferior despliega filas de elementos pequeños que lo contrarrestan.<br><br><em>Un diseño balanceado comunica estabilidad y profesionalismo.</em>' }
    ];
    function panelGrupo(datos, attr, panelAttr, clave) {
        const abiertos = new Set();
        return boton => {
            $$(`.mar-tags [data-${attr}]`).forEach(b => b.classList.remove('activo'));
            boton.classList.add('activo');
            const panel = $(`[data-${panelAttr}]`);
            panel.innerHTML = datos[+boton.dataset[attr]].txt;
            if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
            abiertos.add(+boton.dataset[attr]);
            if (abiertos.size === datos.length) preguntar(clave);
        };
    }
    const verBase = panelGrupo(BASE, 'base', 'base-panel', 'base');
    const verComp = panelGrupo(COMP, 'comp', 'comp-panel', 'composicion');

    /* =====================================================
       3.4 Errores frecuentes (filas tocables)
       ===================================================== */
    const abiertosE = new Set();
    function tocarError(boton) {
        boton.classList.add('abierto');
        abiertosE.add(+boton.dataset.e);
        if (MOVIMIENTO) registrar(gsap.from($('.err', boton), { opacity: 0, y: 6, duration: .3 }));
        if (abiertosE.size === 6) preguntar('errores');
    }

    /* Las misiones por casos las resuelve el motor; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: base estructural ordena el lienzo; composición visual guía el ojo.`;
    }

    /* =====================================================
       EVALUACIÓN: las 6 preguntas del original y un caso para evaluar.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es una rejilla en el diseño de interfaces y cuál es su función principal?',
            opciones: ['Un sistema de colores para resaltar elementos importantes.', 'Un sistema estructural de líneas verticales y horizontales que divide la pantalla en columnas y filas para organizar elementos de manera lógica.', 'Una herramienta para medir el tiempo de carga de la interfaz.', 'Un patrón de animaciones para guiar la atención del usuario.'], correcta: 1,
            bien: '¡Excelente! Una rejilla es un sistema estructural que organiza los elementos en espacios delimitados, como en el perfil de Instagram. Recuerda usar múltiplos de 8px para proporciones exactas.',
            mal: 'Una rejilla no se relaciona con colores, tiempos de carga o animaciones; su propósito es crear un marco matemático para la disposición de elementos.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el error frecuente al aplicar alineación en bloques de texto extensos y por qué es problemático?',
            opciones: ['Usar alineación derecha para acelerar la lectura.', 'Aplicar alineación central, lo que incrementa la fatiga visual del usuario.', 'Alinear todo a la izquierda para reducir carga cognitiva.', 'Ignorar la alineación para crear diseños asimétricos.'], correcta: 1,
            bien: '¡Muy bien! La alineación central en textos largos aumenta la fatiga visual porque rompe el flujo natural de lectura. Ante la duda, alinea a la izquierda.',
            mal: 'La alineación central no acelera la lectura; al contrario, complica el escaneo visual. La alineación izquierda es natural en occidente.', objetivo: 'o1' },
        { pregunta: '¿Qué representa el espaciado en el diseño de interfaces y cuál es su importancia?',
            opciones: ['La distancia matemática entre elementos que indica relación y evita saturación visual.', 'El tamaño de las fuentes para jerarquía tipográfica.', 'La velocidad de carga de imágenes en la pantalla.', 'El patrón de colores para resaltar botones.'], correcta: 0,
            bien: '¡Correcto! El espaciado actúa como «pausas» en el lenguaje, agrupando elementos relacionados (como en Spotify) y separando funciones. El espacio en blanco es activo y mejora la claridad.',
            mal: 'El espaciado no se refiere a fuentes, velocidades o colores; es la distancia que separa o agrupa los elementos.', objetivo: 'o2' },
        { pregunta: '¿Cuál es el propósito de la jerarquía visual?',
            opciones: ['Determinar el orden de importancia mediante contraste de tamaño, color o grosor tipográfico.', 'Repetir elementos para crear ritmo en la interfaz.', 'Distribuir peso visual de manera equilibrada en toda la pantalla.', 'Guiar el movimiento del ojo con patrones repetitivos.'], correcta: 0,
            bien: '¡Perfecto! La jerarquía establece importancia, como en YouTube donde el título es grande y negrita. Evita que múltiples elementos compitan por atención.',
            mal: 'La jerarquía no es repetición, balance ni ritmo; es el contraste tipográfico que guía la atención.', objetivo: 'o2' },
        { pregunta: '¿Qué es el ritmo visual y cuál es su beneficio en el diseño de interfaces?',
            opciones: ['La distribución equilibrada del peso visual en la pantalla.', 'La repetición controlada de elementos para guiar el movimiento del ojo de forma predecible.', 'La colocación de elementos a lo largo de un eje común.', 'La distancia matemática entre elementos para indicar relación.'], correcta: 1,
            bien: '¡Excelente! El ritmo, como en el feed de X, repite patrones (avatar, nombre, texto, iconos) para una asimilación rápida.',
            mal: 'El ritmo no es balance, alineación o espaciado; es la repetición sistemática que acelera el consumo de contenido.', objetivo: 'o3' },
        { pregunta: '¿Qué es el balance en el diseño de interfaces?',
            opciones: ['La repetición de patrones para guiar la atención.', 'La distribución equilibrada del peso visual mediante tamaño, color o densidad tipográfica.', 'La alineación de elementos a lo largo de un eje común.', 'La distancia entre elementos para agrupar funciones.'], correcta: 1,
            bien: '¡Muy bien! El balance, como en Netflix, contrarresta elementos pesados con otros pequeños. Evalúalo alejando la vista y entrecerrando los ojos.',
            mal: 'El balance no es ritmo, alineación o espaciado; es la estabilidad visual que evita que la composición se incline hacia un sector dominante.', objetivo: 'o3' },
        { pregunta: 'Una pantalla tiene cuatro botones grandes y oscuros a la izquierda y nada a la derecha. ¿Qué crítica está mejor justificada?',
            opciones: ['«No me gusta: esos botones se ven feos».', '«Falla el balance: todo el peso visual quedó a la izquierda».', '«Falla el ritmo: los cuatro botones son del mismo tamaño».', '«Falla la jerarquía: hay demasiado espacio en blanco».'], correcta: 1,
            bien: 'Nombra el principio que falla y lo explica con algo que se ve en la pantalla.',
            mal: 'Una buena crítica nombra el principio y lo demuestra. Fíjate en dónde quedó todo el peso visual.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.resp !== undefined) return responder(b);
        if (b.closest('[data-mapa]')) return tocarPrincipio(b);
        if (b.dataset.base !== undefined) return verBase(b);
        if (b.dataset.comp !== undefined) return verComp(b);
        if (b.closest('[data-errores]')) return tocarError(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.grid-mini span', slide), { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: .35, stagger: .08, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform,opacity' }))
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ahora miras las apps con ojo de diseñador: ves la arquitectura invisible.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
