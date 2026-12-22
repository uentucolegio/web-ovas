/* =========================================================
   OVA Accesibilidad web · Familia Laboratorio de código
   (Diseño de Interfaces, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   Ejemplo completo de la familia: piloto/bucles-iterativos/
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-accesibilidad-web-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                        // 3 misiones (30 + 40 + 40) + 4 descubrimientos × 10
        descubrimientos: ['pour', 'landmarks', 'foco', 'aria'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* =====================================================
       DESCUBRIMIENTOS: al terminar de explorar aparece una pregunta
       breve en la misma lámina; el XP llega al responderla bien.
       La primera opción es la correcta (se mezclan al mostrarlas).
       ===================================================== */
    const COMPRUEBA = {
        pour: { p: 'Un video tiene subtítulos para quien no puede oírlo. ¿Qué principio cumple?', ops: [
            ['Perceptible', 'Los subtítulos dan otra forma de percibir el audio.'],
            ['Operable', 'Operable trata de poder usar los controles, por ejemplo con el teclado. Aquí se trata de recibir la información.'],
            ['Robusto', 'Robusto trata de funcionar con distintas tecnologías de asistencia. Aquí se trata de recibir la información.']] },
        landmarks: { p: 'Quien usa lector de pantalla quiere saltarse el menú e ir directo al contenido. ¿Qué etiqueta lo permite?', ops: [
            ['&lt;main&gt;', 'Marca la región del contenido principal, y el lector puede saltar a ella.'],
            ['&lt;nav&gt;', 'Esa etiqueta lleva justo al menú, que es lo que se quiere saltar.'],
            ['&lt;header&gt;', 'Esa región es el encabezado de la página, no el contenido.']] },
        foco: { p: 'Al abrir un modal quieres llevar el foco a su título con JavaScript, sin sumarlo al recorrido de Tab. ¿Qué usas?', ops: [
            ['tabindex="-1"', 'Recibe el foco por código y queda fuera del orden de Tab.'],
            ['tabindex="0"', 'Con 0 el título sí entraría en el recorrido de Tab.'],
            ['outline: none', 'Eso solo borra el borde del foco y deja a la persona sin saber dónde está.']] },
        aria: { p: 'Un botón muestra solo una X, sin texto. ¿Qué atributo le da un nombre para el lector de pantalla?', ops: [
            ['aria-label="Cerrar"', 'El lector anuncia «Cerrar, botón».'],
            ['aria-expanded="false"', 'Ese atributo comunica un estado, abierto o cerrado, pero no un nombre.'],
            ['aria-live="polite"', 'Ese atributo anuncia cambios en la página, pero no nombra el botón.']] }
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
       3.2 POUR: cuatro principios tocables
       ===================================================== */
    const abiertosP = new Set();
    function tocarPour(boton) {
        boton.classList.add('abierto');
        abiertosP.add(+boton.dataset.p);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosP.size === 4) preguntar('pour');
    }

    /* =====================================================
       3.4 LANDMARKS: cada etiqueta semántica define una región
       ===================================================== */
    const MARCADORES = [
        { tag: '&lt;header&gt;', txt: '→ región <b>banner</b>. El encabezado principal: el lector de pantalla puede saltar directo a él. No es solo estética, es la API que usan las tecnologías asistidas.' },
        { tag: '&lt;nav&gt;', txt: '→ región <b>navigation</b>. El menú: el usuario puede ir al menú sin recorrer toda la página.' },
        { tag: '&lt;main&gt;', txt: '→ región <b>main</b>. El contenido principal: un usuario ciego puede «saltar» aquí directamente, sin oír todo el menú primero.' },
        { tag: '&lt;footer&gt;', txt: '→ región <b>contentinfo</b>. El pie de página con contacto o créditos.' }
    ];
    const abiertosM = new Set();
    function verMarcador(boton) {
        const m = MARCADORES[+boton.dataset.marcador];
        $$('.mar-tags [data-marcador]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-marcador-panel]');
        panel.innerHTML = `<b>${m.tag}</b> ${m.txt}`;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosM.add(+boton.dataset.marcador);
        if (abiertosM.size === MARCADORES.length) preguntar('landmarks');
    }

    /* =====================================================
       3.6 FOCO: outline, tabindex y trampas
       ===================================================== */
    const FOCO = [
        { txt: '<b>El pecado de <code>outline: none</code>.</b> Quitar el borde de foco del navegador porque «se ve feo» mata la accesibilidad. <b>La regla:</b> si lo quitas, crea uno personalizado con <code>:focus</code> o <code>:focus-visible</code>.' },
        { txt: '<b><code>tabindex="0"</code></b> hace que un elemento no interactivo (un <code>&lt;div&gt;</code>, un <code>&lt;span&gt;</code>) pueda recibir el foco <b>en el orden natural</b> del documento.' },
        { txt: '<b><code>tabindex="-1"</code></b> quita el elemento del orden de Tab, pero puede recibir el foco por JavaScript: útil para llevar el foco a un modal al abrirse.' },
        { txt: '<b>Trampa de foco.</b> Al abrir un modal, el usuario no debe poder «tabular» al contenido de atrás: con JavaScript se captura Tab y, al llegar al último botón del modal, el foco regresa al primero.' }
    ];
    const abiertosF = new Set();
    function verFoco(boton) {
        $$('.mar-tags [data-foco]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-foco-panel]');
        panel.innerHTML = FOCO[+boton.dataset.foco].txt;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosF.add(+boton.dataset.foco);
        if (abiertosF.size === FOCO.length) preguntar('foco');
    }

    /* =====================================================
       3.7 ARIA: el menú con aria-expanded
       ===================================================== */
    function alternarMenu(boton) {
        const menu = $('[data-menu]');
        const abierto = menu.hidden;
        menu.hidden = !abierto;
        boton.setAttribute('aria-expanded', String(abierto));
        $('[data-aria-codigo]').innerHTML = `<span class="linea"><span class="kw">&lt;button</span></span><span class="linea">  <span class="st">aria-expanded</span>=<span class="str">"${abierto}"</span><span class="kw">&gt;</span></span><span class="linea">  Menú</span><span class="linea"><span class="kw">&lt;/button&gt;</span> <span class="cm">&lt;!-- ${abierto ? 'abierto' : 'cerrado'} --&gt;</span></span>`;
        if (abierto && MOVIMIENTO) registrar(gsap.from(menu, { opacity: 0, y: -8, duration: .3 }));
        if (!abierto) preguntar('aria'); // ya lo abrió y lo cerró
    }

    /* =====================================================
       MISIÓN 3: escribir el alt y el label con lista de control
       ===================================================== */
    const sinTildes = s => normalizar(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
    const vacio = t => !t || !t.trim();
    function medirM3() {
        const alt = $('[data-msg="alt"]').value, label = $('[data-msg="label"]').value;
        const a = sinTildes(alt).toLowerCase(), l = sinTildes(label).toLowerCase();
        const esFuncional = /\b(busc|busq|encontrar|encuentra)/.test(a);
        const sinMuletilla = !/^(\s*(imagen|icono|foto|figura)\s+(de|del)\b)/.test(a);
        const nombreCampo = /\b(telefon|tel\b|celular|movil|whatsapp)/.test(l);
        return [
            { req: 'a1', ok: esFuncional, em: esFuncional ? 'sí' : '—', falta: 'que el alt describa la función (p. ej. «Buscar»)' },
            { req: 'a2', ok: !vacio(alt) && sinMuletilla, em: sinMuletilla ? 'sí' : 'revisa', falta: 'que el alt no empiece por «imagen de» ni «icono de»' },
            { req: 'l1', ok: nombreCampo, em: nombreCampo ? 'sí' : '—', falta: 'que el label nombre el dato pedido (teléfono)' },
            { req: 'l2', ok: !vacio(alt) && !vacio(label), em: !vacio(alt) && !vacio(label) ? '2/2' : '—', falta: 'escribir los dos textos' }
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
            const nueva = completarMision('m3', 'redactor', 40, boton);
            retro('m3', true, nueva ? '¡Perfecto! Un alt funcional y un label claro: así se maqueta para todos. Copia tus textos y entrégalos.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-accesibilidad-web-textos';
    function guardarTextos() {
        try { localStorage.setItem(CLAVE_TEXTO, JSON.stringify([$('[data-msg="alt"]').value, $('[data-msg="label"]').value])); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarTextos() {
        try {
            const [a, b] = JSON.parse(localStorage.getItem(CLAVE_TEXTO)) || ['', ''];
            $('[data-msg="alt"]').value = a || ''; $('[data-msg="label"]').value = b || '';
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tus textos.');
    }
    function copiarM3(boton) {
        const texto = `alt/aria-label: ${$('[data-msg="alt"]').value.trim()}\nlabel: ${$('[data-msg="label"]').value.trim()}`;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-msg="alt"]').select());
        else $('[data-msg="alt"]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-msg')) guardarTextos(); });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta.
       Este escuchador se registra después del del motor, así que ve el caso ya resuelto. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: piensa en qué necesita una persona que navega solo con el teclado o con lector de pantalla.`;
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del original y 3 de ARIA y contraste.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Si un desarrollador usa <div onclick="función()"> para crear un botón de «Enviar», ¿cuál es el principal problema de accesibilidad?',
            opciones: ['El color del div no es el adecuado.', 'No es enfocable mediante la tecla Tab de forma nativa.', 'Los buscadores no podrán indexar el contenido.', 'La función() no está definida.'], correcta: 1,
            bien: 'Un div no recibe el foco con la tecla Tab de forma nativa: lo correcto es usar un elemento button o, si no hay otra opción, agregar tabindex="0".',
            mal: 'Piensa en quién navega solo con el teclado: un div no recibe el foco con Tab ni anuncia que es un botón.', objetivo: 'o2' },
        { pregunta: '¿Cuál es el orden lógico correcto para no romper el «árbol de navegación» de un lector de pantalla?',
            opciones: ['h6 → h5 → h4.', 'h1 → h2 → h3.', 'Usar solo etiquetas h1 para todo.', 'h1 → h3 → h2.'], correcta: 1,
            bien: 'h1 → h2 → h3: los niveles bajan de uno en uno, y así el lector de pantalla arma bien el índice de la página.',
            mal: 'Los encabezados deben seguir un orden lógico descendente: saltar de h1 a h3 confunde la navegación.', objetivo: 'o1' },
        { pregunta: '¿Qué significan los cuatro principios de las WCAG, conocidos como POUR?',
            opciones: ['Programable, Ordenado, Útil y Rápido.', 'Público, Oficial, Universal y Responsive.', 'Perceptible, Operable, Comprensible y Robusto.', 'Preciso, Optimizado, Unificado y Rentable.'], correcta: 2,
            bien: 'POUR: el contenido debe ser Perceptible, Operable, Comprensible y Robusto.',
            mal: 'Recuerda el acrónimo en inglés: P-O-U-R.', objetivo: 'o1' },
        { pregunta: '¿Qué nivel de conformidad WCAG es el intermedio y el más requerido por las entidades que certifican accesibilidad web?',
            opciones: ['Nivel A.', 'Nivel AA.', 'Nivel AAA.', 'Ninguno: las WCAG no tienen niveles.'], correcta: 1,
            bien: 'El nivel AA es el intermedio y el que más piden las entidades certificadoras.',
            mal: 'El nivel A es el mínimo y el AAA el más estricto; el intermedio y más requerido es el AA.', objetivo: 'o1' },
        { pregunta: 'Que un sitio web se pueda usar por completo con el teclado, sin ratón, corresponde al principio WCAG:',
            opciones: ['Perceptible.', 'Comprensible.', 'Robusto.', 'Operable.'], correcta: 3,
            bien: 'Operable: los componentes y la navegación deben poder usarse, por ejemplo, con teclado accesible.',
            mal: 'Usar la interfaz con el teclado es poder «operarla»: corresponde al principio Operable.', objetivo: 'o1' },
        { pregunta: 'Un botón de menú tiene aria-expanded="true". ¿Qué le comunica al lector de pantalla?',
            opciones: ['Que el menú está abierto.', 'Que el botón está deshabilitado.', 'Que el menú es más grande de lo normal.', 'Que el botón no tiene nombre.'], correcta: 0,
            bien: 'aria-expanded informa el estado: "true" es desplegado y "false" es cerrado.',
            mal: 'Recuerda el menú que abriste y cerraste: el valor cambiaba cada vez que la lista aparecía o se ocultaba.', objetivo: 'o2' },
        { pregunta: 'Un texto normal, sin negrita y de 16 px, tiene un contraste de 4.48:1 con el fondo. ¿Cumple el nivel AA?',
            opciones: ['Sí, porque supera 3:1.', 'No, porque el texto normal exige al menos 4.5:1.', 'Sí, porque 4.48 se redondea a 4.5.', 'No, porque el nivel AA exige 7:1.'], correcta: 1,
            bien: 'El texto normal necesita 4.5:1 como mínimo y el valor no se redondea. El 3:1 solo vale para texto grande.',
            mal: '16 px es texto normal, no grande. Revisa cuál es el mínimo para ese tamaño.', objetivo: 'o3' },
        { pregunta: 'Después de guardar un formulario aparece el mensaje «Datos guardados» sin recargar la página. ¿Qué atributo hace que el lector de pantalla lo anuncie sin interrumpir?',
            opciones: ['aria-expanded="true"', 'tabindex="0"', 'aria-live="polite"', 'aria-label="Guardar"'], correcta: 2,
            bien: 'aria-live="polite" anuncia el cambio cuando el lector termina lo que está leyendo.',
            mal: 'Busca el atributo que funciona como anunciador de cambios en la página.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.resp !== undefined) return responder(b);
        if (b.dataset.p !== undefined) return tocarPour(b);
        if (b.dataset.marcador !== undefined) return verMarcador(b);
        if (b.dataset.foco !== undefined) return verFoco(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-log .linea', slide), { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: .4, stagger: .35, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        acciones: {
            menu: alternarMenu,
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: () => { cargarTextos(); },
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya piensas como quien desarrolla para todas las personas.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
