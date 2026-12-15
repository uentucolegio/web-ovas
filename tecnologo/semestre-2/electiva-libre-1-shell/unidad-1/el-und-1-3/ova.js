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
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { man: new Set(), ia: new Set() };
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
        { pregunta: "Ejecutas 'man ls' en la terminal y aparece una pantalla con secciones como NAME, SYNOPSIS, DESCRIPTION y OPTIONS. ¿Qué herramienta acabas de usar y para qué sirve?", opciones: ["El comando help, que explica comandos internos del shell como cd o echo.", "El comando man (manual), que muestra páginas de documentación oficial del sistema sobre comandos, programas y archivos de configuración.", "El comando info, que solo funciona con conexión a internet para mostrar información actualizada.", "Un editor de texto integrado en Linux que abre archivos de configuración del sistema."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' },
        { pregunta: "Un estudiante escribe 'man cd' y obtiene el mensaje: 'No manual entry for cd'. ¿Cuál es la razón y qué debe hacer?", opciones: ["Hay un error en el sistema operativo y debe reinstalar Linux para solucionar el problema.", "cd es un comando inventado y no existe en Linux; debe buscar otro comando para cambiar de directorio.", "cd es un comando interno del shell (builtin), por lo que no tiene página de manual; debe usar 'help cd' para obtener información útil.", "Debe agregar 'sudo' antes del comando para tener permisos de acceder al manual de cd."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Al abrir 'man mkdir', ¿en qué sección de la página de manual encontrarías la sintaxis exacta de uso del comando y las opciones disponibles?", opciones: ["En la sección NAME, que contiene el nombre y la descripción breve del comando.", "En la sección SEE ALSO, que referencia otros comandos y páginas relacionadas.", "En la sección SYNOPSIS, que muestra la sintaxis de uso, y en OPTIONS, que detalla cada parámetro disponible.", "En la sección EXAMPLES, que siempre lista todos los casos de uso posibles del comando."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Necesitas consultar documentación técnica para aprender a usar un comando de Linux. ¿Cuál de las siguientes características indica que estás ante una fuente confiable?", opciones: ["El artículo tiene miles de 'me gusta' en redes sociales y fue compartido muchas veces por usuarios desconocidos.", "La fuente tiene autoría identificable o respaldo institucional, se actualiza periódicamente e incluye ejemplos verificables con advertencias sobre riesgos.", "El contenido fue publicado en el año 2010 y nunca ha sido actualizado, lo que garantiza su estabilidad.", "El artículo fue escrito de forma anónima en un foro público sin revisión editorial de ningún tipo."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Antes de ejecutar 'chmod -R 777 carpeta_proyecto', ¿qué significa el número 777 y por qué puede ser peligroso?", opciones: ["777 es un código de error del sistema y el comando fallará sin hacer ningún cambio.", "777 indica que el comando solo afecta 7 archivos dentro del directorio especificado.", "777 en octal significa lectura+escritura+ejecución (7) para el propietario, el grupo Y todos los demás usuarios del sistema, lo que elimina toda restricción de acceso y representa un riesgo grave de seguridad.", "777 es el número de versión del comando chmod y no tiene relación con los permisos del archivo."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "Un estudiante usa una IA para entender un comando complejo y la IA le da una explicación detallada. ¿Cuál es el principio rector correcto para usar la IA en este contexto?", opciones: ["Si la IA lo explica con detalle y confianza, se puede ejecutar el comando inmediatamente sin verificar nada más.", "La IA reemplaza completamente a la documentación oficial; no es necesario consultar 'man' ni 'help' si la respuesta fue clara.", "La IA debe servir para simplificar, traducir y orientar, pero su respuesta siempre debe contrastarse con la documentación oficial (man, help o fuentes institucionales) antes de ejecutar cualquier comando.", "No se debe usar IA para aprender comandos porque siempre da información incorrecta y peligrosa."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Ya sabes consultar como un profesional!' } }
    });
})();
