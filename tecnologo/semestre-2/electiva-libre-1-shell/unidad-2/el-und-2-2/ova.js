/* =========================================================
   OVA Redireccionamiento, tuberías y filtros · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u2-2',
        xpMax: 100,
        descubrimientos: ['redir', 'filtros'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, registrar, estado } = ova;

    const vistos = { redir: new Set(), filtros: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarPregunta(id);
    }

    const COMPROBAR = {
        redir: {
            pregunta: 'ventas.log ya tiene datos. ¿Qué comando agrega la fecha sin perderlos?',
            opciones: [
                { texto: 'date &gt; ventas.log', ok: false, porque: 'Un solo > reemplaza todo el contenido anterior.' },
                { texto: 'date &lt; ventas.log', ok: false, porque: 'El signo < toma el archivo como entrada; no escribe en él.' },
                { texto: 'date &gt;&gt; ventas.log', ok: true, porque: '>> agrega al final y conserva lo que ya había.' }
            ]
        },
        filtros: {
            pregunta: 'Cada línea de datos.csv tiene ciudad,producto,precio. ¿Qué comando muestra solo los productos?',
            opciones: [
                { texto: 'cut -d"," -f2 datos.csv', ok: true, porque: '-d indica que la coma separa las columnas y -f2 elige la segunda.' },
                { texto: 'grep producto datos.csv', ok: false, porque: 'grep deja líneas completas que contienen esa palabra.' },
                { texto: 'head -n 2 datos.csv', ok: false, porque: 'Eso muestra las dos primeras líneas, no la segunda columna.' }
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
        { pregunta: "Quieres guardar el árbol de carpetas de tu proyecto en un archivo llamado estructura.txt, reemplazando su contenido si ya existe. ¿Qué comando debes usar?", opciones: ["tree ~/proyectos/tienda-online >> estructura.txt, porque agrega el resultado al final del archivo.", "tree ~/proyectos/tienda-online > estructura.txt, porque el operador > envía la salida estándar a un archivo reemplazando su contenido.", "tree ~/proyectos/tienda-online < estructura.txt, porque el operador < escribe en el archivo.", "cat estructura.txt > tree, porque cat crea archivos nuevos."], correcta: 1, bien: "> guarda la salida de tree en estructura.txt y reemplaza lo que hubiera.", mal: "Piensa en la diferencia: uno agrega al final, otro reemplaza y otro toma el archivo como entrada.", objetivo: 'o1' },
        { pregunta: "Ejecutas 'date >> despliegues.log' cada vez que publicas una nueva versión de tu aplicación. ¿Por qué se usa >> en lugar de >?", opciones: ["Porque >> ejecuta el comando con permisos de administrador.", "Porque >> agrega la salida al final del archivo conservando el contenido existente, mientras que > lo reemplazaría por completo.", "Porque >> comprime el archivo de registro para ahorrar espacio.", "Porque >> crea una copia de seguridad automática del archivo."], correcta: 1, bien: ">> conserva los registros anteriores y añade la fecha nueva al final. Con > solo quedaría la última.", mal: "La diferencia está en qué pasa con lo que el archivo ya tenía. Estos operadores no dan permisos, no comprimen ni hacen copias.", objetivo: 'o1' },
        { pregunta: "En el comando 'wc -l < access.log', ¿qué papel cumple el operador <?", opciones: ["Indica que wc debe leer su información desde el archivo access.log en lugar del teclado.", "Guarda el resultado de wc dentro de access.log.", "Conecta la salida de wc con la entrada de access.log.", "Muestra el contenido de access.log en pantalla."], correcta: 0, bien: "< conecta el archivo con la entrada del comando: wc lee de access.log en vez del teclado.", mal: "La punta señala hacia wc: los datos van del archivo al comando. No guarda ni muestra nada por sí solo.", objetivo: 'o1' },
        { pregunta: "¿Qué hace el operador | en 'find ~/proyectos/tienda-online -name \"*\" | grep \".js\"'?", opciones: ["Ejecuta los dos comandos en paralelo y compara sus resultados.", "Guarda la salida de find en un archivo temporal llamado grep.", "Conecta la salida de find con la entrada de grep, de modo que los datos fluyen directamente entre procesos sin archivos intermedios.", "Repite el comando find hasta que grep encuentre coincidencias."], correcta: 2, bien: "La tubería pasa la salida de find directamente a grep, que deja solo las líneas con .js.", mal: "El símbolo | une la salida de un comando con la entrada del siguiente, sin archivos intermedios.", objetivo: 'o2' },
        { pregunta: "Un compañero ejecuta 'grep package.json | ls' y la tubería no tiene efecto. ¿Por qué?", opciones: ["Porque ls no utiliza la entrada estándar, por lo que la tubería no tiene efecto: no se respetó el orden lógico de los comandos.", "Porque grep necesita siempre la opción -r para funcionar con tuberías.", "Porque el operador | solo funciona con archivos de registro.", "Porque package.json es un archivo protegido por el sistema."], correcta: 0, bien: "ls no lee lo que le llega por la tubería. Además, grep sin archivo espera datos del teclado y la terminal parece bloqueada (Ctrl+C la libera). Lo correcto es ls | grep package.json.", mal: "Pregúntate qué hace ls con los datos que recibe por la tubería. El orden útil es ls | grep package.json.", objetivo: 'o2' },
        { pregunta: "Necesitas observar en tiempo real los errores que se van registrando en /var/log/nginx/error.log mientras pruebas tu aplicación. ¿Qué comando usas?", opciones: ["head -20 /var/log/nginx/error.log, porque muestra las primeras líneas del archivo.", "cat /var/log/nginx/error.log, porque muestra todo el contenido del archivo.", "tail -f /var/log/nginx/error.log, porque muestra las últimas líneas y monitorea los cambios del archivo continuamente.", "wc -l /var/log/nginx/error.log, porque cuenta los errores en tiempo real."], correcta: 2, bien: "tail -f queda abierto y muestra cada error nuevo apenas se escribe en el registro.", mal: "head, cat y wc leen el archivo y terminan. Necesitas uno que siga mirando los cambios.", objetivo: 'o4' },
        { pregunta: "Cada línea de ventas.csv tiene fecha,municipio,total. ¿Qué comando muestra los municipios sin repetir?", opciones: ["cut -d\",\" -f1 ventas.csv | sort | uniq, porque -f1 elige los municipios.", "grep municipio ventas.csv | sort, porque grep extrae columnas.", "cut -d\",\" -f2 ventas.csv | sort | uniq, porque extrae la segunda columna, la ordena y quita los repetidos.", "cut -d\",\" -f2 ventas.csv | uniq, porque uniq quita todos los repetidos aunque estén separados."], correcta: 2, bien: "cut saca la segunda columna, sort junta los nombres iguales y uniq deja uno de cada uno.", mal: "El municipio es la segunda columna, y uniq solo quita repetidos que están seguidos.", objetivo: 'o3' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Los datos fluyen a tus órdenes!' } }
    });
    /* Misiones: al fallar un caso, se agrega su pista a la retroalimentación del motor */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion].mal'); if (!b) return;
        const pista = b.closest('.m3-caso').dataset.pista, r = $(`[data-retro="${b.closest('[data-mision-casos]').dataset.misionCasos}"]`);
        if (pista && r) r.append(` Pista: ${pista}`);
    });
})();
