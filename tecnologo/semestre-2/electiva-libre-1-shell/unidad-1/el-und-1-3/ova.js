/* =========================================================
   OVA man, --help, documentación e IA responsable · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u1-3',
        xpMax: 100,
        descubrimientos: ['man', 'ia'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, registrar, estado } = ova;

    const vistos = { man: new Set(), ia: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarPregunta(id);
    }

    const COMPROBAR = {
        man: {
            pregunta: 'Abriste man ls y quieres encontrar dónde habla de «size». ¿Qué escribes?',
            opciones: [
                { texto: 'man size', ok: false, porque: 'Dentro del manual no se escriben comandos nuevos.' },
                { texto: 'q', ok: false, porque: 'q cierra el manual.' },
                { texto: '/size', ok: true, porque: 'La barra / busca el texto y n salta a la siguiente coincidencia.' }
            ]
        },
        ia: {
            pregunta: '¿Qué petición da contexto, un objetivo claro y una forma de verificar?',
            opciones: [
                { texto: 'Arregla mi servidor', ok: false, porque: 'La IA no sabe qué sistema usas ni qué falla.' },
                { texto: 'En Ubuntu 22.04, sin sudo: ¿cómo veo cuánto ocupa cada carpeta? Explica cada opción', ok: true, porque: 'Dice el sistema, pide una sola tarea y la explicación de cada opción te permite compararla con man.' },
                { texto: 'Dame todos los comandos para administrar Linux', ok: false, porque: 'Pide demasiado a la vez y no dice en qué sistema.' }
            ]
        }
    };
    /* Al explorar todas las fichas aparece una pregunta; el descubrimiento (y su XP) llega al acertar */
    function mostrarPregunta(id) {
        const caja = $(`[data-comprueba="${id}"]`);
        if (!caja || caja.dataset.lista) return;
        caja.dataset.lista = '1';
        caja.innerHTML = `<p><b>Comprueba:</b> ${COMPROBAR[id].pregunta}</p><div class="comprueba-opciones">${COMPROBAR[id].opciones.map((o, n) => `<button type="button" class="btn btn-suave" data-comprobar="${n}">${o.texto}</button>`).join('')}</div><p class="retro"></p>`;
    }
    function comprobar(boton) {
        const caja = boton.closest('[data-comprueba]'), id = caja.dataset.comprueba;
        if (caja.classList.contains('resuelta')) return;
        const o = COMPROBAR[id].opciones[+boton.dataset.comprobar], r = $('.retro', caja);
        $$('button', caja).forEach(b => b.classList.remove('mal'));
        boton.classList.add(o.ok ? 'ok' : 'mal');
        r.className = 'retro ' + (o.ok ? 'ok' : 'mal');
        r.textContent = o.ok ? `¡Correcto! ${o.porque}` : `Todavía no. ${o.porque} Inténtalo otra vez.`;
        if (o.ok) { caja.classList.add('resuelta'); descubrir(id, boton); }
    }

    // Quien ya había terminado una misión conserva su insignia con el identificador nuevo
    ['1', '2'].forEach(n => { if (estado.misiones['m' + n]) estado.insignias['mision' + n] = true; });

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "Ejecutas 'man ls' en la terminal y aparece una pantalla con secciones como NAME, SYNOPSIS y DESCRIPTION. ¿Qué herramienta acabas de usar y para qué sirve?", opciones: ["El comando help, que explica comandos internos del shell como cd o echo.", "El comando man (manual), que muestra páginas de documentación oficial del sistema sobre comandos, programas y archivos de configuración.", "El comando info, que solo funciona con conexión a internet para mostrar información actualizada.", "Un editor de texto integrado en Linux que abre archivos de configuración del sistema."], correcta: 1, bien: "man abre el manual del sistema: NAME presenta el comando, SYNOPSIS su sintaxis y DESCRIPTION sus opciones.", mal: "Esas secciones pertenecen a una página de manual, y el comando que ejecutaste empieza por man.", objetivo: 'o1' },
        { pregunta: "Un estudiante escribe 'man cd' y obtiene el mensaje: 'No manual entry for cd'. ¿Cuál es la razón y qué debe hacer?", opciones: ["Hay un error en el sistema operativo y debe reinstalar Linux para solucionar el problema.", "cd es un comando inventado y no existe en Linux; debe buscar otro comando para cambiar de directorio.", "cd es un comando interno del shell (builtin), por lo que no tiene página de manual; debe usar 'help cd' para obtener información útil.", "Debe agregar 'sudo' antes del comando para tener permisos de acceder al manual de cd."], correcta: 2, bien: "cd forma parte de Bash, por eso no tiene página propia de manual. help muestra la ayuda de los comandos internos.", mal: "El sistema funciona bien y cd existe. Recuerda que algunos comandos viven dentro del shell.", objetivo: 'o1' },
        { pregunta: "Al abrir 'man mkdir', ¿en qué sección de la página de manual encontrarías la sintaxis exacta de uso del comando y las opciones disponibles?", opciones: ["En la sección NAME, que contiene el nombre y la descripción breve del comando.", "En la sección SEE ALSO, que referencia otros comandos y páginas relacionadas.", "En la sección SYNOPSIS, que muestra la sintaxis de uso, y en DESCRIPTION (u OPTIONS, según el comando), que detalla las opciones.", "En la sección EXAMPLES, que siempre lista todos los casos de uso posibles del comando."], correcta: 2, bien: "SYNOPSIS enseña cómo se escribe el comando y DESCRIPTION detalla las opciones. Algunas páginas tienen además una sección OPTIONS.", mal: "NAME solo presenta el comando y SEE ALSO remite a otros. Muchas páginas no tienen EXAMPLES.", objetivo: 'o1' },
        { pregunta: "Necesitas consultar documentación técnica para aprender a usar un comando de Linux. ¿Cuál de las siguientes características indica que estás ante una fuente confiable?", opciones: ["El artículo tiene miles de 'me gusta' en redes sociales y fue compartido muchas veces por usuarios desconocidos.", "La fuente tiene autoría identificable o respaldo institucional, se actualiza periódicamente e incluye ejemplos verificables con advertencias sobre riesgos.", "El contenido fue publicado en el año 2010 y nunca ha sido actualizado, lo que garantiza su estabilidad.", "El artículo fue escrito de forma anónima en un foro público sin revisión editorial de ningún tipo."], correcta: 1, bien: "Un responsable conocido, fechas de actualización y ejemplos que puedes comprobar permiten confiar en la fuente.", mal: "Ser popular, antiguo o anónimo no garantiza que sea correcto. Busca quién responde por el contenido y si puedes comprobarlo.", objetivo: 'o1' },
        { pregunta: "Antes de ejecutar 'chmod -R 777 carpeta_proyecto', ¿qué significa el número 777 y por qué puede ser peligroso?", opciones: ["777 es un código de error del sistema y el comando fallará sin hacer ningún cambio.", "777 indica que el comando solo afecta 7 archivos dentro del directorio especificado.", "777 en octal significa lectura+escritura+ejecución (7) para el propietario, el grupo Y todos los demás usuarios del sistema, lo que elimina toda restricción de acceso y representa un riesgo grave de seguridad.", "777 es el número de versión del comando chmod y no tiene relación con los permisos del archivo."], correcta: 2, bien: "Cada 7 suma leer (4), escribir (2) y ejecutar (1), y hay uno para el dueño, otro para el grupo y otro para los demás. Con -R alcanza a todo lo que hay dentro.", mal: "Cada cifra es un permiso para alguien: dueño, grupo y otros. El 7 es la suma de leer, escribir y ejecutar.", objetivo: 'o2' },
        { pregunta: "Un estudiante usa una IA para entender un comando complejo y la IA le da una explicación detallada. ¿Cuál es el principio rector correcto para usar la IA en este contexto?", opciones: ["Si la IA lo explica con detalle y confianza, se puede ejecutar el comando inmediatamente sin verificar nada más.", "La IA reemplaza completamente a la documentación oficial; no es necesario consultar 'man' ni 'help' si la respuesta fue clara.", "La IA debe servir para simplificar, traducir y orientar, pero su respuesta siempre debe contrastarse con la documentación oficial (man, help o fuentes institucionales) antes de ejecutar cualquier comando.", "No se debe usar IA para aprender comandos porque siempre da información incorrecta y peligrosa."], correcta: 2, bien: "La IA orienta, pero puede inventar opciones. Comparar su respuesta con man o help te deja la decisión a ti.", mal: "Ni confiar a ciegas ni prohibir su uso: la IA puede equivocarse y man permite comprobarlo.", objetivo: 'o3' }
    ];

    function alClic(b) {
        if (b.dataset.comprobar !== undefined) return comprobar(b);
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.portada .tarjeta', slide), { y: -120, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {},
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Ya sabes consultar como un profesional!' } }
    });
    /* Misiones: al fallar un caso, se agrega su pista a la retroalimentación del motor */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion].mal'); if (!b) return;
        const pista = b.closest('.m3-caso').dataset.pista, r = $(`[data-retro="${b.closest('[data-mision-casos]').dataset.misionCasos}"]`);
        if (pista && r) r.append(` Pista: ${pista}`);
    });
})();
