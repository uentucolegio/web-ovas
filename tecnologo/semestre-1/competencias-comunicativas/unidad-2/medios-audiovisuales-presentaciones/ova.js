/* =========================================================
   OVA Uso de medios audiovisuales en presentaciones · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   (misiones 1 y 3) y la evaluación. Aquí va solo lo propio de este
   OVA: los cinco descubrimientos del contenido y la misión 2
   (ordenar la secuencia cliente–servidor).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-medios-audiovisuales-presentaciones-v1',
        xpMax: 150,                                // misiones 30 + 40 + 30 y 5 descubrimientos de 10
        descubrimientos: ['funciones', 'principios', 'diseno', 'recursos', 'integracion'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar, estado, MOVIL } = ova;

    /* =====================================================
       PREGUNTA BREVE: aparece al terminar de explorar una lámina;
       el XP llega al acertar, con pista y reintento si se falla
       ===================================================== */
    function pregunta(ancla, q, alAcertar) {
        const caja = document.createElement('div');
        caja.className = 'm3-caso comprueba';
        caja.setAttribute('role', 'group');
        caja.setAttribute('aria-label', 'Pregunta breve');
        caja.setAttribute('aria-live', 'polite');
        ancla.after(caja);
        caja.innerHTML = `<p><b>Comprueba:</b> ${q.p}</p><div>${q.o.map(t => `<button type="button">${t}</button>`).join('')}</div><p class="retro"></p>`;
        const botones = $$('button', caja), r = $('.retro', caja);
        botones.forEach((b, i) => b.addEventListener('click', () => {
            if (caja.classList.contains('resuelto')) return;
            const ok = i === q.c;
            botones.forEach(x => x.classList.remove('mal'));
            b.classList.add(ok ? 'ok' : 'mal');
            r.className = 'retro ' + (ok ? 'ok' : 'mal');
            r.textContent = ok ? q.bien : q.mal;
            if (ok) { caja.classList.add('resuelto'); alAcertar(b); }
        }));
        if (MOVIL) caja.scrollIntoView({ behavior: 'auto', block: 'nearest' });
    }
    const COMPROBAR = {
        'funciones': { p: 'Pintas de rojo una sola barra del gráfico para que todos miren ahí. ¿Qué hace ese recurso por tu mensaje?',
          o: ['Sintetiza', 'Resalta', 'Conecta'], c: 1,
          bien: 'Correcto: lleva la mirada a un punto específico.',
          mal: 'Pista: no resumiste información ni diste un ejemplo. Guiaste la mirada hacia un punto.' },
        'principios': { p: 'Los nombres de las partes del diagrama están en una lista aparte, lejos del dibujo. ¿Qué principio incumple?',
          o: ['Coherencia', 'Señalización', 'Contigüidad'], c: 2,
          bien: 'Correcto: los nombres deben ir junto a la parte que explican.',
          mal: 'Pista: no sobra nada ni falta un color guía. El problema es la distancia entre lo que va junto.' },
        'diseno': { p: 'Tu lámina tiene dos párrafos y los lees completos. ¿Qué cambio la mejora más?',
          o: ['Dejar tres palabras clave y explicar el resto', 'Animar la entrada de cada párrafo', 'Reducir la letra para agregar una foto'], c: 0,
          bien: 'Correcto: la lámina apoya y tu voz explica.',
          mal: 'Pista: animar o reducir la letra deja el mismo exceso de texto en pantalla.' },
        'recursos': { p: 'Quieres comparar cuántos pedidos hubo en cada mes del año. ¿Qué recurso usas?',
          o: ['Una captura de la app', 'Un gráfico', 'Un video de la oficina'], c: 1,
          bien: 'Correcto: un gráfico deja ver la comparación y la tendencia.',
          mal: 'Pista: necesitas comparar cantidades, no mostrar una pantalla ni un movimiento.' },
        'integracion': { p: 'Frente a un gráfico dices: «Esta caída significa que la página tardaba demasiado en abrir». ¿Qué paso haces?',
          o: ['Nombrar', 'Interpretar', 'Conectar'], c: 1,
          bien: 'Correcto: explicas qué significa el dato.',
          mal: 'Pista: ya pasaste de señalar qué mirar, y todavía no llegas a la conclusión o la acción. Estás explicando el dato.' }
    };
    function comprobar(id, pieza) {
        const lamina = pieza.closest('section');
        if (estado.descubrimientos[id] || $('.comprueba', lamina)) return;
        pregunta(id === 'diseno' ? $('[data-retro="diseno"]') : $('.usos-grid', lamina), COMPROBAR[id], b => descubrir(id, b));
    }


    /* =====================================================
       CONTENIDO · 3.1 Qué hacen por tu mensaje
       ===================================================== */
    const FUNCIONES = [
        { t: 'Muestran', x: 'Procesos, pantallas, relaciones o datos que serían más difíciles de explicar solo con palabras.' },
        { t: 'Resaltan', x: 'La idea principal, ubicando la mirada en un punto, un contraste o una secuencia específica.' },
        { t: 'Sintetizan', x: 'Información extensa, para volverla más breve, legible y recordable.' },
        { t: 'Conectan', x: 'La teoría con ejemplos concretos del entorno profesional o académico.' }
    ];
    const funcionesVistas = new Set();
    function verFuncion(b) {
        const f = FUNCIONES[+b.dataset.funcion];
        $$('[data-funcion]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-funcion-capa]').textContent = `${funcionesVistas.size + (funcionesVistas.has(b.dataset.funcion) ? 0 : 1)} de 4 funciones exploradas`;
        $('[data-funcion-titulo]').textContent = f.t;
        $('[data-funcion-texto]').textContent = f.x;
        funcionesVistas.add(b.dataset.funcion);
        if (funcionesVistas.size === FUNCIONES.length) comprobar('funciones', b);
    }

    /* =====================================================
       CONTENIDO · 3.2 Principios del diseño visual
       ===================================================== */
    const PRINCIPIOS = [
        { t: 'Coherencia', x: 'Elimina adornos, texto o sonidos que no aportan comprensión.' },
        { t: 'Simplicidad', x: 'Reduce el contenido a ideas clave, palabras guía y visuales limpios.' },
        { t: 'Señalización', x: 'Usa color, tamaño o disposición para indicar qué debe mirar primero la audiencia.' },
        { t: 'Contigüidad', x: 'Coloca juntos los elementos relacionados para evitar búsquedas innecesarias.' }
    ];
    const prinVistos = new Set();
    function verPrincipio(b) {
        const p = PRINCIPIOS[+b.dataset.prin];
        $$('[data-prin]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-prin-capa]').textContent = `${prinVistos.size + (prinVistos.has(b.dataset.prin) ? 0 : 1)} de 4 principios explorados`;
        $('[data-prin-titulo]').textContent = p.t;
        $('[data-prin-texto]').textContent = p.x;
        prinVistos.add(b.dataset.prin);
        if (prinVistos.size === PRINCIPIOS.length) comprobar('principios', b);
    }

    /* =====================================================
       CONTENIDO · 3.3 Diseño efectivo de diapositivas
       ===================================================== */
    const DISENO = [
        'Usa palabras clave en lugar de párrafos extensos: la diapositiva apoya, el discurso explica.',
        'Mantén pocas ideas por diapositiva: una idea por lámina es más fácil de seguir.',
        'Selecciona tipografías legibles y con contraste suficiente para leerse a distancia.',
        'Integra imágenes o gráficos que expliquen, no que decoren.',
        'Saturar la diapositiva con texto y detalles secundarios obliga a la audiencia a leer en vez de escuchar.',
        'Demasiados colores, efectos o animaciones compiten con tu mensaje.',
        'Imágenes poco relacionadas con el tema distraen y debilitan la explicación.',
        'Convertir la pantalla en un guion para leer rompe la conexión: para eso mejor mandar el documento.'
    ];
    const disenoVistos = new Set();
    function verDiseno(b) {
        const i = +b.dataset.diseno, buena = i < 4;
        b.classList.add('vista');
        retro('diseno', buena, `${I(buena ? 'check' : 'ban')} ${buena ? 'Buena práctica: ' : 'Error común: '}${DISENO[i]}`);
        disenoVistos.add(b.dataset.diseno);
        if (disenoVistos.size === DISENO.length) comprobar('diseno', b);
    }

    /* =====================================================
       CONTENIDO · 3.4 Uso estratégico de recursos
       ===================================================== */
    const RECURSOS = [
        { t: 'Imágenes o capturas', x: 'Sirven para mostrar interfaces, estados de una aplicación, flujos o evidencias visuales.' },
        { t: 'Gráficos y diagramas', x: 'Ayudan a explicar tendencias, comparaciones, arquitectura o relaciones entre componentes.' },
        { t: 'Videos o animaciones', x: 'Conviene usarlos cuando el movimiento o la demostración agregan comprensión real.' }
    ];
    const recVistos = new Set();
    function verRecurso(b) {
        const r = RECURSOS[+b.dataset.rec];
        $$('[data-rec]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-rec-capa]').textContent = `${recVistos.size + (recVistos.has(b.dataset.rec) ? 0 : 1)} de 3 recursos explorados`;
        $('[data-rec-titulo]').textContent = r.t;
        $('[data-rec-texto]').textContent = r.x;
        recVistos.add(b.dataset.rec);
        if (recVistos.size === RECURSOS.length) comprobar('recursos', b);
    }

    /* =====================================================
       CONTENIDO · 3.5 Integración discurso + visuales
       ===================================================== */
    const INTEGRACION = [
        { t: 'Nombra', x: 'Explica qué debe mirar la audiencia antes de profundizar.' },
        { t: 'Interpreta', x: 'Aclara qué significa el dato, la imagen o el diagrama.' },
        { t: 'Conecta', x: 'Relaciona el apoyo visual con la conclusión o acción que buscas provocar.' }
    ];
    const integVistos = new Set();
    function verIntegracion(b) {
        const i = INTEGRACION[+b.dataset.integ];
        $$('[data-integ]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-integ-capa]').textContent = `${integVistos.size + (integVistos.has(b.dataset.integ) ? 0 : 1)} de 3 pasos explorados`;
        $('[data-integ-titulo]').textContent = i.t;
        $('[data-integ-texto]').textContent = i.x;
        integVistos.add(b.dataset.integ);
        if (integVistos.size === INTEGRACION.length) comprobar('integracion', b);
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: secuencia cliente–servidor
       ===================================================== */
    const ORDEN = ['url', 'request', 'server', 'response', 'render'];
    let posicion = 0;
    function tocarPaso(b) {
        if (estado.misiones.m2) return;
        if (b.dataset.paso === ORDEN[posicion]) {
            b.classList.add('usada');
            const hueco = $(`[data-hueco="${posicion}"]`);
            hueco.innerHTML = `<b>${b.querySelector('b').textContent}</b>`; hueco.classList.add('lleno');
            registrar(gsap.fromTo(hueco, { scale: .9, opacity: .4 }, { scale: 1, opacity: 1, duration: .35 }));
            posicion++;
            if (posicion === ORDEN.length) {
                completarMision('m2', 'guionista', 40, b);
                retro('m2', true, '¡Misión completada! URL → solicitud HTTP → procesamiento → respuesta → página renderizada: cinco diapositivas, una idea por lámina.');
            } else retro('m2', true, `Vas bien: ${posicion} de ${ORDEN.length} bloques ubicados.`);
        } else {
            const hueco = $(`[data-hueco="${posicion}"]`);
            hueco.classList.add('mal'); setTimeout(() => hueco.classList.remove('mal'), 700);
            registrar(gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }));
            retro('m2', false, 'Ese bloque no va ahí. Piensa en el orden del viaje: ¿qué pasa primero cuando escribes la dirección?');
        }
    }
    function reiniciarSecuencia() {
        if (estado.misiones.m2) return retro('m2', true, 'Ya completaste esta misión: URL → solicitud → procesamiento → respuesta → renderizado.');
        posicion = 0;
        $$('[data-paso]').forEach(x => x.classList.remove('usada'));
        $$('[data-hueco]').forEach(h => { h.textContent = '?'; h.classList.remove('lleno', 'mal'); });
        retro('m2', true, 'Lista limpia: intenta ordenar de nuevo.');
    }

    /* =====================================================
       EVALUACIÓN: 5 preguntas del formato anterior
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es la función principal de los medios audiovisuales en una presentación?',
          opciones: ['Reemplazar al expositor', 'Llenar el tiempo de la presentación', 'Apoyar y reforzar el mensaje del expositor', 'Mostrar toda la información posible'],
          correcta: 2, bien: '¡Correcto! Refuerzan tu mensaje sin desplazarte del centro.', mal: 'Pista: el recurso acompaña al expositor, no lo sustituye ni lo abruma.', objetivo: 'o3' },
        { pregunta: 'Según los principios de diseño, ¿qué se debe evitar en una diapositiva?',
          opciones: ['Uso de imágenes', 'Información innecesaria o excesiva', 'Uso de palabras clave', 'Tipografía legible'],
          correcta: 1, bien: 'Exacto: lo que no aporta comprensión, se elimina.', mal: 'Pista: imágenes, palabras clave y buena tipografía sí ayudan.', objetivo: 'o4' },
        { pregunta: '¿Cuál es una buena práctica al diseñar diapositivas?',
          opciones: ['Incluir párrafos largos', 'Leer todo el contenido', 'Utilizar palabras clave y elementos visuales', 'Usar muchas animaciones'],
          correcta: 2, bien: '¡Bien! Palabras clave + visuales que explican.', mal: 'Pista: los párrafos largos y las animaciones en exceso son errores comunes.', objetivo: 'o1' },
        { pregunta: '¿Qué principio indica que se deben eliminar elementos que no aportan al mensaje?',
          opciones: ['Principio de señalización', 'Principio de coherencia', 'Principio de contigüidad', 'Principio de repetición'],
          correcta: 1, bien: 'Exacto: coherencia = eliminar adornos, texto o sonidos que no aportan comprensión.', mal: 'Pista: señalización guía la mirada; contigüidad junta lo relacionado.', objetivo: 'o2' },
        { pregunta: 'En una presentación de software, ¿cuál es el uso más adecuado de los medios audiovisuales?',
          opciones: ['Mostrar solo texto técnico', 'Leer las diapositivas completas', 'Utilizar imágenes, prototipos o gráficos para explicar el proyecto', 'Usar muchas diapositivas sin explicación'],
          correcta: 2, bien: '¡Correcto! Un prototipo o un gráfico comunican mejor el valor del proyecto que el texto técnico.', mal: 'Pista: mostrar cómo funciona convence más que describir cómo funciona.', objetivo: 'o5' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.funcion !== undefined) return verFuncion(b);
        if (b.dataset.prin !== undefined) return verPrincipio(b);
        if (b.dataset.diseno !== undefined) return verDiseno(b);
        if (b.dataset.rec !== undefined) return verRecurso(b);
        if (b.dataset.integ !== undefined) return verIntegracion(b);
        if (b.dataset.paso !== undefined) return tocarPaso(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: { 'secuencia-reiniciar': reiniciarSecuencia },
        alClic,
        alIniciar: () => {
            if (estado.misiones.m2) {
                $$('[data-paso]').forEach(x => x.classList.add('usada'));
                $$('[data-hueco]').forEach((h, i) => {
                    h.innerHTML = `<b>${['El usuario escribe una URL y presiona Enter', 'El navegador envía la solicitud HTTP', 'El servidor procesa la petición', 'El servidor devuelve la respuesta', 'La página aparece en pantalla'][i]}</b>`;
                    h.classList.add('lleno');
                });
            }
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Tus diapositivas ya apoyan el mensaje en vez de competir con él.' }
        }
    });
})();
