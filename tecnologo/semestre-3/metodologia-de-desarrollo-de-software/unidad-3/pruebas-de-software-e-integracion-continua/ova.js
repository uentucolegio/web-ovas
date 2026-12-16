/* =========================================================
   OVA Pruebas de software e integración continua
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-pruebas-de-software-e-integracion-continua-v1',
        xpMax: 180,
        descubrimientos: ['vv', 'piramide', 'limites', 'unittest', 'actions', 'regresion'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* ---------- 3.1 Verificación, validación y fallos ---------- */
    const VV = {
        ver: { ico: 'list-checks', etq: 'Necesidad → Criterio → Prueba → Resultado', nombre: 'Verificación', texto: 'Comprueba la conformidad del software frente a los requisitos especificados. También incluye <b>revisiones estáticas</b> (como revisar código o criterios) sin ejecutar el programa.' },
        val: { ico: 'user-check', etq: 'Enfoque en el uso real', nombre: 'Validación', texto: 'Examina si el producto construido realmente satisface las necesidades de uso de los usuarios y los interesados en su contexto.' },
        def: { ico: 'triangle-alert', etq: 'Error humano → Defecto → Fallo', nombre: 'Defecto y fallo', texto: 'Un error humano origina un <b>defecto</b> (ej. permitir reservar un equipo en mantenimiento) que, al ejecutarse, produce un <b>fallo</b> (la solicitud se registra aunque no esté disponible).' },
        pru: { ico: 'flask-conical', etq: 'Evidencia bajo condiciones definidas', nombre: 'Caso de prueba', texto: 'Simula condiciones concretas (como equipo en mantenimiento o reservas simultáneas) y comprueba si el sistema responde según el criterio acordado.' }
    };
    const vvVistos = new Set(['ver']);

    function seleccionarVV(id, boton) {
        const d = VV[id];
        if (!d) return;
        vvVistos.add(id);
        $$('[data-vv] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.vv === id);
            if (vvVistos.has(b.dataset.vv)) b.classList.add('visto');
        });
        $('[data-vv-icono]').innerHTML = I(d.ico);
        $('[data-vv-capa]').textContent = `Concepto ${vvVistos.size} de 4 · ${d.etq}`;
        $('[data-vv-nombre]').textContent = d.nombre;
        $('[data-vv-texto]').innerHTML = d.texto;
        if (vvVistos.size === 4) descubrir('vv', boton);
    }

    /* ---------- 3.2 Pirámide de pruebas ---------- */
    const NIVELES = {
        uni: { ico: 'code-xml', etq: 'Base rápida y numerosa', titulo: 'Pruebas de unidad', texto: 'Verifican unidades pequeñas de código de forma rápida y aislada. <b>Ejemplo:</b> regla de disponibilidad o duración de préstamo. <b>Atención:</b> no garantizan que la API y la base de datos funcionen juntas.' },
        inte: { ico: 'git-compare', etq: 'Interacción entre componentes', titulo: 'Pruebas de integración', texto: 'Comprueban cómo colaboran módulos o servicios reales. <b>Ejemplo:</b> verificar que el servicio de préstamo persiste y consulta correctamente la base de datos.' },
        sist: { ico: 'monitor', etq: 'Producto integrado completo', titulo: 'Pruebas de sistema', texto: 'Examinan el comportamiento completo de la aplicación integrada. <b>Ejemplo:</b> realizar una solicitud completa de equipo a través de la interfaz de usuario.' },
        acep: { ico: 'user-check', etq: 'Cima de la pirámide · Criterios de negocio', titulo: 'Pruebas de aceptación / E2E', texto: 'Evalúan necesidades y criterios de negocio desde la perspectiva del usuario autorizado. Son más costosas y lentas, por eso la pirámide sugiere menos pruebas E2E que unitarias.' }
    };
    const nvVistos = new Set(['uni']);

    function seleccionarNivel(id, boton) {
        const d = NIVELES[id];
        if (!d) return;
        nvVistos.add(id);
        $$('[data-pir] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.nv === id);
            if (nvVistos.has(b.dataset.nv)) b.classList.add('visto');
        });
        $('[data-nv-etq]').textContent = `Nivel ${nvVistos.size} de 4 · ${d.etq}`;
        $('[data-nv-icono]').innerHTML = I(d.ico);
        $('[data-nv-titulo]').textContent = d.titulo;
        $('[data-nv-texto]').innerHTML = d.texto;
        if (nvVistos.size === 4) descubrir('piramide', boton);
    }

    /* ---------- 3.3 Probador de valores límite ---------- */
    const LIMITES = {
        '0': { ico: 'ban', capa: 'Caso CP-01 · Límite inferior inválido (0 días)', nombre: 'Resultado esperado: Rechazar (False)', texto: 'Está justo por debajo del mínimo permitido (1 día). Probar 0 y 8 detecta rápidamente errores clásicos de operadores como usar <code>&gt;= 0</code> o <code>&lt;= 8</code>.' },
        '1': { ico: 'circle-check', capa: 'Caso CP-02 · Límite inferior válido (1 día)', nombre: 'Resultado esperado: Aceptar (True)', texto: 'Es el menor valor permitido por la regla (1 a 7 días, ambos incluidos). Verifica que el operador sea <code>&lt;=</code> y no estrictamente mayor que 1.' },
        '4': { ico: 'circle-check', capa: 'Caso CP-05 · Partición válida interior (4 días)', nombre: 'Resultado esperado: Aceptar (True)', texto: 'Representa la partición de equivalencia válida interior: cualquier entero entre 2 y 6 tiene comportamiento equivalente.' },
        '7': { ico: 'circle-check', capa: 'Caso CP-03 · Límite superior válido (7 días)', nombre: 'Resultado esperado: Aceptar (True)', texto: 'Es el mayor valor aceptado por la regla didáctica. Garantiza que 7 días se incluye y no queda excluido por error.' },
        '8': { ico: 'ban', capa: 'Caso CP-04 · Límite superior inválido (8 días)', nombre: 'Resultado esperado: Rechazar (False)', texto: 'Justo por encima del máximo permitido. Si alguien cambia el límite a 8 por error, CP-04 lo detecta de inmediato en CI.' },
        'bool': { ico: 'triangle-alert', capa: 'Caso de tipo inválido · Booleano (True)', nombre: 'Resultado esperado: Rechazar (False)', texto: 'En Python, <code>True</code> es subclase de <code>int</code> y vale 1. Por eso <code>type(dias) is int</code> lo rechaza explícitamente en <code>test_tipo</code>.' }
    };
    const limVistos = new Set(['0']);

    function seleccionarLimite(id, boton) {
        const d = LIMITES[id];
        if (!d) return;
        limVistos.add(id);
        $$('[data-lim] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.lm === id);
            if (limVistos.has(b.dataset.lm)) b.classList.add('visto');
        });
        $('[data-lm-icono]').innerHTML = I(d.ico);
        $('[data-lm-capa]').textContent = d.capa;
        $('[data-lm-nombre]').textContent = d.nombre;
        $('[data-lm-texto]').innerHTML = d.texto;
        if (limVistos.size === 6) descubrir('limites', boton);
    }

    /* ---------- 3.4 Fases de unittest ---------- */
    const UT = {
        1: { ico: 'clipboard-list', titulo: '1. Preparar datos controlados', texto: 'Se definen las parejas <code>(entrada, esperado)</code> antes de ejecutar: 0→False, 1→True, 7→True, 8→False y el valor booleano <code>True</code>.' },
        2: { ico: 'play', titulo: '2. Ejecutar la unidad bajo prueba', texto: 'Se invoca <code>duracion_valida(d)</code> con cada entrada usando <code>self.subTest(dias=d)</code> para aislar cada subcaso.' },
        3: { ico: 'scale', titulo: '3. Comparar con afirmaciones', texto: '<code>assertEqual</code> y <code>assertFalse</code> contrastan el resultado real contra el esperado. Si se cambia el límite a 8, el subcaso 8 falla al instante.' },
        4: { ico: 'file-text', titulo: '4. Reportar evidencia en consola', texto: 'Al correr <code>python -m unittest -v</code> obtienes un reporte detallado de cada prueba ejecutada, útil tanto en local como en CI.' }
    };
    const utVistos = new Set(['1']);

    function seleccionarUT(id, boton) {
        const d = UT[id];
        if (!d) return;
        utVistos.add(String(id));
        $$('[data-ut]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.ut === String(id)));
            if (utVistos.has(b.dataset.ut)) b.classList.add('visto');
        });
        $('[data-ut-icono]').innerHTML = I(d.ico);
        $('[data-ut-titulo]').textContent = d.titulo;
        $('[data-ut-texto]').innerHTML = d.texto;
        if (utVistos.size === 4) descubrir('unittest', boton);
    }

    /* ---------- 3.5 Pasos de GitHub Actions ---------- */
    const CI = {
        1: { ico: 'rocket', titulo: '1. Evento de GitHub (push / PR)', texto: 'El flujo se dispara automáticamente al publicar en <code>main</code> o abrir una <code>pull_request</code> hacia <code>main</code>, con el permiso mínimo <code>contents: read</code>.' },
        2: { ico: 'server', titulo: '2. Runner temporal (ubuntu-latest)', texto: 'GitHub crea una máquina virtual limpia y descarga el código con <code>actions/checkout@v4</code> para evitar dependencias ocultas de tu PC.' },
        3: { ico: 'cog', titulo: '3. Instalación de Python 3.12', texto: '<code>actions/setup-python@v5</code> configura la versión exacta de Python acordada por el equipo para garantizar reproducibilidad.' },
        4: { ico: 'flask-conical', titulo: '4. Ejecución de unittest', texto: 'El paso <code>run: python -m unittest -v</code> corre toda la suite de pruebas y devuelve código de salida 0 (verde) o distinto de 0 (rojo).' },
        5: { ico: 'file-text', titulo: '5. Registro y estado en la PR', texto: 'En la pestaña Actions se consulta el log y el paso exacto que falló; los controles requeridos impiden fusionar PRs con pruebas rotas.' }
    };
    const ciVistos = new Set(['1']);

    function seleccionarCI(id, boton) {
        const d = CI[id];
        if (!d) return;
        ciVistos.add(String(id));
        $$('[data-ci]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.ci === String(id)));
            if (ciVistos.has(b.dataset.ci)) b.classList.add('visto');
        });
        $('[data-ci-icono]').innerHTML = I(d.ico);
        $('[data-ci-titulo]').textContent = d.titulo;
        $('[data-ci-texto]').innerHTML = d.texto;
        if (ciVistos.size === 5) descubrir('actions', boton);
    }

    /* ---------- 3.6 Caso integrador: fallo CP-04 ---------- */
    function responderCaso(op, boton) {
        const ok = op === 'corregir';
        $$('[data-caso]').forEach(b => {
            b.classList.remove('ok', 'mal');
            if (b.dataset.caso === op) b.classList.add(ok ? 'ok' : 'mal');
        });
        $('[data-caso-retro]').innerHTML = ok
            ? `${I('circle-check')} <b>¡Respuesta disciplinada!</b> Un fallo en CI protege la regla acordada: se corrige el código (o se acuerda formalmente un cambio de requisito) y se repite la ejecución.`
            : `${I('triangle-alert')} <b>Cuidado:</b> borrar una prueba para obtener verde destruye la red de seguridad de CI y deja pasar defectos hacia main.`;
        if (ok) descubrir('regresion', boton);
    }

    /* ---------- 5. Evaluación (6 preguntas · 2 por cada objetivo o1, o2, o3) ---------- */
    const QUIZ = [
        {
            pregunta: '¿Qué diferencia a verificar de validar, y cómo debe interpretarse una prueba que falla?',
            opciones: [
                'Verificar comprueba conformidad con requisitos y validar examina necesidades de uso; una prueba fallida es señal para investigar producto, datos, entorno o la propia prueba',
                'Verificar y validar son sinónimos exactos, y toda prueba fallida demuestra siempre un defecto en el código de producción',
                'Validar se hace únicamente mediante revisiones estáticas sin usuarios',
                'Si una prueba falla en CI conviene ignorarla si en local funcionó la semana pasada'
            ],
            correcta: 0,
            bien: 'Correcto: distinguir verificación y validación —y diagnosticar la causa real de cada fallo— evita suposiciones erróneas.',
            mal: 'Revisa la lámina 3.1 sobre verificación, validación y qué puede causar el fallo de una prueba.',
            objetivo: 'o1'
        },
        {
            pregunta: 'En la plataforma de préstamos pasan todas las pruebas unitarias. ¿Eso garantiza que el servicio de préstamo y la base de datos funcionan juntos?',
            opciones: [
                'No: las pruebas unitarias evalúan unidades aisladas; se requieren pruebas de integración (y niveles superiores) para comprobar la interacción real',
                'Sí: si la base de la pirámide está en verde, nunca se necesitan pruebas de integración ni aceptación',
                'Sí, siempre que la herramienta usada se llame unittest',
                'No, porque las pruebas unitarias solo sirven para medir rendimiento y accesibilidad'
            ],
            correcta: 0,
            bien: 'Exacto: cada nivel de la pirámide cubre un alcance y riesgo distinto; las unitarias no sustituyen la integración.',
            mal: 'Recuerda la pirámide de pruebas (lámina 3.2): ¿qué nivel comprueba la interacción servicio–base de datos?',
            objetivo: 'o1'
        },
        {
            pregunta: 'Para la regla didáctica que permite préstamos de 1 a 7 días enteros inclusive, ¿qué conjunto aplica mejor valores límite y prueba de tipo?',
            opciones: [
                'Probar 0 (rechazar), 1 (aceptar), 4 (interior), 7 (aceptar), 8 (rechazar) y un booleano como True (rechazar)',
                'Probar únicamente 2, 3 y 5 días porque están dentro del rango válido',
                'Probar solo números mayores a 100 días sin revisar el 0 ni el 8',
                'Usar isinstance(dias, int) sin probar booleanos porque True nunca cuenta como entero en Python'
            ],
            correcta: 0,
            bien: 'Muy bien: los bordes (0, 1, 7, 8), un valor interior (4) y el tipo inválido (True) cubren los errores más frecuentes.',
            mal: 'Revisa el probador de valores límite (lámina 3.3) y el caso de booleanos en Python (lámina 3.4).',
            objetivo: 'o2'
        },
        {
            pregunta: '¿Qué mide realmente la cobertura de código y qué práctica conviene aplicar justo después de corregir un defecto?',
            opciones: [
                'Mide qué partes del código se ejecutaron bajo pruebas (no garantiza buenas afirmaciones); tras corregir un defecto conviene añadir una prueba de regresión',
                'Mide el porcentaje exacto de calidad libre de errores y elimina la necesidad de pruebas de regresión',
                'Solo sirve para contar cuántos commits tiene el repositorio',
                'Garantiza que todos los criterios de aceptación del usuario fueron validados'
            ],
            correcta: 0,
            bien: 'Correcto: la cobertura es un indicador parcial y las pruebas de regresión evitan que defectos corregidos reaparezcan.',
            mal: 'Recuerda la advertencia sobre cobertura y el ciclo de mejora de pruebas (lámina 3.6).',
            objetivo: 'o2'
        },
        {
            pregunta: 'En .github/workflows/ci.yml, ¿qué función cumple permissions: contents: read y qué se recomienda para acciones externas en entornos sensibles?',
            opciones: [
                'Limita el acceso del token solo a lectura del repositorio; en entornos sensibles conviene fijar acciones externas a un SHA revisado',
                'Otorga permisos de administrador total al runner para modificar ramas protegidas',
                'Desactiva las pruebas automáticas cuando se abre una Pull Request',
                'Obliga a usar siempre la última versión sin revisar cambios de terceros'
            ],
            correcta: 0,
            bien: 'Excelente práctica de seguridad en CI: principio de mínimo privilegio y referencias inmutables por SHA.',
            mal: 'Repasa la lámina 3.5 sobre permisos y seguridad en GitHub Actions.',
            objetivo: 'o3'
        },
        {
            pregunta: 'Una Pull Request cambia el límite de préstamo de 7 a 8 días y el pipeline falla en CP-04. ¿Cuál es la acción profesional en CI?',
            opciones: [
                'Investigar el fallo, corregir el código al límite acordado (o acordar formalmente el cambio de requisito antes de actualizar la prueba) y volver a ejecutar CI',
                'Eliminar el caso CP-04 del archivo test_prestamo.py para lograr un resultado verde rápido',
                'Fusionar la PR ignorando el estado rojo porque solo falló una prueba',
                'Borrar el archivo ci.yml para evitar bloqueos en futuras entregas'
            ],
            correcta: 0,
            bien: 'Sobresaliente: en CI, un fallo se resuelve con corrección verificable o acuerdo formal, nunca silenciando pruebas.',
            mal: 'Recuerda el caso integrador de CP-04 en la lámina 3.6.',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.vv) seleccionarVV(b.dataset.vv, b);
        else if (b.dataset.nv) seleccionarNivel(b.dataset.nv, b);
        else if (b.dataset.lm) seleccionarLimite(b.dataset.lm, b);
        else if (b.dataset.ut) seleccionarUT(b.dataset.ut, b);
        else if (b.dataset.ci) seleccionarCI(b.dataset.ci, b);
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
                alto: '¡Excelente dominio de pruebas y CI! Diseñas casos límite, automatizas con unittest y proteges main con GitHub Actions.',
                medio: 'Muy buen avance. Repasa la pirámide de pruebas y el archivo ci.yml para afianzar cada control.',
                bajo: 'Recorre de nuevo los valores límite, el código de unittest y las misiones: te ayudarán a consolidar el tema.'
            }
        }
    });
})();
