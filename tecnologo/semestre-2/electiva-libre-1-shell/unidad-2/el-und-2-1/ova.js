/* =========================================================
   OVA Creación, copia, movimiento y eliminación de archivos · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u2-1',
        xpMax: 100,
        descubrimientos: ['crear', 'ver'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { crear: new Set(), ver: new Set() };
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
        { pregunta: "Necesitas crear un archivo vacío llamado .env en la raíz de tu proyecto para configurar variables de entorno. ¿Qué comando debes usar?", opciones: ["mkdir .env, porque crea cualquier tipo de elemento en el sistema de archivos.", "touch .env, porque crea un archivo vacío si no existe, o actualiza su fecha de modificación si ya existe.", "cp .env, porque copia un archivo de plantilla del sistema.", "mv .env, porque mueve el archivo desde el directorio del sistema."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "Ejecutas 'mkdir src/controllers' pero la carpeta src/ todavía no existe y obtienes el error 'No such file or directory'. ¿Cómo lo resuelves con un solo comando?", opciones: ["Usando 'mkdir -r src/controllers', porque -r crea las carpetas intermedias.", "Creando primero src/ con touch y luego controllers/ con mkdir.", "Usando 'mkdir -p src/controllers', porque la opción -p crea toda la ruta de carpetas necesaria, incluso si las intermedias no existen.", "Usando 'mv src controllers', porque mv reorganiza la jerarquía de directorios."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o4' },
        { pregunta: "Quieres respaldar la carpeta dist/ completa antes de sobrescribirla, pero ejecutas 'cp dist/ dist-backup' y falla con 'omitting directory'. ¿Por qué y cómo se corrige?", opciones: ["Porque cp no existe para carpetas; se debe usar mv dist/ dist-backup para respaldarla.", "Porque por defecto cp no copia el contenido de directorios; se corrige con 'cp -r dist/ dist-backup' usando la opción recursiva.", "Porque la carpeta está protegida por permisos; se debe ejecutar con sudo cp dist/ dist-backup.", "Porque el nombre dist-backup es inválido; se debe renombrar la copia con touch."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "En Linux no existe un comando 'rename' independiente. ¿Por qué 'mv README.md README.old.md' renombra un archivo?", opciones: ["Porque mv detecta automáticamente si el destino es un nombre nuevo o una carpeta, pero internamente son operaciones distintas del sistema.", "Porque desde el punto de vista del sistema de archivos, mover y renombrar son la misma operación: ambas actualizan la ruta asociada al archivo.", "Porque mv crea una copia con el nuevo nombre y luego elimina el original automáticamente.", "Porque README.old.md es un enlace simbólico al archivo original."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' },
        { pregunta: "Un compañero dice que eliminó la carpeta node_modules con 'rm -rf node_modules' y luego quiso recuperarla desde la papelera de reciclaje. ¿Qué ocurrió?", opciones: ["La carpeta está en la papelera del sistema y puede restaurarse desde la interfaz gráfica.", "rm envía los archivos a una carpeta temporal oculta llamada .trash que se vacía cada 30 días.", "rm elimina de forma permanente: no envía nada a una papelera y la operación no es reversible, salvo que exista un respaldo previo.", "La carpeta solo se ocultó y reaparecerá al reiniciar el sistema."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Según la regla general del curso, ¿qué debes hacer SIEMPRE antes de ejecutar 'rm -rf' sobre una ruta?", opciones: ["Ejecutarlo primero con sudo para asegurarte de tener los permisos suficientes.", "Verificar la ruta con ls o pwd inmediatamente antes, para confirmar que vas a eliminar exactamente lo que deseas.", "Agregar la opción -f dos veces para que el sistema pida doble confirmación.", "Nada, porque rm -rf siempre pide confirmación antes de borrar cada archivo."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Manipulas el sistema de archivos con seguridad!' } }
    });
})();
