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
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { kernel: new Set(), rutas: new Set() };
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
        { pregunta: "Un compañero te dice que 'Linux es solo el sistema operativo completo, como Windows'. ¿Qué le responderías?", opciones: ["Tiene razón, Linux y GNU/Linux son exactamente lo mismo.", "Linux corresponde propiamente al núcleo (kernel); para el sistema operativo completo la denominación correcta es GNU/Linux.", "Linux es solo un navegador web usado en algunos computadores.", "Linux es una marca comercial de Microsoft para sus servidores."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Cuál de las siguientes opciones pertenece al conjunto de herramientas del proyecto GNU y no al Kernel?", opciones: ["La administración de memoria del sistema.", "El control directo de los dispositivos de hardware.", "Programas como Bash, gcc, ls, cp, mv, cat y grep.", "La comunicación directa con el procesador."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Estás iniciando un proyecto para administrar un servidor empresarial que requiere alta estabilidad. Según lo visto sobre distribuciones, ¿cuál elegirías?", opciones: ["Kali Linux, porque está enfocada en seguridad informática ofensiva.", "Ubuntu, porque está pensada principalmente para educación y escritorio.", "Rocky Linux, porque está orientada a servidores empresariales.", "Arch Linux, porque está pensada para usuarios avanzados que arman su propio sistema."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Cuál es la función principal del Shell (como Bash) dentro de GNU/Linux?", opciones: ["Es el programa que traduce los comandos escritos por el usuario para que el Kernel pueda ejecutarlos.", "Es el encargado de administrar la memoria RAM del computador.", "Es una distribución completa de Linux orientada a servidores.", "Es el dispositivo físico que almacena los archivos del sistema."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' },
        { pregunta: "En el comando 'ls -l Documentos', ¿qué elemento corresponde al argumento?", opciones: ["ls, porque es el nombre del comando que se ejecuta.", "-l, porque modifica el comportamiento del comando mostrando más detalles.", "Documentos, porque es el elemento sobre el cual actúa el comando.", "El espacio en blanco entre las palabras del comando."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Si estás ubicado en /home/estudiante y quieres llegar a /home/estudiante/Documentos/proyecto usando una ruta relativa, ¿cuál escribirías?", opciones: ["/home/estudiante/Documentos/proyecto, comenzando siempre desde la raíz.", "Documentos/proyecto, partiendo desde el directorio actual en el que te encuentras.", "C:/Documentos/proyecto, como se haría en Windows.", "../Documentos/proyecto/raiz, subiendo primero al directorio raíz del sistema."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Ya hablas el idioma de GNU/Linux!' } }
    });
})();
