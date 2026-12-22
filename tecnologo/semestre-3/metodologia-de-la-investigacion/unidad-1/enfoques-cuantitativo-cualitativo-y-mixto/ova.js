/* =========================================================
   OVA Enfoques cuantitativo, cualitativo y mixto · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión 1 (por casos)
   y la evaluación. Aquí va solo lo propio de este OVA: los seis
   descubrimientos, la misión 2 (dos preguntas) y la misión 3
   (Avance 2 de la bitácora).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-enfoques-cuantitativo-cualitativo-y-mixto-v1',
        xpMax: 150,                                // misiones 20 + 30 + 40 y 6 descubrimientos de 10
        descubrimientos: ['lentes', 'cuanti', 'cinco', 'aristoteles', 'disenos', 'decidir'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-enfoques-cuantitativo-cualitativo-y-mixto-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] || '').trim();

    async function copiar(texto, idRetro) {
        try { await navigator.clipboard.writeText(texto); }
        catch {
            const t = document.createElement('textarea');
            t.value = texto; document.body.appendChild(t); t.select();
            try { document.execCommand('copy'); } catch { /* sin portapapeles */ }
            t.remove();
        }
        retro(idRetro, true, `${I('copy')} Texto copiado. Pégalo en tu bitácora o en el aula virtual.`);
    }

    /* Historia por pasos (Proyecto Aristóteles) */
    let pasoHistoria = 0;
    function avanzarHistoria(b) {
        const pasos = $$('[data-paso]');
        if (pasoHistoria >= pasos.length - 1) { pasoHistoria = 0; pasos.forEach((p, i) => { p.hidden = i > 0; }); }
        else {
            pasoHistoria++;
            const p = pasos[pasoHistoria]; p.hidden = false;
            registrar(gsap.fromTo(p, { y: -40, rotation: -6, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: .5, ease: 'back.out(1.6)', clearProps: 'transform' }));
            if (pasoHistoria === pasos.length - 1) preguntar('aristoteles');
        }
        $('[data-historia-cuenta]').textContent = `Paso ${pasoHistoria + 1} de ${pasos.length}`;
        b.innerHTML = pasoHistoria === pasos.length - 1 ? `${I('rotate-ccw')} Ver de nuevo` : `${I('play')} Siguiente paso`;
    }

    /* =====================================================
       COMPROBACIÓN BREVE: aparece al terminar de explorar una
       lámina y da el descubrimiento cuando se responde bien.
       p: pregunta · o: opciones · ok: posición de la correcta
       ===================================================== */
    const COMPRUEBA = {
        lentes: { p: '¿cuál de estas preguntas necesita la lente cualitativa?',
            o: ['¿Cuántos hogares de Lorica tienen internet?', '¿Por qué algunas familias de Lorica no usan internet?', '¿Qué porcentaje de Lorica tiene celular?'], ok: 1,
            bien: '¡Exacto! Busca razones, y esas se descubren conversando y observando.', mal: 'Pista: dos de las preguntas se responden con una cifra. Busca la otra.' },
        cuanti: { p: 'ya tienes la pregunta y la hipótesis. ¿Qué sigue antes de recoger los datos?',
            o: ['Escribir las conclusiones', 'Comparar los promedios', 'Definir el diseño y la muestra'], ok: 2,
            bien: '¡Exacto! Antes de medir decides cómo y a quiénes vas a medir.', mal: 'Pista: el proceso es secuencial. Mira qué paso está justo antes de «Recolección».' },
        aristoteles: { p: '¿por qué este estudio es mixto?',
            o: ['Porque combinó datos de encuestas con entrevistas', 'Porque estudió 180 equipos', 'Porque midió líneas de código'], ok: 0,
            bien: '¡Exacto! Unió números y voces para responder la misma pregunta.', mal: 'Pista: mixto no depende del tamaño. Vuelve al paso 3: ¿qué dos tipos de datos unieron?' },
        decidir: { p: '«¿Cuánto tarda un pago y qué opinan los socios de la demora?» ¿Qué enfoque conviene?',
            o: ['Cuantitativo', 'Mixto', 'Cualitativo'], ok: 1,
            bien: '¡Exacto! Pide una cifra (cuánto tarda) y también opiniones: necesita los dos enfoques.', mal: 'Pista: son dos preguntas en una. ¿Las dos se responden con números?' }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (caja.childElementCount) return;               // ya está en la lámina
        caja.innerHTML = `<div class="m3-caso"><p>${I('circle-help')} <b>Compruébalo:</b> ${c.p}</p><div>${c.o.map((t, i) =>
            `<button type="button" data-cp="${i}">${t}</button>`).join('')}</div><p class="retro" data-retro="cp-${id}" aria-live="polite"></p></div>`;
        gsap.fromTo(caja, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .4, clearProps: 'transform,opacity' });
    }
    function responder(b) {
        const id = b.closest('[data-comprueba]').dataset.comprueba, c = COMPRUEBA[id], caso = b.closest('.m3-caso');
        if (caso.classList.contains('resuelto')) return;
        const ok = +b.dataset.cp === c.ok;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal'); caso.classList.toggle('resuelto', ok);
        retro(`cp-${id}`, ok, ok ? c.bien : c.mal);
        if (ok) descubrir(id, b);
    }

    /* =====================================================
       CONTENIDO · 3.1 Dos lentes
       ===================================================== */
    const LENTES = [
        { capa: 'Lente cuantitativa · ¿cuánto?', titulo: '44,7 % de los hogares de Córdoba tenía internet',
          texto: 'Es la cifra de 2023; en todo el país fue 63,9 % (DANE, 2024). Con números mides la brecha, la comparas entre departamentos y la sigues año tras año.',
          pregunta: 'Pregunta típica: ¿qué porcentaje de los hogares rurales de Córdoba se conecta a internet?', barras: true },
        { capa: 'Lente cualitativa · ¿por qué?', titulo: '¿Qué hay detrás de ese número?',
          texto: 'En 2021, el 31,8 % de quienes no usaron internet dijo que la razón principal era no saber usarlo (DANE, 2022). Pero ¿qué significa eso para una familia rural? Solo conversando y observando lo descubres.',
          pregunta: 'Pregunta típica: ¿cómo viven las familias rurales de Córdoba la falta de conexión?', barras: false }
    ];
    const lentesVistas = new Set();
    function verLente(b) {
        const l = LENTES[+b.dataset.lente];
        $$('[data-lente]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-lente-capa]').textContent = l.capa;
        $('[data-lente-titulo]').textContent = l.titulo;
        $('[data-lente-texto]').textContent = l.texto;
        const barras = $('[data-barras]'); barras.hidden = !l.barras;
        if (l.barras) registrar(gsap.fromTo($$('i', barras), { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left', duration: .8, stagger: .15, ease: 'power2.out' }));
        const p = $('[data-lente-pregunta]'); p.hidden = false; p.innerHTML = `${I('circle-help')} ${l.pregunta}`;
        lentesVistas.add(b.dataset.lente);
        if (lentesVistas.size === LENTES.length) preguntar('lentes');
    }

    /* =====================================================
       CONTENIDO · 3.2 El camino cuantitativo
       ===================================================== */
    const PASOS_CUANTI = [
        { t: 'Una pregunta delimitada y medible', e: '¿cuánto tarda registrar una entrega de leche con una app y con el cuaderno?' },
        { t: 'Lo que esperas y lo que vas a medir', e: 'con la app el registro tarda menos. Variable: tiempo de registro, en segundos.' },
        { t: 'Cómo y a quiénes vas a medir', e: 'cronometrar 100 entregas con cada método, en días parecidos.' },
        { t: 'Aplicar el mismo instrumento a todos', e: 'una planilla de tiempos durante dos semanas de acopio.' },
        { t: 'Tablas, promedios y comparaciones', e: 'comparar el tiempo promedio con cuaderno y con app.' },
        { t: 'Responder la pregunta y generalizar', e: 'decidir, con los números, si la app ahorra tiempo en todo el acopio.' }
    ];
    let pasoCuanti = 0;
    function pintarCuanti() {
        const p = PASOS_CUANTI[pasoCuanti];
        $$('[data-cuanti] li').forEach((li, i) => { li.classList.toggle('activo', i === pasoCuanti); li.classList.toggle('hecho', i < pasoCuanti); });
        $('[data-cuanti-capa]').textContent = `Paso ${pasoCuanti + 1} de ${PASOS_CUANTI.length}`;
        $('[data-cuanti-titulo]').textContent = p.t;
        $('[data-cuanti-ejemplo]').innerHTML = `${I('smartphone')} Ejemplo: ${p.e}`;
    }
    function siguienteCuanti(b) {
        pasoCuanti = (pasoCuanti + 1) % PASOS_CUANTI.length;
        pintarCuanti();
        if (pasoCuanti === PASOS_CUANTI.length - 1) {
            const n = $('[data-stack]'); n.hidden = false;
            registrar(gsap.fromTo(n, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .5 }));
            preguntar('cuanti');
        }
    }

    /* =====================================================
       CONTENIDO · 3.3 ¿Cuántos usuarios necesito? (Nielsen y Landauer)
       Problemas encontrados = 1 − (1 − L)^n, con L = 31 % por usuario.
       ===================================================== */
    function pintarUsuarios(origen) {
        const n = +$('[data-usuarios]').value;
        const pct = Math.round((1 - Math.pow(1 - 0.31, n)) * 100);
        $('[data-usuarios-out]').textContent = n;
        $('[data-personas]').innerHTML = Array.from({ length: 15 }, (_, i) => `<span class="${i < n ? 'si' : ''}">${I('user-round')}</span>`).join('');
        $('[data-medidor]').style.width = pct + '%';
        let msg = `Con ${n} usuario${n > 1 ? 's' : ''} encuentras cerca del <b>${pct} %</b> de los problemas de la interfaz.`;
        if (n === 5) msg += ' ¡Ese es el punto dulce! Con 5 ya ves casi todo lo importante.';
        else if (n > 5) msg += ' Cada usuario extra aporta menos: conviene corregir y hacer otra ronda con 5.';
        $('[data-usuarios-resultado]').innerHTML = msg;
        if (n >= 5 && origen) descubrir('cinco', origen);
    }

    /* =====================================================
       CONTENIDO · 3.5 Tres diseños mixtos
       ===================================================== */
    const POR_QUE_DISENO = {
        a: '¡Bien! Explicativo secuencial: primero los números, luego las entrevistas explican por qué.',
        b: '¡Bien! Exploratorio secuencial: primero se escucha a las personas y con eso se arma la encuesta.',
        c: '¡Bien! Convergente: las dos fases van al mismo tiempo y se comparan al final.'
    };
    function clasificar(b) {
        const caso = b.closest('.m3-caso'); if (caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        if (b.dataset.tipo === caso.dataset.correcta) {
            b.classList.add('ok'); caso.classList.add('resuelto');
            retro('clasifica', true, POR_QUE_DISENO[b.dataset.tipo]);
        } else {
            b.classList.add('mal');
            retro('clasifica', false, 'Pista: fíjate en qué va primero, los números o las voces, o si van al mismo tiempo.');
        }
        const grupo = $('[data-clasifica]');
        if ($$('.m3-caso.resuelto', grupo).length === $$('.m3-caso', grupo).length) descubrir('disenos', b);
    }

    /* =====================================================
       CONTENIDO · 3.6 ¿Qué enfoque elijo?
       ===================================================== */
    const ARBOL = [
        'Pide un porcentaje: se responde contando. Encuesta a los socios y análisis estadístico.',
        'Busca sentimientos y experiencias: se responde conversando. Entrevistas y observación.',
        'Pide una cifra («¿cuántos?») y una razón («¿por qué?»): conviene combinar los dos enfoques.'
    ];
    const preguntasVistas = new Set();
    function verPregunta(b) {
        const k = +b.dataset.pregunta;
        $$('[data-pregunta]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $$('[data-rama]').forEach(r => r.classList.toggle('activa', +r.dataset.rama === k));
        const t = $('[data-arbol-texto]'); t.hidden = false; t.innerHTML = `${I('route')} ${ARBOL[k]}`;
        preguntasVistas.add(k);
        if (preguntasVistas.size === ARBOL.length) preguntar('decidir');
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: tus dos preguntas
       ===================================================== */
    const MEDIBLE = /(cu[aá]nt[oa]s?|porcentaje|proporci[oó]n|promedio|frecuencia|relaci[oó]n|n[uú]mero|tiempo|cantidad|qu[eé] tanto|nivel|tasa|medir|mide)/i;
    const COMPRENDER = /(c[oó]mo|por qu[eé]|qu[eé] significa|experiencia|perciben|viven|opinan|sienten|piensan|razones|motivos|qu[eé] esperan|qu[eé] dificultades)/i;
    const esPregunta = s => /\?\s*$/.test(s);
    function revisarM2() {
        const q1 = valor('m2_cuanti'), q2 = valor('m2_cuali'), eleccion = textos.m2_eleccion || '';
        return [
            ['La pregunta cuantitativa mide o cuenta algo (cuánto, porcentaje, relación…)', palabras(q1) >= 6 && MEDIBLE.test(q1) && esPregunta(q1)],
            ['La pregunta cualitativa busca comprender (cómo, por qué, qué significa…)', palabras(q2) >= 6 && COMPRENDER.test(q2) && esPregunta(q2)],
            ['Decidiste cuál aporta más para diseñar el software', eleccion === 'ambas']
        ];
    }
    const RETRO_ELECCION = {
        cuanti: 'Los números te dirán cuánto y, más adelante, si la solución funcionó; pero no te dicen qué necesita el usuario. ¿Y si las combinas?',
        cuali: 'Las conversaciones revelan requisitos, como la necesidad de un comprobante; pero sin números no sabrás si la solución funcionó. ¿Y si las combinas?',
        ambas: '¡Exacto! La cualitativa revela requisitos y la cuantitativa permite medir después si la solución funcionó.'
    };
    function pintarM2(origen) {
        const lista = revisarM2();
        $('[data-chequeo-m2]').innerHTML = lista.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
        $$('[data-m2]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.m2 === textos.m2_eleccion)));
        if (lista.every(([, ok]) => ok) && completarMision('m2', 'pregunton', 30, origen || $('[data-chequeo-m2]')))
            retro('m2', true, '¡Misión completada! Tus dos preguntas miran el mismo problema desde lentes distintas.');
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: Avance 2 de la bitácora
       ===================================================== */
    const ENFOQUES = [['cuanti', 'Cuantitativo'], ['cuali', 'Cualitativo'], ['mixto', 'Mixto']];
    function construirMatriz() {
        $('[data-matriz-enfoques]').innerHTML = ENFOQUES.map(([k, n]) => `<tr><th scope="row">${n}</th>
            <td><textarea data-b="q_${k}" rows="2" aria-label="${n}: pregunta posible" placeholder="Pregunta…"></textarea></td>
            <td><textarea data-b="d_${k}" rows="2" aria-label="${n}: datos que recogería" placeholder="Datos…"></textarea></td>
            <td><textarea data-b="f_${k}" rows="2" aria-label="${n}: fuente o participantes" placeholder="Fuente…"></textarea></td>
            <td><select data-b="v_${k}" aria-label="${n}: viabilidad"><option value="">—</option><option>Alta</option><option>Media</option><option>Baja</option></select></td></tr>`).join('');
    }
    function revisarBitacora() {
        const just = valor('justificacion');
        const criterios = [/pregunta/i, /acceso|acceder/i, /tiempo/i].filter(r => r.test(just)).length;
        return [
            ['Matriz: una pregunta en cada enfoque', ENFOQUES.every(([k]) => palabras(valor('q_' + k)) >= 5)],
            ['Matriz: datos y fuente en cada enfoque', ENFOQUES.every(([k]) => palabras(valor('d_' + k)) >= 2 && palabras(valor('f_' + k)) >= 2)],
            ['Matriz: viabilidad en cada enfoque', ENFOQUES.every(([k]) => !!valor('v_' + k))],
            ['Elegiste el orden de las fases del diseño mixto', !!valor('orden')],
            ['Elegiste tu enfoque tentativo', !!valor('enfoque')],
            ['Tu justificación tiene 60 palabras o más', palabras(just) >= 60],
            ['La justificación habla de al menos dos: la pregunta, el acceso a los datos o el tiempo', criterios >= 2]
        ];
    }
    function pintarChequeo(origen) {
        const lista = revisarBitacora();
        $('[data-chequeo]').innerHTML = lista.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
        if (lista.every(([, ok]) => ok) && completarMision('m3', 'estratega', 40, origen || $('[data-chequeo]')))
            retro('m3', true, '¡Avance 2 listo! Copia el texto y entrégalo en el aula virtual.');
    }
    function textoBitacora() {
        const filas = ENFOQUES.map(([k, n]) => `${n}\n  Pregunta: ${valor('q_' + k)}\n  Datos: ${valor('d_' + k)}\n  Fuente o participantes: ${valor('f_' + k)}\n  Viabilidad: ${valor('v_' + k)}`).join('\n');
        return `AVANCE 2 · ENFOQUE DE INVESTIGACIÓN\n\nMatriz de análisis de enfoques\n${filas}\n\nOrden del diseño mixto: ${valor('orden')}\nEnfoque tentativo: ${valor('enfoque')}\n\nJustificación:\n${valor('justificacion')}`;
    }

    function restaurarCampos() {
        $$('[data-b]').forEach(el => { if (textos[el.dataset.b] !== undefined) el.value = textos[el.dataset.b]; });
    }
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el.matches('[data-b]')) return;
        textos[el.dataset.b] = el.value; guardarTextos();
        if (el.dataset.b.startsWith('m2_')) pintarM2(el); else pintarChequeo(el);
    });
    document.addEventListener('change', e => { if (e.target.matches('select[data-b]')) e.target.dispatchEvent(new Event('input', { bubbles: true })); });

    /* =====================================================
       EVALUACIÓN: 8 preguntas, dos por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué tipo de datos recoge sobre todo el enfoque cualitativo?',
          opciones: ['Porcentajes y promedios', 'Testimonios, observaciones y notas de campo', 'Tiempos medidos con cronómetro', 'Resultados de pruebas estadísticas'],
          correcta: 1, bien: 'Exacto: trabaja con palabras, imágenes y observaciones para comprender.', mal: 'Pista: el enfoque cualitativo busca significados, no cifras.', objetivo: 'o1' },
        { pregunta: '¿Por qué se dice que el proceso cualitativo es circular?',
          opciones: ['Porque siempre termina donde empezó', 'Porque recoge datos, los interpreta y vuelve al campo para profundizar', 'Porque repite la misma encuesta varias veces', 'Porque no tiene un orden'],
          correcta: 1, bien: '¡Bien! Ir y volver al campo permite profundizar en lo que se va descubriendo.', mal: 'Pista: piensa en «observar, interpretar y volver al campo».', objetivo: 'o1' },
        { pregunta: '«¿Existe relación entre la velocidad de carga de una página y la tasa de compra?» ¿Qué enfoque le corresponde?',
          opciones: ['Cuantitativo', 'Cualitativo', 'Ninguno, no se puede investigar', 'Cualquiera da igual'],
          correcta: 0, bien: 'Correcto: busca una relación entre dos variables que se pueden medir.', mal: 'Pista: velocidad y tasa de compra son números.', objetivo: 'o2' },
        { pregunta: '«¿Cómo viven los adultos mayores el uso de la banca móvil?» ¿Qué enfoque le corresponde?',
          opciones: ['Cuantitativo', 'Cualitativo', 'Experimental', 'Ninguno'],
          correcta: 1, bien: '¡Bien! Busca comprender una experiencia desde quienes la viven.', mal: 'Pista: «cómo lo viven» pide escuchar a las personas.', objetivo: 'o2' },
        { pregunta: 'Para encontrar los problemas de una app, se observa a 5 usuarios mientras la usan y se escucha lo que dicen. ¿Qué enfoque es?',
          opciones: ['Cuantitativo, porque son 5 personas', 'Cualitativo: una prueba de usabilidad en profundidad', 'Mixto, porque hay usuarios', 'No es investigación'],
          correcta: 1, bien: 'Exacto: es una prueba cualitativa; con pocos usuarios se descubre la mayoría de los problemas.', mal: 'Pista: el número de personas no define el enfoque; importa si se mide o se comprende.', objetivo: 'o3' },
        { pregunta: 'Google estudió 180 equipos combinando datos de encuestas con cientos de entrevistas. ¿Qué enfoque usó?',
          opciones: ['Cuantitativo', 'Cualitativo', 'Mixto', 'Ninguno: fue una opinión de los jefes'],
          correcta: 2, bien: '¡Correcto! Integró números y voces para responder una sola pregunta.', mal: 'Pista: usó encuestas y también entrevistas.', objetivo: 'o3' },
        { pregunta: '¿Cuál es el criterio principal para elegir el enfoque de una investigación?',
          opciones: ['El que parezca más serio', 'La pregunta que se quiere responder', 'El que use más estadística', 'El que pida el docente sin importar el tema'],
          correcta: 1, bien: 'Exacto: el enfoque se elige por la pregunta.', mal: 'Pista: ningún enfoque es mejor que otro en abstracto.', objetivo: 'o4' },
        { pregunta: 'Tienes dos semanas y acceso a solo 6 personas de la organización. ¿Qué es más viable?',
          opciones: ['Una encuesta para hacer estadística con esas 6 personas', 'Entrevistas en profundidad a las 6 personas', 'Un experimento con grupo de control', 'No investigar'],
          correcta: 1, bien: '¡Bien! Con pocas personas y poco tiempo, unas buenas entrevistas aportan más que una estadística débil.', mal: 'Pista: revisa los criterios prácticos: acceso, tiempo y habilidades.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.cp !== undefined) return responder(b);
        if (b.dataset.lente !== undefined) return verLente(b);
        if (b.dataset.tipo !== undefined) return clasificar(b);
        if (b.dataset.pregunta !== undefined) return verPregunta(b);
        if (b.dataset.m2 !== undefined) {
            textos.m2_eleccion = b.dataset.m2; guardarTextos();
            if (!estado.misiones.m2) retro('m2', b.dataset.m2 === 'ambas', RETRO_ELECCION[b.dataset.m2]);
            pintarM2(b);
        }
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            historia: avanzarHistoria,
            cuanti: siguienteCuanti,
            'copiar-m2': () => copiar(`Mis dos preguntas\nCuantitativa: ${valor('m2_cuanti')}\nCualitativa: ${valor('m2_cuali')}`, 'm2'),
            'copiar-bitacora': () => copiar(textoBitacora(), 'm3')
        },
        alClic,
        alIniciar: () => {
            construirMatriz();
            restaurarCampos();
            pintarCuanti();
            pintarUsuarios();
            $('[data-usuarios]').addEventListener('input', e => pintarUsuarios(e.target));
            pintarM2();
            pintarChequeo();
            if (estado.misiones.m3) retro('m3', true, 'Ya completaste el Avance 2. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes elegir el camino según tu pregunta: estás listo para plantear tu problema.' }
        }
    });
})();
