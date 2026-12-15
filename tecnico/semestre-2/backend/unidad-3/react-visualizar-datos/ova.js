/* =========================================================
   OVA React y visualización de datos · Familia Laboratorio de
   código (Backend, unidad 3). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-react-visualizar-datos-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                             // 3 misiones (30 + 40 + 40) + 4 descubrimientos × 10
        descubrimientos: ['ventajas', 'jsx', 'listas', 'catalogo'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* =====================================================
       3.1 Las cuatro ventajas de React (tocables)
       ===================================================== */
    const abiertosR = new Set();
    function tocarVentaja(boton) {
        boton.classList.add('abierto');
        abiertosR.add(+boton.dataset.rr);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosR.size === 4) descubrir('ventajas', boton);
    }

    /* =====================================================
       3.3 Las cuatro reglas de JSX (tocables)
       ===================================================== */
    const abiertosJ = new Set();
    function tocarRegla(boton) {
        boton.classList.add('abierto');
        abiertosJ.add(+boton.dataset.j);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosJ.size === 4) descubrir('jsx', boton);
    }

    /* =====================================================
       3.5–3.6 Tarjetas vs tablas (carriles tocables)
       ===================================================== */
    const vistosCarriles = new Set();
    function tocarCarril(carril) {
        carril.classList.add('abierto');
        vistosCarriles.add(carril);
        if (MOVIMIENTO) registrar(gsap.from($('p', carril), { opacity: 0, y: 8, duration: .35 }));
        if (vistosCarriles.size >= 3) descubrir('listas', carril);
    }

    /* =====================================================
       MISIÓN 3: diseño del componente TarjetaProducto
       ===================================================== */
    const vacio = t => !t || !t.trim();
    function medirM3() {
        const nombre = $('[data-msg="componente"]').value.trim();
        const props = $('[data-msg="props"]').value.trim();
        const nProps = props.split(/[,\n]+/).map(x => x.trim()).filter(Boolean).length;
        return [
            { req: 'n1', ok: /^[A-ZÁÉÍÓÚÑ]/.test(nombre), em: /^[A-ZÁÉÍÓÚÑ]/.test(nombre) ? 'sí' : '—', falta: 'que el nombre empiece en mayúscula' },
            { req: 'n2', ok: /^[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúñÑ0-9]*$/.test(nombre), em: /^[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúñÑ0-9]*$/.test(nombre) ? 'sí' : 'revisa', falta: 'un nombre de componente en PascalCase' },
            { req: 'p1', ok: nProps >= 3, em: nProps ? `${Math.min(nProps, 3)}/3` : '—', falta: 'listar al menos tres props' },
            { req: 'p2', ok: !vacio(nombre) && !vacio(props), em: !vacio(nombre) && !vacio(props) ? '2/2' : '—', falta: 'llenar los dos campos' }
        ];
    }
    function pintarControl() {
        medirM3().forEach(c => {
            const li = $(`[data-control] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.em;
        });
    }
    function revisarM3(boton) {
        const res = medirM3();
        pintarControl();
        const faltan = res.filter(c => !c.ok);
        if (!faltan.length) {
            const nueva = completarMision('m3', 'disenador', 40, boton);
            descubrir('catalogo', boton);
            retro('m3', true, nueva ? '¡Misión cumplida! Ya tienes el plano de tu TarjetaProducto. Cópialo y créalo en tu proyecto React.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-react-visualizar-datos-textos';
    function guardarTextos() {
        try { localStorage.setItem(CLAVE_TEXTO, JSON.stringify([$('[data-msg="componente"]').value, $('[data-msg="props"]').value])); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarTextos() {
        try {
            const [a, b] = JSON.parse(localStorage.getItem(CLAVE_TEXTO)) || ['', ''];
            $('[data-msg="componente"]').value = a || ''; $('[data-msg="props"]').value = b || '';
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu diseño.');
    }
    function copiarM3(boton) {
        const texto = `Mi componente: ${$('[data-msg="componente"]').value.trim()}\nDatos que muestra: ${$('[data-msg="props"]').value.trim()}`;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-msg="componente"]').select());
        else $('[data-msg="componente"]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-msg')) guardarTextos(); });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: piensa cómo debe leerlo React.`;
    }

    /* =====================================================
       EVALUACIÓN: las 10 preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es React?',
            opciones: ['Una base de datos', 'Una librería de JavaScript para construir interfaces de usuario', 'Un lenguaje de programación', 'Un servidor web'], correcta: 1,
            bien: 'React es una librería de JavaScript para construir interfaces de usuario.',
            mal: 'React no es un lenguaje ni una base de datos: es una librería de JavaScript para interfaces.', objetivo: 'o1' },
        { pregunta: '¿Qué es un componente en React?',
            opciones: ['Una variable', 'Una pieza reutilizable de la interfaz', 'Un archivo CSS', 'Una base de datos'], correcta: 1,
            bien: 'Un componente es una pieza reutilizable de la interfaz, como la tarjeta de producto.',
            mal: 'Los componentes son piezas reutilizables de la interfaz que reciben props.', objetivo: 'o1' },
        { pregunta: '¿Qué es JSX?',
            opciones: ['Un lenguaje de programación nuevo', 'Una forma de escribir HTML dentro de JavaScript', 'Una base de datos', 'Un framework'], correcta: 1,
            bien: 'JSX es la sintaxis que mezcla HTML dentro de JavaScript.',
            mal: 'JSX parece HTML, pero vive dentro de JavaScript: no es un lenguaje nuevo.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la herramienta moderna recomendada para crear proyectos React?',
            opciones: ['Create React App', 'Vite', 'Webpack', 'Parcel'], correcta: 1,
            bien: 'Vite es la herramienta moderna y rápida, recomendada por la documentación oficial.',
            mal: 'La documentación oficial recomienda Vite: inicia en milisegundos.', objetivo: 'o5' },
        { pregunta: 'En JSX, ¿qué atributo se usa en lugar de "class"?',
            opciones: ['class', 'className', 'classname', 'css'], correcta: 1,
            bien: 'class es palabra reservada en JavaScript: en JSX se escribe className.',
            mal: 'En JSX se usa className, porque class está reservada en JavaScript.', objetivo: 'o2' },
        { pregunta: '¿Qué son las props en React?',
            opciones: ['Propiedades que se pasan de un componente padre a un componente hijo', 'Funciones especiales', 'Estilos CSS', 'Errores del código'], correcta: 0,
            bien: 'Las props son las propiedades que el padre le pasa al componente hijo.',
            mal: 'Las props son los datos que viajan del componente padre al hijo.', objetivo: 'o1' },
        { pregunta: '¿Qué método de JavaScript se usa para renderizar listas en React?',
            opciones: ['forEach()', 'map()', 'filter()', 'reduce()'], correcta: 1,
            bien: '.map() convierte cada dato de la lista en un componente o elemento JSX.',
            mal: 'Para renderizar listas se usa .map(): un elemento por cada dato.', objetivo: 'o3' },
        { pregunta: '¿Por qué es importante la prop "key" en listas?',
            opciones: ['Para que se vea bonito', 'Para que React identifique cada elemento y optimice actualizaciones', 'No es importante', 'Para ordenar la lista'], correcta: 1,
            bien: 'key le dice a React qué elemento es cada uno, así actualiza solo lo que cambia.',
            mal: 'key identifica cada elemento para que React optimice las actualizaciones.', objetivo: 'o3' },
        { pregunta: '¿Cuándo deberías usar tarjetas/listas en lugar de tablas?',
            opciones: ['Nunca', 'Cuando quieres mostrar información visual con imágenes y descripciones largas', 'Solo para datos numéricos', 'Cuando tienes pocos datos'], correcta: 1,
            bien: 'Las tarjetas son ideales para contenido visual y responsive; las tablas, para comparar datos cortos.',
            mal: 'Tarjetas para contenido visual e imágenes; tablas para comparar datos cortos.', objetivo: 'o4' },
        { pregunta: '¿Qué empresa creó React?',
            opciones: ['Google', 'Microsoft', 'Facebook (Meta)', 'Apple'], correcta: 2,
            bien: 'React fue creado por Facebook (ahora Meta) en 2013.',
            mal: 'React nació en Facebook en 2013; hoy lo usan Instagram y WhatsApp Web.', objetivo: 'o1' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.rr !== undefined) return tocarVentaja(b);
        if (b.dataset.j !== undefined) return tocarRegla(b);
        const carril = b.closest && b.closest('.carril.tocable');
        if (carril) return tocarCarril(carril);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-log .linea', slide), { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: .4, stagger: .35, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        acciones: {
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: () => { cargarTextos(); $$('.carril').forEach(c => c.classList.add('tocable')); },
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya piensas en componentes, props y listas como quien construye con React.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
