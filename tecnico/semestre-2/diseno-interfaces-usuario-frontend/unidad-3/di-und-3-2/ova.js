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
       3.1 Tarjeta de ejemplo Spotify (tocable)
       ===================================================== */
    let quiebreVisto = false;
    function tocarQuiebre(boton) {
        if (quiebreVisto) return;
        boton.classList.add('visto');
        quiebreVisto = true;
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        descubrir('quiebre', boton);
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
            if (abiertos.size === total) descubrir(clave, boton);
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
       EVALUACIÓN: las 6 preguntas del original.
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
            mal: 'El error más común es enfocarse en el tamaño exacto de un solo dispositivo en lugar de diseñar pensando en rangos flexibles de pantalla.', objetivo: 'o2' },
        { pregunta: '¿Qué adapta la UI al pasar de un celular a un escritorio según el ejemplo de YouTube?',
            opciones: ['Cambiar valores de tipografía sin reorganizar.', 'Usar la misma columna vertical siempre.', 'Ajustar la estructura a más columnas y aprovechar el ancho.', 'Reducir el contenido para que todo quepa.'], correcta: 2,
            bien: 'Exacto, en escritorio se expande a 4–5 columnas, no se encoge.',
            mal: 'Al pasar a escritorio, la interfaz no solo cambia texto ni se reduce, sino que se reorganiza en más columnas para aprovechar el espacio horizontal.', objetivo: 'o4' },
        { pregunta: 'En móvil, ¿qué patrón de navegación es «estándar de oro» y por qué?',
            opciones: ['Sidebar, porque ocupa poco espacio.', 'Bottom Nav Bar, porque está al alcance del pulgar.', 'Hamburger menu, porque siempre es visible.', 'Menú contextual con hover.'], correcta: 1,
            bien: '¡Sí! En celular lo ideal es la barra inferior accesible con el pulgar.',
            mal: 'La barra inferior es la ideal en dispositivos móviles por la comodidad que ofrece al alcance natural del pulgar.', objetivo: 'o3' },
        { pregunta: '¿Qué recomendación da el texto para acciones vitales de negocio?',
            opciones: ['Ocultarlas en menú hamburguesa.', 'Hacerlas secundarias al final del contenido.', 'Dejarlas siempre visibles, no en desplegable.', 'Cambiar de lugar según dispositivo.'], correcta: 2,
            bien: 'Correcto, un carrito o acción clave debe verse sin pasos extra.',
            mal: 'Las acciones clave (vitales para el negocio) siempre deben estar a simple vista en cualquier dispositivo, sin requerir pasos extra como abrir un menú.', objetivo: 'o3' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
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
