/* =========================================================
   OVA Lenguaje técnico, precisión y coherencia · Familia
   Taller de habilidades (Habilidades Comunicativas II, unidad 1).
   Migrado del formato anterior.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u1-lenguaje-tecnico-v1',
        xpMax: 90,
        descubrimientos: ['lenguaje', 'precision', 'coherencia'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* ---------- Comprobación: el descubrimiento llega al responder bien ----------
       Al terminar de explorar aparece una pregunta en [data-comprueba="id"].
       La primera opción de cada lista es la correcta; en pantalla salen mezcladas. */
    const COMPRUEBA = {
        'lenguaje': {
            p: '¿Cómo se llama el componente donde un usuario escribe su nombre y su correo?',
            o: ['Formulario', 'Base de datos', 'Hoja de estilos CSS'],
            bien: 'El formulario recoge los datos; la base de datos los guarda.',
            mal: 'Piensa en lo que recoge los datos, no en lo que los guarda ni en el diseño.'
        },
        'precision': {
            p: '¿Cuál frase usa el término preciso?',
            o: ['El servidor procesa la solicitud.', 'Internet procesa la solicitud.', 'El programa de internet procesa todo.'],
            bien: 'Internet transporta la información; quien la procesa es el servidor.',
            mal: 'Recuerda: una cosa transporta la información y otra la procesa.'
        },
        'coherencia': {
            p: '¿Cuál texto es coherente?',
            o: ['El usuario escribe su clave y el sistema la verifica.', 'El usuario escribe su clave. CSS da color.', 'La clave existe. El sistema es bueno.'],
            bien: 'Las dos acciones se relacionan y siguen un orden.',
            mal: 'Busca el texto donde una acción lleva a la otra.'
        },
        'cohesion': {
            p: '«Primero se validan los datos; ___, se envían al servidor.» ¿Qué conector falta?',
            o: ['luego', 'sin embargo', 'porque'],
            bien: '«Primero… luego» marca el orden de los pasos.',
            mal: 'Son dos pasos seguidos: no hay contraste ni causa.'
        }
    };
    function comprobar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (caja.childElementCount || ova.estado.descubrimientos[id]) return;
        caja.classList.add('m3-caso');
        caja.closest('section').classList.add('comprobando');
        caja.innerHTML = `<p><b>Comprueba:</b> ${c.p}</p><div></div><p class="retro" aria-live="polite"></p>`;
        const aviso = $('.retro', caja);
        ova.mezclar(c.o).forEach(texto => {
            const b = document.createElement('button');
            b.type = 'button'; b.textContent = texto;
            b.addEventListener('keydown', e => { if (e.key === ' ') e.stopPropagation(); });
            b.addEventListener('click', () => {
                if (caja.classList.contains('resuelto')) return;
                const ok = texto === c.o[0];
                $$('button', caja).forEach(x => x.classList.remove('mal'));
                b.classList.add(ok ? 'ok' : 'mal');
                aviso.className = 'retro ' + (ok ? 'ok' : 'mal');
                aviso.textContent = ok ? `¡Correcto! ${texto.replace(/\.$/, '')}. ${c.bien}` : `Todavía no. ${c.mal} Inténtalo otra vez.`;
                if (!ok) return;
                descubrir(id, b);
                caja.classList.add('resuelto');
                caja.closest('section').classList.remove('comprobando');
                aviso.tabIndex = -1; aviso.focus({ preventScroll: true });
            });
            $('div', caja).appendChild(b);
        });
        gsap.fromTo(caja, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .45, clearProps: 'transform,opacity' });
    }

    /* Bloques tocables (fichas): al marcar todas las piezas del grupo aparece la pregunta */
    const vistos = { lenguaje: new Set(), precision: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) comprobar(id);
    }

    /* Botón que revela una nota y muestra la pregunta */
    function revelarDesc(id, b) {
        const nota = $(`[data-nota-${id}]`);
        if (nota) {
            nota.hidden = false;
            gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        }
        b.disabled = true;
        comprobar(id);
    }

    /* EVALUACIÓN: 6 preguntas */
    const QUIZ = [
        { pregunta: 'El lenguaje técnico en programación web se caracteriza por:',
            opciones: ['Utilizar palabras difíciles para demostrar conocimiento.', 'Emplear expresiones generales que todos puedan interpretar libremente.', 'Usar palabras y expresiones propias del área para que los desarrolladores se entiendan.', 'Evitar términos especializados para facilitar la lectura.'], correcta: 2,
            bien: 'El lenguaje técnico usa los términos propios del área para que todos se entiendan.',
            mal: 'No es escribir difícil: es usar las palabras propias del área para entenderse.', objetivo: 'o1' },
        { pregunta: 'La precisión terminológica implica:',
            opciones: ['Explicar con muchos ejemplos cada concepto técnico.', 'Usar el término correcto para cada elemento tecnológico.', 'Escribir textos largos y detallados.', 'Utilizar sinónimos para variar el vocabulario.'], correcta: 1,
            bien: 'Precisión es elegir el término exacto para cada elemento tecnológico.',
            mal: 'La precisión es usar el término correcto, no acumular ejemplos ni sinónimos.', objetivo: 'o2' },
        { pregunta: 'Según lo visto sobre precisión terminológica, la expresión más adecuada es:',
            opciones: ['El programa guarda datos en internet.', 'La página envía información a internet.', 'La aplicación web envía datos al servidor.', 'El internet procesa la información.'], correcta: 2,
            bien: '«La aplicación web envía datos al servidor» usa los tres términos correctos.',
            mal: 'Recuerda: aplicación web (no programa), servidor (no internet).', objetivo: 'o2' },
        { pregunta: 'Un texto técnico coherente se caracteriza por:',
            opciones: ['Mezclar varios temas para ampliar la información.', 'Presentar ideas sin un orden específico.', 'Tener una idea principal clara y explicar los pasos en orden lógico.', 'Incluir muchos términos técnicos sin conexión entre ellos.'], correcta: 2,
            bien: 'Un texto coherente tiene una idea principal clara y pasos en orden lógico.',
            mal: 'La coherencia pide una idea principal clara y un orden lógico de pasos.', objetivo: 'o3' },
        { pregunta: '¿Qué conector completa mejor el texto? «El campo del correo está vacío; ___, el formulario no se envía».',
            opciones: ['sin embargo', 'por eso', 'además', 'en primer lugar'], correcta: 1,
            bien: 'No enviar el formulario es la consecuencia de que el campo esté vacío.',
            mal: 'Piensa en la relación: lo segundo ocurre a causa de lo primero.', objetivo: 'o3' },
        { pregunta: 'Revisa este texto: «El programa manda las cosas del formulario a internet. La planilla queda guardada.» ¿Cuál es la mejor corrección?',
            opciones: ['El programa manda el formulario a internet y la planilla queda guardada.', 'La aplicación web envía los datos del formulario al servidor, que los guarda en la base de datos.', 'La página manda todo a internet; además, la planilla se guarda.', 'La aplicación web es muy buena porque guarda el formulario.'], correcta: 1,
            bien: 'Usa los términos exactos, mantiene «formulario» y enlaza las dos ideas.',
            mal: 'Revisa tres cosas: términos exactos, el mismo nombre para el formulario y las ideas enlazadas.', objetivo: 'o4' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'revelar-coherencia': b => revelarDesc('coherencia', b)
        },
        alClic,
        alIniciar: () => comprobar('cohesion'), // práctica sin XP: no está en la lista de descubrimientos
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Escribes con precisión y coherencia técnica!' } }
    });
})();
