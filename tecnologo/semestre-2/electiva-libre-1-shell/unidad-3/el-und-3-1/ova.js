/* =========================================================
   OVA Variables, parámetros y lectura en Bash · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u3-1',
        xpMax: 120,
        descubrimientos: ['vars', 'params'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar, estado, guardar, refrescarProgreso } = ova;

    const vistos = { vars: new Set(), params: new Set() };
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
        { pregunta: "Un script comienza con la línea '#!/usr/bin/env bash'. ¿Cuál es su función?", opciones: ["Es un comentario que Bash ignora por completo y que solo sirve para documentar el archivo.", "Indica qué intérprete debe utilizarse, buscando el ejecutable de Bash dentro de las rutas configuradas en el sistema.", "Otorga automáticamente permiso de ejecución al archivo para todos los usuarios.", "Define la variable PATH con la ruta del proyecto Node.js."], correcta: 1, bien: "env busca bash en las rutas del PATH, así el script funciona aunque bash no esté en /bin.", mal: "La primera línea con #! no es un comentario cualquiera: dice con qué programa se ejecuta.", objetivo: 'o2' },
        { pregunta: "Escribes 'preparar-entorno.sh' en la terminal y aparece un mensaje indicando que el comando no existe, aunque el archivo está en el directorio actual. ¿Por qué ocurre?", opciones: ["Porque el archivo no tiene la línea shebang y Bash no puede leerlo.", "Porque los scripts solo se pueden ejecutar con sudo.", "Porque el directorio actual normalmente no forma parte de la variable PATH; se debe ejecutar como ./preparar-entorno.sh.", "Porque el nombre del script no puede contener guiones."], correcta: 2, bien: "Bash solo busca comandos en las rutas del PATH; con ./ le dices que está en la carpeta actual.", mal: "Recuerda cómo se ejecutó hola.sh: ¿qué llevaba delante del nombre?", objetivo: 'o1' },
        { pregunta: "¿Cuál es la forma correcta de asignar un valor a una variable de Bash y luego consultarlo?", opciones: ["APP_NAME=\"portal-clientes\" y luego echo \"$APP_NAME\", sin espacios alrededor del signo igual.", "APP_NAME = \"portal-clientes\" y luego echo \"$APP_NAME\", con espacios para mayor claridad.", "$APP_NAME=\"portal-clientes\" y luego echo \"APP_NAME\", anteponiendo $ al asignar.", "set APP_NAME \"portal-clientes\" y luego echo \"@APP_NAME\"."], correcta: 0, bien: "Al asignar no van espacios ni $; al consultar, sí va $ y conviene ponerlo entre comillas.", mal: "Con espacios alrededor del =, Bash cree que APP_NAME es un comando.", objetivo: 'o1' },
        { pregunta: "Tienes la ruta $HOME/proyectos/portal clientes (con un espacio). ¿Por qué es importante escribir \"$PROJECT_DIR\" entre comillas dobles?", opciones: ["Porque las comillas dobles convierten la ruta en una variable de entorno.", "Porque sin comillas Bash no reconoce el símbolo $.", "Porque las comillas dobles otorgan permisos de lectura sobre la carpeta.", "Porque sin comillas Bash podría interpretar la ruta como varios argumentos independientes."], correcta: 3, bien: "Las comillas mantienen la ruta con espacios como un solo argumento.", mal: "Piensa qué hace Bash con el espacio entre portal y clientes si no hay comillas.", objetivo: 'o4' },
        { pregunta: "Ejecutas: ./revisar-archivo.sh \"$HOME/proyectos/portal-clientes\" package.json. Dentro del script, ¿qué valores tienen $2 y $#?", opciones: ["$2 es la ruta del proyecto y $# es 1.", "$2 es el nombre del script y $# es 3.", "$2 es package.json y $# es 2, la cantidad de argumentos recibidos.", "$2 es el código de salida del último comando y $# es el PID del script."], correcta: 2, bien: "El segundo argumento es package.json y en total llegaron dos.", mal: "Cuenta los argumentos que van después del nombre del script.", objetivo: 'o1' },
        { pregunta: "Un script contiene: if [ \"$#\" -ne 2 ]; then printf 'Uso: %s RUTA ARCHIVO\\n' \"$0\" >&2; exit 1; fi. ¿Qué hace este bloque?", opciones: ["Comprueba que se recibieron más de dos argumentos y continúa sin mostrar mensajes.", "Comprueba que la cantidad de argumentos sea diferente de dos, envía el mensaje al flujo de error estándar y termina el script indicando un error.", "Cuenta los archivos del directorio y los guarda en la variable $0.", "Elimina el segundo argumento y finaliza el script con éxito."], correcta: 1, bien: "-ne es \"diferente de\"; >&2 envía el mensaje a errores y exit 1 avisa que falló.", mal: "-ne significa \"no es igual a\", y exit con un número distinto de 0 indica error.", objetivo: 'o4' },
        { pregunta: "Después de ejecutar 'npm run build' consultas 'echo $?' y obtienes 0. ¿Qué significa?", opciones: ["Que el último comando terminó correctamente: un código de salida igual a 0 representa éxito.", "Que no se ejecutó ningún comando porque la compilación falló.", "Que el script recibió cero argumentos.", "Que la variable NODE_ENV está vacía."], correcta: 0, bien: "$? guarda el código de salida del último comando y 0 significa éxito.", mal: "$? no cuenta argumentos (eso es $#): informa cómo terminó el último comando.", objetivo: 'o1' },
        { pregunta: "Necesitas que el script pida un token de despliegue sin que se muestre en pantalla mientras el usuario lo escribe. ¿Qué instrucción es la adecuada?", opciones: ["echo \"Token de despliegue: \" y guardar la respuesta en un archivo .env versionado.", "read -t 15 TOKEN, porque el tiempo de espera oculta lo escrito.", "printf \"$DEPLOY_TOKEN\" para mostrar el valor ya escrito en el script.", "read -r -s -p \"Token de despliegue: \" DEPLOY_TOKEN, sin guardar nunca el token en archivos del repositorio."], correcta: 3, bien: "-s oculta lo escrito, -p muestra el aviso y el token no queda en ningún archivo.", mal: "Busca la opción de read que oculta lo escrito: -t solo pone un tiempo límite.", objetivo: 'o4' },
        { pregunta: "Para validar que una ruta recibida corresponde a un proyecto Node.js, ¿qué comprobaciones son las adecuadas?", opciones: ["[ -d \"$PROJECT_DIR/package.json\" ] para el directorio y [ -f \"$PROJECT_DIR\" ] para el archivo.", "[ ! -d \"$PROJECT_DIR\" ] para detectar que falta el directorio y [ ! -f \"$PROJECT_DIR/package.json\" ] para detectar que falta package.json, saliendo con exit 1 en cualquiera de los dos casos.", "[ -z \"$PROJECT_DIR\" ] para el directorio y [ -n \"package.json\" ] para el archivo.", "ls \"$PROJECT_DIR\" sin comprobar el resultado, porque Bash detiene el script automáticamente si algo falla."], correcta: 1, bien: "El signo ! niega la prueba: detecta lo que falta y exit 1 detiene el script con error.", mal: "-d es para directorios y -f para archivos; el signo ! invierte la prueba.", objetivo: 'o4' },
        { pregunta: "En un script aparece BRANCH_NAME=\"${2:-main}\". ¿Qué valor tendrá BRANCH_NAME si el script se ejecuta solo con la ruta del proyecto, sin segundo parámetro?", opciones: ["Quedará vacía y el script mostrará un error.", "Tendrá el mismo valor que $1.", "Tendrá el código de salida del último comando.", "Tendrá el valor main, porque se usa el segundo parámetro solo si fue proporcionado."], correcta: 3, bien: "${2:-main} usa $2 si llegó; si falta o está vacío, usa main.", mal: "Lo que va después de :- es el valor por defecto.", objetivo: 'o1' },
        { pregunta: "Vas a eliminar la carpeta de compilación desde un script. ¿Cuál es la práctica más segura?", opciones: ["Guardar la ruta en BUILD_DIR, comprobar que no esté vacía y que sea un directorio, y recién entonces ejecutar rm -rf -- \"$BUILD_DIR\".", "Ejecutar rm -rf $BUILD_DIR/* con sudo para evitar errores de permisos.", "Ejecutar rm -rf directamente desde cualquier ubicación, porque la papelera permite recuperar los archivos.", "Cambiar los permisos con chmod 777 y luego eliminar sin revisar la ruta."], correcta: 0, bien: "Si la variable está vacía o la ruta no es un directorio, el script se detiene antes de borrar.", mal: "rm no tiene papelera: ¿qué hay que comprobar antes de borrar?", objetivo: 'o4' },
        { pregunta: "Una herramienta de IA te entrega un script que incluye 'sudo rm -rf $DIR/*' y un token escrito dentro del archivo. ¿Cómo debes proceder?", opciones: ["Ejecutarlo directamente, porque la IA ya validó las rutas.", "Ejecutarlo con sudo para asegurarte de que funcione en cualquier distribución.", "No ejecutarlo tal cual: revisar rutas, uso de sudo y rm, comillas, validaciones y secretos; probar con bash -n y en una carpeta de práctica con datos no críticos.", "Subirlo al repositorio para que el equipo lo revise después de ejecutarlo en producción."], correcta: 2, bien: "Con DIR vacía ese comando apunta a la raíz del sistema, y un token escrito en el archivo queda expuesto.", mal: "Un script de IA se lee y se prueba con datos sin importancia antes de usarlo.", objetivo: 'o5' },
        { pregunta: "Estás en la carpeta portal-clientes. Debes crear la carpeta src/rutas y pasar allí el archivo src/usuarios.js, sin dejar copia en src. ¿Qué órdenes usas?", opciones: ["touch src/rutas y luego cp src/usuarios.js src/rutas/", "mkdir -p src/rutas y luego cp src/usuarios.js src/rutas/", "mkdir -p src/rutas y luego mv src/usuarios.js src/rutas/", "cd src/rutas y luego rm usuarios.js"], correcta: 2, bien: "mkdir -p crea la carpeta y mv mueve el archivo sin dejar copia.", mal: "touch crea archivos, no carpetas, y cp deja el original en su lugar.", objetivo: 'o3' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Tus scripts ya aceptan datos de cualquier fuente!' } }
    });

    document.addEventListener('click', e => { const b = e.target.closest('[data-opcion]'); if (b) explicarCaso(b); });
})();
