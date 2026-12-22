/* =========================================================
   OVA Interacción y estado · Familia Laboratorio de código
   (Backend, unidad 3). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-react-interaccion-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                        // 3 misiones (30 + 40 + 40) + 4 descubrimientos × 10
        descubrimientos: ['eventos', 'hooks', 'errores', 'votacion'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* =====================================================
       3.1 Los cuatro eventos (tocables)
       ===================================================== */
    const abiertosEv = new Set();
    function tocarEvento(boton) {
        boton.classList.add('abierto');
        abiertosEv.add(+boton.dataset.ev);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosEv.size === 4) preguntar('eventos');
    }

    /* =====================================================
       3.6 Los tres errores comunes (tocables)
       ===================================================== */
    const abiertosEr = new Set();
    function tocarError(boton) {
        boton.classList.add('abierto');
        abiertosEr.add(+boton.dataset.er);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosEr.size === 3) preguntar('errores');
    }

    /* =====================================================
       MISIÓN 3: diseño del SistemaVotacion
       ===================================================== */
    const sinTildes = s => normalizar(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
    const vacio = t => !t || !t.trim();
    function medirM3() {
        const estados = sinTildes($('[data-msg="estados"]').value).toLowerCase();
        const eventos = $('[data-msg="eventos"]').value.trim().toLowerCase();
        const nEstados = estados.split(/[,\n]+/).map(x => x.trim()).filter(Boolean).length;
        const nEventos = eventos.split(/[,\n]+/).map(x => x.trim()).filter(Boolean).length;
        return [
            { req: 'e1', ok: nEstados >= 3, em: nEstados ? `${Math.min(nEstados, 3)}/3` : '—', falta: 'nombrar al menos tres estados' },
            { req: 'e2', ok: /vot/.test(estados), em: /vot/.test(estados) ? 'sí' : '—', falta: 'incluir los votos en los estados' },
            { req: 'v1', ok: nEventos >= 1, em: nEventos ? `${nEventos}` : '—', falta: 'nombrar al menos un evento' },
            { req: 'v2', ok: !vacio(estados) && !vacio(eventos), em: !vacio(estados) && !vacio(eventos) ? '2/2' : '—', falta: 'llenar los dos campos' }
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
            const nueva = completarMision('m3', 'arquitecto', 40, boton);
            descubrir('votacion', boton);
            retro('m3', true, nueva ? '¡Misión cumplida! Ya tienes el diseño de tu sistema de votación. Cópialo y créalo con useState.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-react-interaccion-textos';
    function guardarTextos() {
        try { localStorage.setItem(CLAVE_TEXTO, JSON.stringify([$('[data-msg="estados"]').value, $('[data-msg="eventos"]').value])); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarTextos() {
        try {
            const [a, b] = JSON.parse(localStorage.getItem(CLAVE_TEXTO)) || ['', ''];
            $('[data-msg="estados"]').value = a || ''; $('[data-msg="eventos"]').value = b || '';
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu diseño.');
    }
    function copiarM3(boton) {
        const texto = `Estados: ${$('[data-msg="estados"]').value.trim()}\nEventos: ${$('[data-msg="eventos"]').value.trim()}`;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-msg="estados"]').select());
        else $('[data-msg="estados"]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-msg')) guardarTextos(); });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: piensa qué hace el usuario o cuándo debe correr el código.`;
    }

    /* =====================================================
       EVALUACIÓN: las 10 preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es el estado (state) en React?',
            opciones: ['Una base de datos', 'La memoria del componente que puede cambiar con el tiempo', 'Un archivo CSS', 'Una función'], correcta: 1,
            bien: 'El estado es información que puede cambiar y que, al cambiar, hace que React actualice la pantalla.',
            mal: 'El estado es la memoria del componente: datos que cambian y repintan la pantalla.', objetivo: 'o1' },
        { pregunta: '¿Qué evento se usa para detectar cuando el usuario hace clic en un botón?',
            opciones: ['onChange', 'onClick', 'onSubmit', 'onPress'], correcta: 1,
            bien: 'onClick es el evento que se dispara cuando el usuario hace clic en un elemento.',
            mal: 'El clic se detecta con onClick; onChange es para inputs y onSubmit para formularios.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la sintaxis correcta para usar useState?',
            opciones: ['useState(valor, setValor)', 'const [valor, setValor] = useState(0)', 'const valor = useState(0)', 'useState = [valor, setValor]'], correcta: 1,
            bien: 'useState devuelve un array con dos elementos: el valor actual y la función para actualizarlo.',
            mal: 'useState devuelve [valor, setValor]: usa destructuring para obtenerlos.', objetivo: 'o3' },
        { pregunta: '¿Qué pasa cuando cambias el estado con su función set, por ejemplo setContador?',
            opciones: ['Nada', 'React vuelve a renderizar el componente automáticamente', 'Se recarga toda la página', 'Se borra la memoria'], correcta: 1,
            bien: 'Cuando cambia el estado, React detecta el cambio y vuelve a renderizar el componente.',
            mal: 'Al cambiar el estado, React repinta solo el componente, sin recargar la página.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el error en este código? usuario.nombre = "Carlos" (donde usuario es estado)',
            opciones: ['No hay error', 'No puedes modificar el estado directamente, debes usar setUsuario', 'Falta un punto y coma', 'El nombre debe estar en mayúsculas'], correcta: 1,
            bien: 'Nunca modifiques el estado directamente: siempre usa la función set que te da useState.',
            mal: 'El estado solo se actualiza con su función set: setUsuario({ ...usuario, nombre: "Carlos" }).', objetivo: 'o5' },
        { pregunta: '¿Para qué sirve useEffect?',
            opciones: ['Para crear estilos CSS', 'Para ejecutar código en momentos específicos como cuando el componente aparece', 'Para crear componentes', 'Para validar formularios'], correcta: 1,
            bien: 'useEffect ejecuta código cuando el componente se monta, cuando cambian valores o cuando se desmonta.',
            mal: 'useEffect corre código en momentos específicos: al aparecer, al cambiar algo, al desaparecer.', objetivo: 'o4' },
        { pregunta: '¿Qué significa el array vacío [] en useEffect(() => {}, [])?',
            opciones: ['Que hay un error', 'Que se ejecuta solo una vez al inicio', 'Que se ejecuta infinitamente', 'Que nunca se ejecuta'], correcta: 1,
            bien: 'Un array vacío como dependencia hace que el efecto solo corra una vez, al montar el componente.',
            mal: '[] significa «sin dependencias»: el efecto corre una sola vez al inicio.', objetivo: 'o4' },
        { pregunta: '¿Cómo se crea un input controlado en React?',
            opciones: ['Solo con HTML normal', 'Usando value={estado} y onChange para actualizar el estado', 'Con CSS', 'No se puede hacer'], correcta: 1,
            bien: 'Un input controlado usa value para mostrar el estado y onChange para actualizarlo al escribir.',
            mal: 'El input controlado enlaza value={estado} con onChange que lo actualiza.', objetivo: 'o3' },
        { pregunta: '¿Cuál de estos datos DEBE estar en el estado?',
            opciones: ['El nombre de tu app (nunca cambia)', 'El número de likes de una publicación', 'Una constante como PI', 'El color del logo'], correcta: 1,
            bien: 'El número de likes cambia cuando el usuario interactúa: debe estar en el estado.',
            mal: 'Solo lo que cambia va en el estado: los likes sí, las constantes no.', objetivo: 'o1' },
        { pregunta: '¿Qué evento se usa para detectar cuando el usuario escribe en un input?',
            opciones: ['onClick', 'onChange', 'onWrite', 'onType'], correcta: 1,
            bien: 'onChange se dispara cada vez que el valor de un input cambia, es decir, cuando el usuario escribe.',
            mal: 'La escritura en un input se detecta con onChange.', objetivo: 'o2' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: el descubrimiento no llega por abrir,
       sino por responder bien la pregunta que aparece al final.
       ===================================================== */
    const COMPRUEBA = {
        eventos: { p: 'quieres contar las letras de un comentario mientras la persona escribe. ¿Qué evento usas?',
            o: ['<code>onClick</code>', '<code>onChange</code>', '<code>onSubmit</code>'], c: 1,
            bien: '<code>onChange</code> se dispara con cada cambio del texto.',
            mal: 'Ese evento llega con un clic o al enviar. Necesitas uno que ocurra con cada letra.' },
        hooks: { p: 'quieres pedir los datos cada vez que cambie <code>municipio</code>. ¿Qué lista usas?',
            o: ['<code>[]</code>', '<code>[municipio]</code>', 'Ninguna lista'], c: 1,
            bien: 'El efecto corre al aparecer el componente y cada vez que cambia <code>municipio</code>.',
            mal: '<code>[]</code> corre solo al inicio y sin lista corre en cada render. El efecto depende de un valor.' },
        errores: { p: '<code>usuario</code> tiene nombre y correo. ¿Cuál cambia el nombre sin perder el correo?',
            o: ['<code>usuario.nombre = \'Ana\'</code>', '<code>setUsuario({ nombre: \'Ana\' })</code>', '<code>setUsuario({ ...usuario, nombre: \'Ana\' })</code>'], c: 2,
            bien: '<code>...usuario</code> copia el correo y luego se cambia el nombre.',
            mal: 'Una de esas no repinta la pantalla y la otra borra el correo. Hay que copiar los demás datos.' }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), q = COMPRUEBA[id];
        if ($('.comprueba', caja)) return;
        caja.innerHTML = `<div class="m3-caso comprueba"><p>${I('circle-help')} <b>Comprueba:</b> ${q.p}</p>
            <div>${q.o.map((t, i) => `<button type="button" data-resp="${i}">${t}</button>`).join('')}</div><p class="explica"></p></div>`;
        if (MOVIMIENTO) registrar(gsap.from(caja.firstChild, { opacity: 0, y: 10, duration: .35 }));
    }
    function responder(boton) {
        const caso = boton.closest('.comprueba'), id = boton.closest('[data-comprueba]').dataset.comprueba, q = COMPRUEBA[id];
        if (caso.classList.contains('resuelto')) return;
        const ok = +boton.dataset.resp === q.c;
        $$('button', caso).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        caso.classList.toggle('resuelto', ok);
        $('.explica', caso).innerHTML = ok ? `${I('circle-check')} ${q.bien}` : `${I('circle-help')} ${q.mal} Inténtalo de nuevo.`;
        if (ok) descubrir(id, boton);
    }

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.resp !== undefined) return responder(b);
        if (b.dataset.ev !== undefined) return tocarEvento(b);
        if (b.dataset.er !== undefined) return tocarError(b);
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
        alIniciar: () => { cargarTextos(); preguntar('hooks'); },
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya piensas en estado, eventos y hooks como quien hace apps interactivas.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
