/* =========================================================
   OVA Terminal, shell y estructura general de GNU/Linux · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u1-1',
        xpMax: 100,
        descubrimientos: ['kernel', 'rutas'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, registrar, estado } = ova;

    const vistos = { kernel: new Set(), rutas: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarPregunta(id);
    }

    const COMPROBAR = {
        kernel: {
            pregunta: '¿Quién administra la memoria y los dispositivos del computador?',
            opciones: [
                { texto: 'Las herramientas GNU', ok: false, porque: 'Bash, ls o grep son programas que piden recursos; no administran el hardware.' },
                { texto: 'El kernel Linux', ok: true, porque: 'El kernel administra memoria, procesos y dispositivos; los demás programas le piden esos recursos.' },
                { texto: 'El gestor de paquetes', ok: false, porque: 'El gestor de paquetes instala y actualiza programas.' }
            ]
        },
        rutas: {
            pregunta: 'Estás en /home/maria. ¿Qué ruta relativa lleva a /home/maria/docs/informe.txt?',
            opciones: [
                { texto: '/docs/informe.txt', ok: false, porque: 'Empieza en /, así que es absoluta y busca docs en la raíz.' },
                { texto: '../docs/informe.txt', ok: false, porque: 'Con .. subes a /home, y docs está dentro de maria.' },
                { texto: 'docs/informe.txt', ok: true, porque: 'No empieza en /, así que parte de donde estás: /home/maria.' }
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
        { pregunta: "Un compañero te dice que 'Linux es solo el sistema operativo completo, como Windows'. ¿Qué le responderías?", opciones: ["Tiene razón, Linux y GNU/Linux son exactamente lo mismo.", "Linux corresponde propiamente al núcleo (kernel); para el sistema operativo completo la denominación correcta es GNU/Linux.", "Linux es solo un navegador web usado en algunos computadores.", "Linux es una marca comercial de Microsoft para sus servidores."], correcta: 1, bien: "Linux es el núcleo. El sistema que usas a diario suma ese núcleo, las herramientas GNU y los paquetes de la distribución.", mal: "Piensa en qué parte escribió Linus Torvalds: solo el núcleo, no todo el sistema.", objetivo: 'o1' },
        { pregunta: "¿Cuál de las siguientes opciones pertenece al conjunto de herramientas del proyecto GNU y no al Kernel?", opciones: ["La administración de memoria del sistema.", "El control directo de los dispositivos de hardware.", "Programas como Bash, gcc, ls, cp, mv, cat y grep.", "La comunicación directa con el procesador."], correcta: 2, bien: "Bash, gcc, ls, cp, mv, cat y grep son programas del proyecto GNU. La memoria, el procesador y los dispositivos los administra el kernel.", mal: "Memoria, dispositivos y procesador son tareas del kernel. Busca la opción que nombra programas.", objetivo: 'o1' },
        { pregunta: "Estás iniciando un proyecto para administrar un servidor empresarial que requiere alta estabilidad. Según lo visto sobre distribuciones, ¿cuál elegirías?", opciones: ["Kali Linux, porque está enfocada en seguridad informática ofensiva.", "Ubuntu, porque está pensada principalmente para educación y escritorio.", "Rocky Linux, porque está orientada a servidores empresariales.", "Arch Linux, porque está pensada para usuarios avanzados que arman su propio sistema."], correcta: 2, bien: "Rocky Linux está hecha para servidores empresariales y da prioridad a la estabilidad, que es lo que pide el proyecto.", mal: "El proyecto pide estabilidad en un servidor empresarial, no pruebas de seguridad, uso de escritorio ni un sistema armado a mano.", objetivo: 'o1' },
        { pregunta: "¿Cuál es la función principal del Shell (como Bash) dentro de GNU/Linux?", opciones: ["Es el programa que traduce los comandos escritos por el usuario para que el Kernel pueda ejecutarlos.", "Es el encargado de administrar la memoria RAM del computador.", "Es una distribución completa de Linux orientada a servidores.", "Es el dispositivo físico que almacena los archivos del sistema."], correcta: 0, bien: "El shell lee lo que escribes, lo interpreta y le pide al kernel que lo ejecute.", mal: "La memoria es tarea del kernel, y el shell es un programa: no es una distribución ni un disco.", objetivo: 'o3' },
        { pregunta: "En el comando 'ls -l Documentos', ¿qué elemento corresponde al argumento?", opciones: ["ls, porque es el nombre del comando que se ejecuta.", "-l, porque modifica el comportamiento del comando mostrando más detalles.", "Documentos, porque es el elemento sobre el cual actúa el comando.", "El espacio en blanco entre las palabras del comando."], correcta: 2, bien: "ls es el comando, -l es la opción y Documentos es el argumento: aquello sobre lo que actúa el comando.", mal: "El orden es comando, opción con guion y argumento. El argumento es aquello sobre lo que actúa el comando.", objetivo: 'o3' },
        { pregunta: "Si estás ubicado en /home/estudiante y quieres llegar a /home/estudiante/Documentos/proyecto usando una ruta relativa, ¿cuál escribirías?", opciones: ["/home/estudiante/Documentos/proyecto, comenzando siempre desde la raíz.", "Documentos/proyecto, partiendo desde el directorio actual en el que te encuentras.", "C:/Documentos/proyecto, como se haría en Windows.", "../Documentos/proyecto/raiz, subiendo primero al directorio raíz del sistema."], correcta: 1, bien: "La ruta relativa parte de donde estás. Desde /home/estudiante basta con Documentos/proyecto.", mal: "Una ruta relativa no empieza en / y parte del directorio actual. Con .. subirías a /home y te alejarías.", objetivo: 'o2' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Ya hablas el idioma de GNU/Linux!' } }
    });
    /* Misiones: al fallar un caso, se agrega su pista a la retroalimentación del motor */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion].mal'); if (!b) return;
        const pista = b.closest('.m3-caso').dataset.pista, r = $(`[data-retro="${b.closest('[data-mision-casos]').dataset.misionCasos}"]`);
        if (pista && r) r.append(` Pista: ${pista}`);
    });
})();
