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
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { if: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "Al inicio de un script aparece la línea #!/bin/bash. ¿Qué función cumple?", opciones: ["Es un comentario que Bash ignora por completo y no tiene ningún efecto.", "Otorga permiso de ejecución al archivo automáticamente.", "Es el shebang: indica que el script debe ejecutarse utilizando el intérprete Bash.", "Crea una copia de seguridad del script en el directorio /bin."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o4' },
        { pregunta: "Creaste el archivo deploy.sh y al ejecutar ./deploy.sh aparece «Permission denied». ¿Qué solución es la adecuada?", opciones: ["Asignar permiso de ejecución con chmod +x deploy.sh, o ejecutarlo con bash deploy.sh.", "Agregar fi al final del archivo.", "Cambiar la extensión .sh por .txt.", "Escribir el nombre del script entre comillas dentro del archivo."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o5' },
        { pregunta: "Necesitas que tu script muestre un mensaje solo si /var/www/catalogo-api existe y es un directorio. ¿Qué condición utilizas?", opciones: ["if [ -f /var/www/catalogo-api ]; then, porque -f verifica directorios.", "if [ -d /var/www/catalogo-api ]; then, porque -d verifica si existe un directorio.", "if [ -x /var/www/catalogo-api ]; then, porque -x verifica si es un directorio.", "if [ -r /var/www/catalogo-api ]; then, porque -r crea el directorio si no existe."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "Quieres imprimir «Proyecto listo» únicamente cuando existan tanto package.json como la carpeta node_modules. ¿Qué estructura es correcta?", opciones: ["if [ -f package.json ] || [ -d node_modules ]; then, porque || exige ambas condiciones.", "if [ -f package.json ]; [ -d node_modules ]; then, porque el punto y coma une las condiciones.", "if [ -f package.json ] elif [ -d node_modules ]; then, porque elif combina pruebas.", "if [ -f package.json ] && [ -d node_modules ]; then, porque && exige que ambas condiciones sean verdaderas."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un compañero escribe if [-f \"$archivo\"]; then y Bash muestra un error. ¿Cuál es la causa?", opciones: ["Faltan los espacios alrededor de [ y ]: Bash los interpreta como parte de la expresión y necesita separarlos.", "La opción -f solo funciona con directorios.", "Las comillas alrededor de la variable están prohibidas dentro de los corchetes.", "El archivo debe existir antes de escribir el script."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "La variable procesos=$(pgrep -c node) almacena cuántos procesos Node.js están activos. ¿Qué condición comprueba que hay al menos uno?", opciones: ["[ \"$procesos\" -eq 0 ], porque -eq significa mayor que.", "[ \"$procesos\" -lt 0 ], porque -lt significa mayor que.", "[ \"$procesos\" -gt 0 ], porque -gt significa mayor que.", "[ \"$procesos\" -ne \"node\" ], porque -ne compara texto."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "Tu ciclo while [ \"$contador\" -le 5 ] nunca termina. ¿Cuál es la causa más probable?", opciones: ["Se usó while en lugar de for, que es el único ciclo que termina.", "Se olvidó modificar la variable contador dentro del ciclo, por lo que la condición siempre es verdadera.", "Faltó el shebang #!/bin/bash en la primera línea.", "El comando sleep impide que el ciclo finalice."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Cuál es la diferencia entre while y until?", opciones: ["while repite mientras la condición sea falsa y until mientras sea verdadera.", "while solo recorre archivos y until solo recorre directorios.", "while repite mientras la condición sea verdadera; until repite mientras sea falsa y termina cuando se vuelve verdadera.", "No hay diferencia: son nombres distintos para el mismo ciclo for."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' },
        { pregunta: "Recorres con for los elementos de /var/www/catalogo-api y quieres omitir los directorios, pero seguir con el siguiente elemento. ¿Qué instrucción usas dentro del if [ -d \"$elemento\" ]?", opciones: ["break, porque termina únicamente la iteración actual.", "exit, porque omite el elemento y continúa con el siguiente.", "return 1, porque salta al siguiente elemento del ciclo.", "continue, porque omite la iteración actual y pasa al siguiente elemento."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' },
        { pregunta: "Declaraste la función verificar_node() { ... } al inicio de tu script, pero al ejecutarlo no se muestra nada. ¿Qué falta?", opciones: ["Invocar la función escribiendo verificar_node, porque declararla no la ejecuta.", "Reiniciar el equipo para que Bash reconozca la función.", "Cambiar el nombre de la función por uno con mayúsculas.", "Escribir done al final de la función."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "En la función verificar_proyecto \"/var/www/catalogo-api\", ¿cómo accede la función a esa ruta y qué indica return 1?", opciones: ["La ruta se lee con $#, y return 1 reinicia la función.", "La ruta se lee con $@ únicamente, y return 1 elimina el directorio.", "La ruta se lee con $2, y return 1 indica que el ciclo debe continuar.", "La ruta se lee con el parámetro posicional $1, y return 1 indica que la función terminó con un resultado diferente de éxito."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.portada .tarjeta', slide), { y: -120, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {},
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Tus scripts ya deciden y repiten solos!' } }
    });
})();
