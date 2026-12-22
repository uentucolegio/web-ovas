/* =========================================================
   OVA Población, muestra y variables · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-poblacion-muestra-variables-v1',
        xpMax: 200,   // misiones 40 + 30 + 30 + 40 y seis descubrimientos de 10
        descubrimientos: ['conceptos', 'simbolos', 'situaciones', 'juego', 'trampa', 'escalas'],
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { $, $$, mezclar, descubrir, completarMision, retro } = ova;

    /* ---------- Preguntas de comprobación del contenido: [opción, ¿correcta?, retroalimentación] ---------- */
    const COMPRUEBA = {
        conceptos: { q: 'Una alcaldía de Córdoba tiene 2000 equipos y revisa 150 elegidos al azar. ¿Cuál es la muestra?', ops: [['Los 150 equipos revisados', true, '¡Bien! Es la parte de la población que se estudia.'], ['Los 2000 equipos', false, 'Esa es la población: todo lo que se quiere estudiar.'], ['Cada equipo revisado', false, 'Cada equipo es un individuo. La muestra es el grupo.']] },
        simbolos: { q: 'Promedias el tiempo de 100 peticiones elegidas al azar entre un millón. ¿Con qué símbolo lo escribes?', ops: [['x̄', true, '¡Bien! Es la media de una muestra: un estadístico.'], ['μ', false, 'μ es la media de la población completa, y aquí solo mediste 100 peticiones.'], ['s', false, 's es la desviación estándar de la muestra, no su media.']] },
        situaciones: { q: '¿En cuál caso conviene más una muestra que un censo?', ops: [['Un millón de registros diarios', true, '¡Bien! Revisarlos todos sería muy costoso: se eligen algunos al azar.'], ['Los 12 servidores de una oficina', false, 'Son pocos: puedes revisarlos todos y hacer un censo.'], ['Las notas de tu curso de 25 estudiantes', false, 'Es un grupo pequeño y ya tienes todos los datos: haces un censo.']] },
        trampa: { q: '¿Con cuál de estos datos sí tiene sentido calcular un promedio?', ops: [['Minutos de uso de una app', true, '¡Bien! Son cantidades: se pueden sumar y dividir.'], ['Números de cédula', false, 'Son etiquetas que identifican personas, no cantidades.'], ['Códigos postales', false, 'Son etiquetas de lugares, no cantidades.']] },
        escalas: { q: 'Un CPU pasó de 20 °C a 40 °C. ¿Qué puedes afirmar?', ops: [['Subió 20 grados', true, '¡Bien! En la escala de intervalo las distancias sí tienen sentido.'], ['Está el doble de caliente', false, 'El cero de los °C es convencional: las proporciones no son válidas.'], ['Solo que el orden cambió', false, 'Eso pasa en la ordinal. La de intervalo también mide distancias.']] }
    };

    /* ---------- Ayudas comunes de los OVAs de Estadística ---------- */
    // Al terminar de explorar aparece la pregunta de la lámina ([data-comprueba]):
    // el descubrimiento se gana al acertarla, no por abrir las fichas.
    function explorado(id, b) {
        const c = $(`[data-comprueba="${id}"]`), q = COMPRUEBA[id];
        if (!c || !q) return descubrir(id, b);
        if (!c.hidden) return;
        c.hidden = false;
        c.innerHTML = `<p><b>${q.q}</b></p><div>${mezclar(q.ops.map((o, i) => [o[0], i])).map(([t, i]) => `<button type="button" data-comprueba-op="${i}">${t}</button>`).join('')}</div><p class="retro" aria-live="polite" hidden></p>`;
        gsap.fromTo(c, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .4 });
        if (ova.MOVIL) c.scrollIntoView({ behavior: ova.MOVIMIENTO ? 'smooth' : 'auto', block: 'nearest' });
    }
    function responderComprueba(b) {
        const c = b.closest('[data-comprueba]'), id = c.dataset.comprueba, [, ok, texto] = COMPRUEBA[id].ops[+b.dataset.compruebaOp];
        const r = $('.retro', c), botones = $$('button', c);
        botones.forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.hidden = false; r.className = 'retro ' + (ok ? 'ok' : 'mal'); r.textContent = texto;
        if (!ok) return gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        c.classList.add('resuelto'); botones.forEach(x => { x.disabled = true; });
        descubrir(id, b);
    }
    // Explorar: los botones [data-ver] de un [data-explora] muestran su [data-ficha].
    // Al ver todas las fichas aparece la pregunta del descubrimiento que nombra data-explora.
    function ver(b) {
        const g = b.closest('[data-explora]'); if (!g) return false;
        $$('[data-ver]', g).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $$('[data-ficha]', g).forEach(f => { f.hidden = f.dataset.ficha !== b.dataset.ver; });
        const f = $(`[data-ficha="${b.dataset.ver}"]`, g);
        if (f) gsap.fromTo(f, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35 });
        b.classList.add('visto');
        if ($$('[data-ver]', g).every(x => x.classList.contains('visto'))) explorado(g.dataset.explora, b);
        return true;
    }

    /* ---------- Parámetro o estadístico ---------- */
    const SIMBOLOS = {
        poblacion: { titulo: 'Parámetro (población completa)', media: 'μ (mu)', desv: 'σ (sigma)', prop: 'P', ejemplo: 'Ejemplo: tiempo promedio de respuesta de todos los servidores de la empresa.' },
        muestra: { titulo: 'Estadístico (una muestra)', media: 'x̄ (x barra)', desv: 's', prop: 'p̂ (p sombrero)', ejemplo: 'Ejemplo: tiempo promedio de 100 peticiones elegidas al azar.' }
    };
    function cambiarSimbolos(b) {
        const s = SIMBOLOS[b.dataset.modo];
        $$('[data-conmutador="simbolos"] button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $('[data-simbolo-titulo]').textContent = s.titulo;
        ['media', 'desv', 'prop', 'ejemplo'].forEach(k => {
            const e = $(`[data-simbolo="${k}"]`); e.textContent = s[k];
            gsap.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .4 });
        });
        if (b.dataset.modo === 'muestra') explorado('simbolos', b);
    }

    /* ---------- Juego: clasifica la variable ---------- */
    const VARIABLES = [
        { nombre: 'Lenguaje de programación', cuant: false, otra: false, tipo: 'cualitativa nominal' },
        { nombre: 'Prioridad de tickets (P1 a P4)', cuant: false, otra: true, tipo: 'cualitativa ordinal' },
        { nombre: 'N.º de commits por día', cuant: true, otra: true, tipo: 'cuantitativa discreta' },
        { nombre: 'Duración de la sesión (minutos)', cuant: true, otra: false, tipo: 'cuantitativa continua' }
    ];
    const juego = { k: 0, paso: 1, aciertos: [] };
    function pintarJuego() {
        const v = VARIABLES[juego.k], ops = $('[data-juego-opciones]');
        $('[data-juego-variable]').textContent = v ? v.nombre : '¡Clasificaste las cuatro!';
        $$('[data-juego-marcador] span').forEach((s, i) => s.classList.toggle('ok', !!juego.aciertos[i]));
        if (!v) {
            $('[data-juego-pregunta]').textContent = 'Ya sabes hacerte las preguntas correctas ante cualquier variable.';
            ops.innerHTML = '<button type="button" data-juego="reiniciar">Jugar de nuevo</button>';
            return;
        }
        const preguntas = {
            1: ['¿Tiene sentido sumarla o promediarla?', [['si', 'Sí'], ['no', 'No']]],
            2: v.cuant ? ['¿Se cuenta o se mide?', [['si', 'Se cuenta (enteros)'], ['no', 'Se mide (decimales)']]]
                : ['¿Sus categorías tienen un orden?', [['si', 'Sí, hay orden'], ['no', 'No, no hay orden']]]
        };
        const [texto, botones] = preguntas[juego.paso];
        $('[data-juego-pregunta]').textContent = texto;
        ops.innerHTML = botones.map(([r, t]) => `<button type="button" data-juego="${r}">${t}</button>`).join('');
    }
    function responderJuego(b) {
        const r = b.dataset.juego, pista = $('[data-juego-pista]');
        if (r === 'reiniciar') { juego.k = 0; juego.paso = 1; juego.aciertos = []; pista.textContent = ''; return pintarJuego(); }
        if (r === 'siguiente') { juego.k++; juego.paso = 1; pista.textContent = ''; return pintarJuego(); }
        const v = VARIABLES[juego.k];
        const correcta = juego.paso === 1 ? (v.cuant ? 'si' : 'no') : (v.otra ? 'si' : 'no');
        if (r !== correcta) {
            pista.className = 'juego-pista mal';
            pista.textContent = juego.paso === 1
                ? `Piensa: ¿qué sería «el promedio» de ${v.nombre.toLowerCase()}?`
                : (v.cuant ? 'Contar da números enteros (0, 1, 2…); medir admite decimales.' : '¿Puedes decir que una categoría va antes que otra?');
            gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            return;
        }
        pista.className = 'juego-pista';
        if (juego.paso === 1) { juego.paso = 2; pista.textContent = v.cuant ? 'Correcto: es cuantitativa.' : 'Correcto: es cualitativa.'; return pintarJuego(); }
        juego.aciertos[juego.k] = true;
        pista.textContent = `¡Es ${v.tipo}!`;
        $('[data-juego-opciones]').innerHTML = '<button type="button" data-juego="siguiente">Siguiente variable →</button>';
        $$('[data-juego-marcador] span').forEach((s, i) => s.classList.toggle('ok', !!juego.aciertos[i]));
        if (juego.aciertos.filter(Boolean).length === VARIABLES.length) descubrir('juego', b);
    }

    /* ---------- Escalera de escalas: cada escalón enciende sus propiedades ---------- */
    const NIVEL = { nom: 1, ord: 2, int: 3, raz: 4 };
    function pintarPropiedades(b) {
        const n = NIVEL[b.dataset.ver];
        $$('[data-propiedades] span').forEach((s, i) => s.classList.toggle('si', i < n));
    }

    /* =====================================================
       EVALUACIÓN: las diez preguntas del OVA original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es la población en estadística?', opciones: ['El conjunto completo de todos los elementos que comparten una característica y se desea estudiar', 'Un grupo de personas que vive en una ciudad', 'Un subconjunto seleccionado para el análisis', 'Los datos numéricos de un estudio'], correcta: 0, bien: 'Exacto: no tiene que ser de personas; pueden ser registros, servidores o peticiones.', mal: 'Un subconjunto es la muestra; la población es el todo que se quiere estudiar.', objetivo: 'o1' },
        { pregunta: 'Una empresa revisa 300 de los 12 000 tickets de soporte del año. El valor 300 corresponde a:', opciones: ['El tamaño de la muestra (n)', 'El parámetro', 'El tamaño de la población (N)', 'El individuo'], correcta: 0, bien: 'Sí: los 300 tickets revisados son la muestra; los 12 000 son la población.', mal: 'Distingue lo que se revisa (una parte) de lo que existe en total.', objetivo: 'o1' },
        { pregunta: 'El tiempo de respuesta de un servidor en milisegundos es una variable:', opciones: ['Cuantitativa continua de razón', 'Cualitativa nominal', 'Cuantitativa discreta de intervalo', 'Cualitativa ordinal'], correcta: 0, bien: 'Correcto: se mide con decimales y 0 ms significa «sin demora».', mal: 'Pregúntate si se cuenta o se mide, y qué significa su cero.', objetivo: 'o5' },
        { pregunta: 'La variable «severidad de un bug (baja, media, alta, crítica)» es:', opciones: ['Cualitativa ordinal', 'Cuantitativa discreta', 'Cualitativa nominal', 'Cuantitativa continua'], correcta: 0, bien: 'Sí: son categorías con un orden claro, pero sin distancias iguales.', mal: 'Son categorías, no números. ¿Tienen orden?', objetivo: 'o3' },
        { pregunta: '¿Cuál de estas variables tiene escala de razón?', opciones: ['Número de descargas de la app', 'Temperatura del CPU en °C', 'Código de estado HTTP', 'Nivel de satisfacción (1 a 5)'], correcta: 0, bien: 'Correcto: 0 descargas es ausencia de descargas, y 200 son el doble de 100.', mal: 'Busca la variable cuyo cero signifique «nada».', objetivo: 'o4' },
        { pregunta: 'Si se analizan TODOS los registros de una base de datos, el estudio se llama:', opciones: ['Censo', 'Muestreo', 'Inferencia', 'Estimación'], correcta: 0, bien: 'Así es: estudiar la población completa es un censo.', mal: 'Muestreo es cuando se toma solo una parte.', objetivo: 'o1' },
        { pregunta: '¿Por qué no tiene sentido calcular el promedio de la variable «sistema operativo»?', opciones: ['Porque es una variable cualitativa nominal, sin orden ni valor numérico', 'Porque los sistemas operativos son muy diferentes', 'Porque solo hay pocos sistemas operativos', 'Porque su escala es de razón'], correcta: 0, bien: 'Correcto: en escala nominal solo se puede contar y hallar la moda.', mal: 'Piensa en qué operaciones permite cada escala.', objetivo: 'o4' },
        { pregunta: 'El símbolo μ representa:', opciones: ['La media de la población (parámetro)', 'La media de una muestra', 'La desviación estándar de la muestra', 'El tamaño de la muestra'], correcta: 0, bien: 'Sí: μ es la media poblacional; x̄ es la media de una muestra.', mal: 'Las letras griegas se usan para los parámetros de la población.', objetivo: 'o2' },
        { pregunta: 'El número de bugs reportados por semana es una variable:', opciones: ['Discreta, porque se obtiene contando enteros', 'Continua, porque puede ser muy grande', 'Cualitativa ordinal', 'Continua de razón'], correcta: 0, bien: 'Correcto: no existen 2,5 bugs; se cuentan.', mal: 'Que un número sea grande no lo vuelve continuo: ¿se cuenta o se mide?', objetivo: 'o3' },
        { pregunta: 'En la escala de intervalo, el cero:', opciones: ['Es un valor arbitrario o convencional', 'Significa ausencia total de la propiedad', 'No existe', 'Es siempre el valor mínimo posible'], correcta: 0, bien: 'Correcto: 0 °C no es ausencia de temperatura.', mal: 'Recuerda el ejemplo de la temperatura del CPU.', objetivo: 'o4' }
    ];

    function alClic(b) {
        if (b.dataset.compruebaOp) return responderComprueba(b);
        if (b.dataset.juego) return responderJuego(b);
        if (b.dataset.modo) return cambiarSimbolos(b);
        if (b.dataset.ver && ver(b) && NIVEL[b.dataset.ver]) pintarPropiedades(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.fromTo($$('.pizarra', slide), { rotation: -3, opacity: 0, scale: .9 }, { rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            trampa: b => {
                $$('[data-trampa]').forEach(e => { e.hidden = false; gsap.fromTo(e, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .45 }); });
                explorado('trampa', b);
            }
        },
        alClic,
        alIniciar: pintarJuego,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes qué estudias, sobre quiénes y con qué tipo de datos.' }
        }
    });
})();
