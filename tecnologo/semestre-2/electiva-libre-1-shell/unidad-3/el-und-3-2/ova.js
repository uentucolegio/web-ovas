/* =========================================================
   OVA Condicionales, ciclos y funciones en Bash · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u3-2',
        xpMax: 110,
        descubrimientos: ['if'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar, estado, guardar, refrescarProgreso } = ova;

    const vistos = { if: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) $(`[data-comprueba="${id}"]`).hidden = false;
    }

    /* Al abrir todas las fichas aparece una pregunta: el descubrimiento se da al responderla bien */
    function comprobar(b, caja) {
        if (caja.classList.contains('resuelto')) return;
        const ok = b.dataset.opcion === caja.dataset.correcta, r = $('.retro', caja);
        $$('button', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.textContent = ok ? `¡Correcto! ${caja.dataset.bien}` : `${caja.dataset.pista} Inténtalo otra vez.`;
        if (ok) { caja.classList.add('resuelto'); descubrir(caja.dataset.comprueba, b); }
    }

    /* Misiones: después de la respuesta del motor, explica por qué (acierto) o da una pista (error) */
    function explicarCaso(b) {
        const caso = b.closest('[data-mision-casos] .m3-caso'), ok = b.classList.contains('ok');
        if (!caso || caso.dataset.explicado || !(ok || b.classList.contains('mal'))) return;
        if (ok) caso.dataset.explicado = 'si';
        const r = $(`[data-retro="${b.closest('[data-mision-casos]').dataset.misionCasos}"]`);
        r.textContent = `${ok ? caso.dataset.bien : caso.dataset.pista} ${r.textContent}`;
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "Al inicio de un script aparece la línea #!/bin/bash. ¿Qué función cumple?", opciones: ["Es un comentario que Bash ignora por completo y no tiene ningún efecto.", "Otorga permiso de ejecución al archivo automáticamente.", "Es el shebang: indica que el script debe ejecutarse utilizando el intérprete Bash.", "Crea una copia de seguridad del script en el directorio /bin."], correcta: 2, bien: "El sistema lee esa primera línea para saber con qué programa ejecutar el archivo.", mal: "Empieza con #, pero el ! cambia su función. Repasa la lámina «Depurar».", objetivo: 'o5' },
        { pregunta: "Creaste el archivo deploy.sh y al ejecutar ./deploy.sh aparece «Permission denied». ¿Qué solución es la adecuada?", opciones: ["Asignar permiso de ejecución con chmod +x deploy.sh, o ejecutarlo con bash deploy.sh.", "Agregar fi al final del archivo.", "Cambiar la extensión .sh por .txt.", "Escribir el nombre del script entre comillas dentro del archivo."], correcta: 0, bien: "A un archivo nuevo le falta la x; con bash deploy.sh no la necesita porque el que se ejecuta es bash.", mal: "El mensaje habla de permisos, no de sintaxis ni de nombres.", objetivo: 'o5' },
        { pregunta: "Necesitas que tu script muestre un mensaje solo si /var/www/catalogo-api existe y es un directorio. ¿Qué condición utilizas?", opciones: ["if [ -f /var/www/catalogo-api ]; then, porque -f verifica directorios.", "if [ -d /var/www/catalogo-api ]; then, porque -d verifica si existe un directorio.", "if [ -x /var/www/catalogo-api ]; then, porque -x verifica si es un directorio.", "if [ -r /var/www/catalogo-api ]; then, porque -r crea el directorio si no existe."], correcta: 1, bien: "-d es verdadero solo si la ruta existe y es un directorio.", mal: "-f es para archivos, -x para permiso de ejecución y -r para lectura.", objetivo: 'o2' },
        { pregunta: "Quieres imprimir «Proyecto listo» únicamente cuando existan tanto package.json como la carpeta node_modules. ¿Qué estructura es correcta?", opciones: ["if [ -f package.json ] || [ -d node_modules ]; then, porque || exige ambas condiciones.", "if [ -f package.json ]; [ -d node_modules ]; then, porque el punto y coma une las condiciones.", "if [ -f package.json ] elif [ -d node_modules ]; then, porque elif combina pruebas.", "if [ -f package.json ] && [ -d node_modules ]; then, porque && exige que ambas condiciones sean verdaderas."], correcta: 3, bien: "&& exige que las dos pruebas sean verdaderas.", mal: "|| se conforma con una sola. Necesitas que se cumplan las dos.", objetivo: 'o1' },
        { pregunta: "Un compañero escribe if [-f \"$archivo\"]; then y Bash muestra un error. ¿Cuál es la causa?", opciones: ["Faltan los espacios alrededor de [ y ]: Bash los interpreta como parte de la expresión y necesita separarlos.", "La opción -f solo funciona con directorios.", "Las comillas alrededor de la variable están prohibidas dentro de los corchetes.", "El archivo debe existir antes de escribir el script."], correcta: 0, bien: "[ es un comando: si va pegado a -f, Bash busca un comando llamado [-f.", mal: "Compara con un if que sí funcione: ¿qué hay entre el corchete y -f?", objetivo: 'o5' },
        { pregunta: "La variable procesos=$(pgrep -c node) almacena cuántos procesos Node.js están activos. ¿Qué condición comprueba que hay al menos uno?", opciones: ["[ \"$procesos\" -eq 0 ], porque -eq significa mayor que.", "[ \"$procesos\" -lt 0 ], porque -lt significa mayor que.", "[ \"$procesos\" -gt 0 ], porque -gt significa mayor que.", "[ \"$procesos\" -ne \"node\" ], porque -ne compara texto."], correcta: 2, bien: "-gt 0 pregunta si es mayor que cero, es decir, uno o más.", mal: "-eq es igual, -lt es menor y -gt es mayor.", objetivo: 'o2' },
        { pregunta: "Tu ciclo while [ \"$contador\" -le 5 ] nunca termina. ¿Cuál es la causa más probable?", opciones: ["Se usó while en lugar de for, que es el único ciclo que termina.", "Se olvidó modificar la variable contador dentro del ciclo, por lo que la condición siempre es verdadera.", "Faltó el shebang #!/bin/bash en la primera línea.", "El comando sleep impide que el ciclo finalice."], correcta: 1, bien: "Si contador no cambia, siempre será menor o igual que 5.", mal: "¿Qué valor de la condición debería cambiar en cada vuelta?", objetivo: 'o5' },
        { pregunta: "¿Cuál es la diferencia entre while y until?", opciones: ["while repite mientras la condición sea falsa y until mientras sea verdadera.", "while solo recorre archivos y until solo recorre directorios.", "while repite mientras la condición sea verdadera; until repite mientras sea falsa y termina cuando se vuelve verdadera.", "No hay diferencia: son nombres distintos para el mismo ciclo for."], correcta: 2, bien: "while sigue mientras se cumpla; until sigue hasta que se cumpla.", mal: "until significa \"hasta que\". ¿Qué valor tiene la condición mientras repite?", objetivo: 'o3' },
        { pregunta: "Recorres con for los elementos de /var/www/catalogo-api y quieres omitir los directorios, pero seguir con el siguiente elemento. ¿Qué instrucción usas dentro del if [ -d \"$elemento\" ]?", opciones: ["break, porque termina únicamente la iteración actual.", "exit, porque omite el elemento y continúa con el siguiente.", "return 1, porque salta al siguiente elemento del ciclo.", "continue, porque omite la iteración actual y pasa al siguiente elemento."], correcta: 3, bien: "continue salta el resto de la vuelta y sigue con el siguiente elemento.", mal: "break termina todo el ciclo y exit termina el script. Tú quieres seguir.", objetivo: 'o3' },
        { pregunta: "Declaraste la función verificar_node() { ... } al inicio de tu script, pero al ejecutarlo no se muestra nada. ¿Qué falta?", opciones: ["Invocar la función escribiendo verificar_node, porque declararla no la ejecuta.", "Reiniciar el equipo para que Bash reconozca la función.", "Cambiar el nombre de la función por uno con mayúsculas.", "Escribir done al final de la función."], correcta: 0, bien: "Declarar la función solo la guarda; se ejecuta cuando escribes su nombre.", mal: "La función está escrita, pero ¿alguna línea la llama?", objetivo: 'o4' },
        { pregunta: "En la función verificar_proyecto \"/var/www/catalogo-api\", ¿cómo accede la función a esa ruta y qué indica return 1?", opciones: ["La ruta se lee con $#, y return 1 reinicia la función.", "La ruta se lee con $@ únicamente, y return 1 elimina el directorio.", "La ruta se lee con $2, y return 1 indica que el ciclo debe continuar.", "La ruta se lee con el parámetro posicional $1, y return 1 indica que la función terminó con un resultado diferente de éxito."], correcta: 3, bien: "Los argumentos de la función llegan como $1, $2…, y un return distinto de 0 avisa que algo falló.", mal: "La función recibe sus argumentos igual que un script. Recuerda qué código significa éxito.", objetivo: 'o4' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) return tocar(pieza);
        const caja = b.closest('[data-comprueba]');
        if (caja) comprobar(b, caja);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.portada .tarjeta', slide), { y: -120, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {},
        alClic,
        alIniciar: () => {
            // Quien ya había terminado una misión conserva su insignia (antes las dos compartían el mismo nombre)
            ['1', '2'].forEach(n => { if (estado.misiones['m' + n]) estado.insignias['mision' + n] = true; });
            guardar(); refrescarProgreso();
        },
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Tus scripts ya deciden y repiten solos!' } }
    });

    document.addEventListener('click', e => { const b = e.target.closest('[data-opcion]'); if (b) explicarCaso(b); });
})();
