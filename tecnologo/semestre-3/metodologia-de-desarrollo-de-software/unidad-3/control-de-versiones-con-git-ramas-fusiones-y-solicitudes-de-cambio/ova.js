/* =========================================================
   OVA Control de versiones con Git: ramas, fusiones y PR
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-control-de-versiones-con-git-v1',
        xpMax: 180,
        descubrimientos: ['areas', 'comandos', 'ramas', 'conflictos', 'remotos', 'buenas'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* ---------- 3.1 Áreas de Git ---------- */
    const AREAS = {
        work: {
            ico: 'file-pen-line',
            etq: 'Directorio de trabajo',
            nombre: 'Directorio de trabajo',
            texto: 'Contiene los archivos que editas en tu equipo. Usa <code>git status</code> para ver qué cambió y <code>git diff</code> para comparar diferencias antes de prepararlas.'
        },
        stage: {
            ico: 'clipboard-list',
            etq: 'Área de preparación (staging / índice)',
            nombre: 'Área de preparación',
            texto: 'Registra con precisión qué cambios formarán parte del siguiente commit. Con <code>git diff --staged</code> verificas exactamente lo que vas a confirmar.'
        },
        local: {
            ico: 'database',
            etq: 'Repositorio local · Commits y HEAD',
            nombre: 'Repositorio local',
            texto: 'Almacena el historial de commits (instantáneas con hash, autor y mensaje). <code>HEAD</code> señala tu posición actual en el historial y permite trabajar incluso sin red.'
        },
        remoto: {
            ico: 'cloud',
            etq: 'Repositorio remoto (origin)',
            nombre: 'Repositorio remoto',
            texto: 'Referencia a otro repositorio (por ejemplo, <code>origin</code> en GitHub o GitLab) para intercambiar commits, revisar cambios y colaborar en equipo.'
        }
    };
    const areasVistas = new Set(['work']);

    function seleccionarArea(id, boton) {
        const d = AREAS[id];
        if (!d) return;
        areasVistas.add(id);
        $$('[data-areas] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.ar === id);
            if (areasVistas.has(b.dataset.ar)) b.classList.add('visto');
        });
        $('[data-ar-icono]').innerHTML = I(d.ico);
        $('[data-ar-capa]').textContent = `Área ${areasVistas.size} de 4 · ${d.etq}`;
        $('[data-ar-nombre]').textContent = d.nombre;
        $('[data-ar-texto]').innerHTML = d.texto;
        if (areasVistas.size === 4) descubrir('areas', boton);
    }

    /* ---------- 3.2 Comandos esenciales ---------- */
    const CMDS = {
        status: { ico: 'scan-search', etq: 'Inspección previa', titulo: 'git status', texto: 'Muestra la rama actual, archivos sin rastrear, modificados y listos en preparación. Si no hay cambios pendientes, indica un directorio de trabajo limpio.' },
        diff: { ico: 'git-compare', etq: 'Comparación línea a línea', titulo: 'git diff', texto: 'Compara los cambios aún no preparados frente a la última versión confirmada. Agrega <code>--staged</code> para revisar lo que ya está en el índice.' },
        add: { ico: 'plus', etq: 'Selección controlada', titulo: 'git add README.md', texto: 'Pasa el archivo al área de preparación (staging) para construir commits pequeños y coherentes en lugar de mezclar cambios sin relación.' },
        commit: { ico: 'database', etq: 'Instantánea trazable', titulo: 'git commit -m "docs: iniciar guía"', texto: 'Guarda permanentemente lo preparado en el repositorio local con hash, autor y mensaje descriptivo vinculado a la historia o tarea.' },
        log: { ico: 'scroll-text', etq: 'Consulta del historial', titulo: 'git log --oneline', texto: 'Lista commits resumidos en una línea. Puedes complementarlo con <code>git show</code> para ver el detalle exacto de un commit y con <code>--graph --all</code> para ver ramas.' }
    };
    const cmdsVistos = new Set(['status']);

    function seleccionarCmd(id, boton) {
        const d = CMDS[id];
        if (!d) return;
        cmdsVistos.add(id);
        $$('[data-cmds] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.cmd === id);
            if (cmdsVistos.has(b.dataset.cmd)) b.classList.add('visto');
        });
        $('[data-cmd-etq]').textContent = `Comando ${cmdsVistos.size} de 5 · ${d.etq}`;
        $('[data-cmd-icono]').innerHTML = I(d.ico);
        $('[data-cmd-titulo]').textContent = d.titulo;
        $('[data-cmd-texto]').innerHTML = d.texto;
        if (cmdsVistos.size === 5) descubrir('comandos', boton);
    }

    /* ---------- 3.3 Grafo de ramas ---------- */
    const GRAFO = {
        1: '<b>Paso 1 · Base estable:</b> el equipo mantiene <code>main</code> limpia y utilizable (commits A y B). Desde ahí nacen ramas cortas por historia.',
        2: '<b>Paso 2 · Crear y cambiar de rama:</b> <code>git switch -c feature/hu-01-prestamo</code> crea una referencia móvil desde B para aislar la historia (commit D).',
        3: '<b>Paso 3 · Trabajo paralelo:</b> mientras avanza <code>main</code> (commit C), el desarrollo continúa en la rama corta (commit E) y se publica con <code>git push -u origin feature/hu-01-prestamo</code>.',
        4: '<b>Paso 4 · Fusión revisada (M):</b> tras revisar la PR y pasar pruebas, se integra en <code>main</code> (commit M). Integrar con frecuencia reduce divergencias y conflictos.'
    };
    const grVistos = new Set(['1']);

    function seleccionarGrafo(paso, boton) {
        const p = Number(paso);
        grVistos.add(String(p));
        $$('[data-gr]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.gr === String(p)));
            if (grVistos.has(b.dataset.gr)) b.classList.add('visto');
        });
        $$('.grafo-svg [data-n]').forEach(el => {
            const req = Number(el.dataset.n);
            el.classList.toggle('inactivo', req > p);
        });
        $('[data-gr-texto]').innerHTML = `${I('route')} ${GRAFO[p]}`;
        if (grVistos.has('4') || grVistos.size === 4) descubrir('ramas', boton);
    }

    /* ---------- 3.4 Resolución de conflictos ---------- */
    const CONFLICTO = {
        1: { ico: 'scan-search', etq: 'Identificación del conflicto', nombre: 'Detectar archivos en conflicto', texto: 'Al ejecutar <code>git merge feature/hu-01-prestamo</code> desde <code>main</code>, Git pausa la fusión e indica qué archivos chocan. Confirma la lista exacta con <code>git status</code>.' },
        2: { ico: 'git-compare', etq: 'Lectura de marcadores', nombre: 'Comparar ambas versiones', texto: 'Abre cada archivo en conflicto y revisa los bloques separados por marcadores (<code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code>, <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>) para entender qué cambió en cada rama.' },
        3: { ico: 'users', etq: 'Decisión con criterio', nombre: 'Acordar la solución correcta', texto: 'No elijas una versión a ciegas: consulta el criterio de aceptación de la historia (ej. regla de préstamo), acuerda el resultado con los autores y elimina todos los marcadores.' },
        4: { ico: 'badge-check', etq: 'Verificación y cierre', nombre: 'Probar, preparar y confirmar', texto: 'Ejecuta las pruebas para validar el comportamiento combinado, marca el archivo resuelto con <code>git add</code> y completa el commit de fusión.' }
    };
    const cfVistos = new Set(['1']);

    function seleccionarConflicto(id, boton) {
        const d = CONFLICTO[id];
        if (!d) return;
        cfVistos.add(String(id));
        $$('[data-conf] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.cf === String(id));
            if (cfVistos.has(b.dataset.cf)) b.classList.add('visto');
        });
        $('[data-cf-icono]').innerHTML = I(d.ico);
        $('[data-cf-capa]').textContent = `Paso ${cfVistos.size} de 4 · ${d.etq}`;
        $('[data-cf-nombre]').textContent = d.nombre;
        $('[data-cf-texto]').innerHTML = d.texto;
        if (cfVistos.size === 4) descubrir('conflictos', boton);
    }

    /* ---------- 3.5 Remotos ---------- */
    const REMOTOS = {
        fetch: { ico: 'search', titulo: 'git fetch', texto: 'Actualiza tus referencias de seguimiento remoto <b>sin</b> integrar automáticamente los cambios en tu rama actual. Ideal para revisar diferencias primero.' },
        pull: { ico: 'refresh-cw', titulo: 'git pull', texto: 'Obtiene los commits del remoto y los integra en tu rama actual según la configuración del repositorio. Conviene tener el directorio limpio antes de usarlo.' },
        push: { ico: 'cloud', titulo: 'git push', texto: 'Publica tus commits locales en el repositorio remoto (ej. <code>git push -u origin feature/hu-01-prestamo</code>) para abrir la PR y someterla a revisión.' }
    };
    const remVistos = new Set(['fetch']);

    function seleccionarRemoto(id, boton) {
        const d = REMOTOS[id];
        if (!d) return;
        remVistos.add(id);
        $$('[data-rem]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.rem === id));
            if (remVistos.has(b.dataset.rem)) b.classList.add('visto');
        });
        $('[data-rem-icono]').innerHTML = I(d.ico);
        $('[data-rem-titulo]').textContent = d.titulo;
        $('[data-rem-texto]').innerHTML = d.texto;
        if (remVistos.size === 3) descubrir('remotos', boton);
    }

    /* ---------- 3.6 Caso integrador: git revert ---------- */
    function responderCaso(op, boton) {
        const ok = op === 'revert';
        $$('[data-caso]').forEach(b => {
            b.classList.remove('ok', 'mal');
            if (b.dataset.caso === op) b.classList.add(ok ? 'ok' : 'mal');
        });
        $('[data-caso-retro]').innerHTML = ok
            ? `${I('circle-check')} <b>¡Práctica segura!</b> <code>git revert</code> crea un nuevo commit que deshace el cambio defectuoso conservando la trazabilidad y sin dañar el historial de tus compañeros.`
            : `${I('triangle-alert')} <b>Peligro en rama compartida:</b> forzar push reescribe el historial compartido y puede hacer perder trabajo del equipo. Usa <code>git revert</code>.`;
        if (ok) descubrir('buenas', boton);
    }

    /* ---------- 5. Evaluación (6 preguntas · 2 por cada objetivo o1, o2, o3) ---------- */
    const QUIZ = [
        {
            pregunta: '¿Qué diferencia existe entre el área de preparación (staging) y el repositorio local, y qué hace .gitignore con un archivo ya confirmado?',
            opciones: [
                'Staging reúne los cambios elegidos para el próximo commit y el repositorio local guarda instantáneas confirmadas; .gitignore no borra archivos ya rastreados',
                'Staging almacena archivos en GitHub y .gitignore elimina automáticamente contraseñas de commits anteriores',
                'Guardar un archivo en el editor lo envía de inmediato al repositorio local sin usar git add',
                'Staging y directorio de trabajo son exactamente la misma carpeta temporal'
            ],
            correcta: 0,
            bien: 'Correcto: cada área cumple un papel claro y .gitignore solo evita incorporar archivos que aún no han sido rastreados.',
            mal: 'Repasa las 4 áreas de Git y la advertencia sobre secretos y .gitignore en la lámina 3.1.',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Qué es una rama en Git y en qué se diferencia Git de plataformas como GitHub o GitLab?',
            opciones: [
                'Una rama es una referencia móvil a un commit; Git administra versiones de forma distribuida y GitHub/GitLab alojan repositorios y gestionan PR',
                'Una rama duplica físicamente todo el repositorio; Git solo funciona si hay conexión permanente a GitHub',
                'Git y GitHub son dos nombres comerciales del mismo programa de terminal',
                'GitHub ejecuta commits locales y Git únicamente sirve para revisar código en el navegador'
            ],
            correcta: 0,
            bien: 'Exacto: Git funciona localmente de manera distribuida con ramas ligeras; las plataformas facilitan compartir y revisar cambios.',
            mal: 'Recuerda la diferencia entre el sistema de control de versiones (Git) y el servicio de alojamiento (GitHub/GitLab).',
            objetivo: 'o1'
        },
        {
            pregunta: 'Antes de integrar cambios del remoto en tu rama local, ¿qué diferencia a git fetch de git pull?',
            opciones: [
                'git fetch actualiza las referencias remotas sin integrarlas todavía en tu rama; git pull obtiene e integra los cambios',
                'git fetch publica commits en GitHub y git pull borra ramas locales',
                'git pull solo consulta el historial sin tocar archivos y git fetch fusiona automáticamente',
                'Ambos comandos son idénticos y nunca modifican el árbol de trabajo'
            ],
            correcta: 0,
            bien: 'Muy bien: git fetch te permite inspeccionar qué cambió en el remoto antes de decidir la integración.',
            mal: 'Revisa los 3 comandos remotos en la lámina 3.5: ¿cuál actualiza sin fusionar automáticamente?',
            objetivo: 'o2'
        },
        {
            pregunta: 'Al fusionar dos ramas surge un conflicto sobre la misma regla de préstamo de equipos. ¿Cuál es el procedimiento correcto?',
            opciones: [
                'Identificar archivos con git status, revisar diferencias, acordar la solución según el criterio de aceptación, quitar marcadores, probar y confirmar',
                'Elegir siempre la versión local sin leer los marcadores ni ejecutar pruebas',
                'Borrar el repositorio y volver a ejecutar git init desde cero',
                'Dejar los marcadores de conflicto en el código para que el compilador elija'
            ],
            correcta: 0,
            bien: 'Correcto: resolver un conflicto requiere criterio funcional, acuerdo entre autores y verificación con pruebas.',
            mal: 'Repasa los 4 pasos de resolución de conflictos en la lámina 3.4.',
            objetivo: 'o2'
        },
        {
            pregunta: 'Un commit defectuoso ya fue publicado en la rama compartida main. ¿Qué comando permite revertirlo conservando la trazabilidad del equipo?',
            opciones: [
                'git revert, porque registra un nuevo commit inverso sin reescribir el historial compartido',
                'git push --force para borrar el commit del servidor sin avisar al equipo',
                'git init -b main para reiniciar la historia del proyecto',
                'Agregar el archivo defectuoso a .gitignore para deshacer el cambio'
            ],
            correcta: 0,
            bien: 'Excelente: git revert deshace el efecto del commit de forma segura y auditable en ramas compartidas.',
            mal: 'Recuerda el caso integrador de la lámina 3.6 sobre deshacer cambios ya publicados.',
            objetivo: 'o3'
        },
        {
            pregunta: '¿Qué combinación refleja una Pull Request bien gestionada dentro de una estrategia de ramas cortas?',
            opciones: [
                'Descripción vinculada a la historia, pruebas reproducibles sin datos personales, revisión atendida y controles satisfechos antes de fusionar',
                'Subir cambios directo a main sin rama ni pruebas porque el cambio parece pequeño',
                'Aprobar la PR únicamente mirando el título sin validar el comportamiento funcional',
                'Acumular un mes entero de cambios de varias historias en una sola PR gigante'
            ],
            correcta: 0,
            bien: 'Sobresaliente: las ramas cortas y las PR con evidencia protegen la estabilidad de main y facilitan la revisión.',
            mal: 'Revisa los 4 elementos de evidencia de una PR en la lámina 3.5.',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.ar) seleccionarArea(b.dataset.ar, b);
        else if (b.dataset.cmd) seleccionarCmd(b.dataset.cmd, b);
        else if (b.dataset.gr) seleccionarGrafo(b.dataset.gr, b);
        else if (b.dataset.cf) seleccionarConflicto(b.dataset.cf, b);
        else if (b.dataset.rem) seleccionarRemoto(b.dataset.rem, b);
        else if (b.dataset.caso) responderCaso(b.dataset.caso, b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .14, ease: 'back.out(1.5)', delay: .25, clearProps: 'transform' }))
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: {
                alto: '¡Excelente dominio de Git! Manejas áreas, ramas, conflictos y Pull Requests con trazabilidad profesional.',
                medio: 'Muy buen avance. Repasa el grafo de ramas y los comandos remotos para afianzar cada paso.',
                bajo: 'Recorre de nuevo las áreas de Git, los comandos esenciales y las misiones: te ayudarán a consolidar el flujo.'
            }
        }
    });
})();
