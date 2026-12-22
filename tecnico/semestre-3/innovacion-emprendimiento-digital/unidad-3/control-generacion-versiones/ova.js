/* =========================================================
   OVA «Control y generación de versiones» · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-control-generacion-versiones-v1',
        xpMax: 150,
        descubrimientos: ["recorrido", "historia", "terminal", "semver", "flujos"],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"tipos": {"items": [ ["laptop", "Local", "Guarda las versiones en un solo equipo. Si el equipo falla, se pierde la historia.", "n4"], ["server", "Centralizado", "Un único servidor guarda la historia (por ejemplo, SVN). Sin conexión con ese servidor no se puede registrar cambios.", "n2"], ["network", "Distribuido (Git)", "Cada persona tiene una copia completa del historial: puede trabajar sin conexión y hay menos riesgo de perderlo todo.", "n3"] ], "desc": null, "nota": true, "pista": "Toca la nota"}, "practicas": {"items": [ ["blocks", "Commits pequeños y frecuentes", "Un commit por cambio lógico: así es fácil revisar y revertir."], ["lock", "Nunca subir secretos", "Contraseñas, claves de API y datos personales van fuera del repositorio: usa <code>.gitignore</code> y variables de entorno."], ["eye-off", "Revisión antes de fusionar", "Todo cambio pasa por un pull request que revisa otra persona."], ["shield-check", "Rama principal protegida", "main solo recibe cambios revisados."], ["hard-drive", "Copias de seguridad 3-2-1", "Tres copias, en dos medios distintos, una fuera del lugar de trabajo (por ejemplo, en la nube)."] ], "desc": null, "nota": false, "pista": null}}, "pasos": {"recorrido": {"pasos": [{"t": "Editar · directorio de trabajo", "c": "Editar", "x": "Modificas archivos en tu carpeta. <code>git status</code> te muestra la rama y qué cambió.", "e": "git status"}, {"t": "Preparar · área de preparación", "c": "Preparar", "x": "Eliges qué cambios entran en el próximo commit.", "e": "git add ."}, {"t": "Confirmar · repositorio local", "c": "Confirmar", "x": "Guardas una instantánea de los cambios preparados, con un mensaje claro.", "e": "git commit -m \"feat: agrega perfil del tutor\""}, {"t": "Publicar · repositorio remoto", "c": "Publicar", "x": "Envías tus commits a GitHub o GitLab para compartirlos.", "e": "git push"}, {"t": "Sincronizar · trabajo en equipo", "c": "Sincronizar", "x": "Traes los cambios que subieron tus compañeros.", "e": "git pull"}], "desc": "recorrido"}, "historia": {"pasos": [{"t": "Crear el repositorio y el primer commit", "c": "Inicio", "x": "Nace C1. La opción <code>-b main</code> le pone ese nombre a la rama principal.", "e": "git init -b main\ngit add .\ngit commit -m \"chore: estructura inicial del MVP\""}, {"t": "Seguir registrando avances", "c": "Avance", "x": "Cada avance coherente es un commit (C2).", "e": "git commit -m \"feat: flujo de reserva en 3 pasos\""}, {"t": "Crear una rama para experimentar", "c": "Rama", "x": "La rama no modifica main: si el experimento fracasa, se descarta.", "e": "git switch -c feature/perfiles"}, {"t": "Trabajar en la rama", "c": "Trabajo", "x": "Dos commits en la rama: F1 y F2.", "e": "git commit -m \"feat: agrega perfil del tutor\"\ngit commit -m \"feat: muestra horarios del tutor\""}, {"t": "Proponer los cambios con un pull request", "c": "PR", "x": "Subes la rama y abres un pull request en GitHub para que otra persona revise.", "e": "git push -u origin feature/perfiles"}, {"t": "Fusionar con la rama principal", "c": "Fusión", "x": "Tras la revisión, la rama se integra en main. <code>--no-ff</code> obliga a crear el commit de fusión M; sin esa opción, Git solo adelantaría main, porque no tiene commits nuevos.", "e": "git switch main\ngit merge --no-ff feature/perfiles"}, {"t": "Etiquetar la nueva versión", "c": "Etiqueta", "x": "Es una función compatible, así que sube MINOR: v1.1.0.", "e": "git tag -a v1.1.0 -m \"Perfiles de tutor\""}], "desc": "historia"}}, "pestanas": {"flujos": {"tabs": [ ["GitHub Flow", "<p><b>main</b> siempre está lista. Cada cambio va en una rama corta → pull request → revisión → fusión.</p><p>Ideal para equipos pequeños que publican con frecuencia.</p><p class=\"meta\"><span>Ramas: main + ramas de función</span><span>Complejidad: baja</span></p>"], ["Git Flow", "<p><b>main</b> guarda lo publicado y <b>develop</b> integra el trabajo. Hay ramas feature, release y hotfix.</p><p>Sirve para lanzamientos planificados y varias versiones en mantenimiento. Para un MVP suele ser más complejo de lo necesario.</p><p class=\"meta\"><span>Ramas: main, develop, feature, release, hotfix</span><span>Complejidad: alta</span></p>"], ["Basado en tronco", "<p>Todos integran en el tronco (main) al menos una vez al día, con ramas que duran pocas horas. Las funciones incompletas se ocultan con interruptores de funcionalidad.</p><p>Requiere pruebas automatizadas e integración continua.</p><p class=\"meta\"><span>Ramas: tronco + ramas de vida muy corta</span><span>Complejidad: media</span></p>"] ], "desc": "flujos"}}, "retos": {}, "alternar": {"semver": {"estados": [ ["Corrijo un error", "<p class=\"version-k\">1.4.2 → <b>1.4.3</b></p><p>Corriges un error sin cambiar funciones: solo aumenta <b>PATCH</b>.</p>"], ["Agrego una función", "<p class=\"version-k\">1.4.2 → <b>1.5.0</b></p><p>Agregas una función compatible: aumenta <b>MINOR</b> y PATCH vuelve a 0.</p>"], ["Cambio incompatible", "<p class=\"version-k\">1.4.2 → <b>2.0.0</b></p><p>Lo que funcionaba puede dejar de funcionar: aumenta <b>MAJOR</b> y reinicia MINOR y PATCH. Avisa a los usuarios y documenta cómo migrar en el changelog.</p>"], ["Versión de prueba", "<p class=\"version-k\">1.4.2 → <b>2.0.0-beta.1</b></p><p>Una versión preliminar (alpha, beta, rc) de la 2.0. Todavía puede cambiar: no se usa como definitiva.</p>"] ], "desc": "semver"}, "mensajes": {"estados": [ ["Historial confuso", "<pre class=\"pasos-cmd\"><code>a91f2c0 cambios\n77be310 arreglos varios\n0c4d9e2 ahora sí funciona\n5e2a118 final final</code></pre><p>Nadie sabe qué cambió ni cuándo apareció un error, no se puede generar el changelog y no indica el efecto en la versión.</p>"], ["Historial claro", "<pre class=\"pasos-cmd\"><code>3f2a91c feat: agrega perfil del tutor\n9b1e004 fix: corrige validación de correo\nc81d0f7 docs: explica instalación en README\ne4d91b6 feat!: cambia el formato de la API de reservas</code></pre><p>El tipo clasifica el cambio: <b>feat</b> sube MINOR, <b>fix</b> sube PATCH y <b>!</b> sube MAJOR. Con eso se arma el <b>CHANGELOG.md</b>, el archivo que cuenta a las personas qué cambió en cada versión.</p>"] ], "desc": null}}, "codigo": {}, "terminal": {"terminal": {"cmds": [ ["git status", "En la rama feature/perfiles<br>Cambios no rastreados para el commit:<br>&nbsp;&nbsp;modificados: src/reserva.html<br>Archivos sin seguimiento:<br>&nbsp;&nbsp;src/perfil-tutor.html", "Muestra la rama y los archivos cambiados. Úsalo antes de cada commit."], ["git add .", "", "Prepara los cambios para el próximo commit. El punto incluye todo."], ["git commit -m \"feat: agrega perfil del tutor\"", "[feature/perfiles 3f2a91c] feat: agrega perfil del tutor<br>&nbsp;2 files changed, 48 insertions(+), 3 deletions(-)", "3f2a91c es el identificador único del commit."], ["git log --oneline", "3f2a91c feat: agrega perfil del tutor<br>51c7d2a feat: flujo de reserva en 3 pasos<br>0a1b2c3 chore: estructura inicial del MVP", "Lista los commits de la rama, del más reciente al más antiguo."], ["git switch main", "Cambiado a rama 'main'", "Vuelves a la rama principal para integrar el trabajo."], ["git merge feature/perfiles", "Merge made by the 'ort' strategy.<br>&nbsp;src/perfil-tutor.html | 45 +++++<br>&nbsp;src/reserva.html &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;| &nbsp;6 +-", "Como main también avanzó (9b1e004 fix: corrige validación de correo), Git crea un commit de fusión. Si dos personas editaron la misma línea, pide resolver un conflicto."], ["git tag -a v1.1.0 -m \"Perfiles de tutor\"", "", "Marca la versión publicada. <code>git tag</code> listaría v1.0.0 y v1.1.0."], ["git revert 3f2a91c", "[main 7d4c2e8] Revert \"feat: agrega perfil del tutor\"", "Deshace un cambio creando un commit nuevo: es la forma segura para lo que ya se compartió."] ], "desc": "terminal", "min": 6, "prompt": "equipo@mvp:~/reservas$"}}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "preguntas", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Dominas los conceptos básicos de Git.", "preguntas": [{"q": "Quieres probar una nueva función sin afectar la versión que ya funciona. ¿Qué haces?", "ops": [ ["Creo una rama nueva para el experimento.", "¡Bien! La rama no toca main."], ["Copio la carpeta y la renombro.", "Así vuelves a los archivos «final2»."], ["Edito directamente la rama main.", "Pones en riesgo la versión que funciona."] ]}, {"q": "¿Qué hace el comando git commit?", "ops": [ ["Guarda una instantánea de los cambios preparados con un mensaje.", "¡Exacto!"], ["Envía los cambios al repositorio remoto.", "Eso es git push."], ["Crea una rama nueva.", "Eso es git switch -c o git branch."] ]}]}, "m2": {"tipo": "preguntas", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Numeras versiones con significado.", "preguntas": [{"q": "Tu MVP está en la versión 2.3.1 y corriges un error de cálculo sin cambiar funciones. ¿Cuál es la nueva versión?", "ops": [ ["2.3.2", "¡Bien! Una corrección sube PATCH."], ["2.4.0", "Eso sería una función nueva."], ["3.0.0", "Eso sería un cambio incompatible."] ]}, {"q": "Desde la versión 2.3.2 agregas la opción de calificar tutorías, sin afectar lo existente.", "ops": [ ["2.4.0", "¡Exacto! Función compatible: sube MINOR y PATCH vuelve a 0."], ["2.4.2", "Al subir MINOR, PATCH se reinicia a 0."], ["2.3.3", "Agregar una función no es una corrección."] ]}]}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Colaboras con orden y seguridad.", "preguntas": [{"q": "¿Cuál es el mejor mensaje de commit?", "ops": [ ["«fix: evita reservas duplicadas en el mismo horario»", "¡Bien! Tiene tipo y una descripción clara."], ["«cambios varios»", "No dice qué cambió."], ["«ahora sí funciona»", "No sirve para buscar ni para el changelog."] ]}, {"q": "Un integrante subió por error la clave de acceso a la base de datos al repositorio. ¿Qué debe hacer el equipo?", "ops": [ ["Cambiar la clave de inmediato y guardarla fuera del repositorio.", "¡Exacto! La clave expuesta ya no es segura."], ["Borrar la línea y hacer un nuevo commit.", "La clave sigue en el historial."], ["Dejarlo así si el repositorio es pequeño.", "Cualquier persona con acceso puede verla."] ]}]}}};

    /* =====================================================
       COMPONENTES DEL OVA (configurados en K)
       revela: tarjetas que se abren · pasos: recorrido paso a paso
       pestanas · retos: pregunta rápida · alternar: comparar estados
       codigo: código que se ejecuta línea a línea · terminal
       check: lista de verificación · tabla: filas que se abren
       Cada componente con desc abre su comprobación al completarse (ver COMPRUEBA).
       ===================================================== */
    const animar = (el, desde, hasta) => { if (el && el.offsetParent) registrar(gsap.fromTo(el, desde, hasta)); };
    const vistos = {};
    const marcar = (id, k, total, desc, el) => {
        (vistos[id] = vistos[id] || new Set()).add(k);
        if (desc && vistos[id].size >= total) comprobar(desc, el);
        return vistos[id].size;
    };

    /* Comprobación de los descubrimientos: al terminar de explorar aparece una
       pregunta en la misma lámina y el XP llega al responderla bien.
       ops: [texto, ¿es correcta?, explicación] */
    const COMPRUEBA = {
        recorrido: { aviso: 'Recorre los cinco momentos. Al final hay una pregunta que da el XP.',
            q: 'Cambiaste un archivo y ejecutaste <code>git add .</code>, pero tu compañera no ve el cambio en GitHub. ¿Qué te falta, en orden?',
            ops: [
                ['<code>git commit</code> y luego <code>git push</code>', true, '¡Bien! Primero guardas la instantánea y después la envías al remoto.'],
                ['Solo <code>git push</code>', false, 'El cambio está preparado, pero todavía no hay un commit que enviar.'],
                ['<code>git pull</code> y luego <code>git status</code>', false, 'Eso trae cambios de otros y muestra el estado: no publica lo tuyo.']] },
        historia: { aviso: 'Sigue los siete pasos. Al final hay una pregunta que da el XP.',
            q: 'Ya hiciste F1 y F2 en feature/perfiles y el equipo decide no usar esa función. ¿Qué pasa con main?',
            ops: [
                ['Sigue igual: F1 y F2 solo están en la rama.', true, '¡Bien! Sin fusión, main conserva C1 y C2.'],
                ['Pierde C1 y C2.', false, 'Esos commits son de main. La rama nació de C2, pero no lo borra.'],
                ['Queda con F1 y F2 y hay que revertirlos.', false, 'Los commits de una rama llegan a main solo cuando se fusionan.']] },
        semver: { aviso: 'Prueba los cuatro casos. Al final hay una pregunta que da el XP.',
            q: 'Estás en 1.4.2. Agregas el perfil del tutor y de paso corriges un error. Todo lo anterior sigue funcionando. ¿Qué versión publicas?',
            ops: [
                ['1.5.0', true, '¡Bien! Manda el cambio más grande: la función nueva sube MINOR y PATCH vuelve a 0.'],
                ['1.4.3', false, 'Ese número anuncia solo una corrección. También hay una función nueva.'],
                ['1.5.1', false, 'La corrección va incluida en la misma versión: al subir MINOR, PATCH vuelve a 0.']] },
        flujos: { aviso: 'Abre los tres flujos. Al final hay un caso que da el XP.',
            q: 'Tres estudiantes publican mejoras de su MVP cada semana. Quieren que alguien revise cada cambio y no tienen pruebas automatizadas. ¿Qué flujo les conviene?',
            ops: [
                ['GitHub Flow', true, '¡Bien! Ramas cortas, pull request con revisión y main siempre lista.'],
                ['Git Flow', false, 'Sus ramas develop, release y hotfix son demasiado para un equipo tan pequeño.'],
                ['Basado en tronco', false, 'Integrar a diario en main pide pruebas automatizadas, y no las tienen.']] }
    };
    function pintarComprueba() {
        $$('[data-comprueba]').forEach(c => {
            const id = c.dataset.comprueba, p = COMPRUEBA[id];
            c.innerHTML = `<p class="nota-mini" data-comprueba-aviso aria-live="polite">${I('search')} ${p.aviso}</p><div class="reto-k" data-reto="comp-${id}" hidden></div>`;
            K.retos[`comp-${id}`] = { q: p.q, ops: p.ops, desc: id };
            pintarReto(`comp-${id}`, K.retos[`comp-${id}`]);
        });
    }
    function comprobar(id, el) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c) return descubrir(id, el);
        const caja = $('.reto-k', c);
        if (!caja.hidden) return;
        caja.hidden = false;
        $('[data-comprueba-aviso]', c).textContent = 'Ya exploraste esta lámina. Resuelve la comprobación para ganar el XP.';
        animar(caja, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .35 });
        if (document.body.classList.contains('modo-movil')) caja.scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'nearest' });
    }

    function pintarRevela(id, r) {
        const c = $(`[data-revela="${id}"]`); if (!c) return;
        c.innerHTML = r.items.map((it, i) => `<button type="button" class="revela-item${r.nota ? ` nota-adh ${it[3] || 'n' + (i % 9 + 1)}` : ''}" data-revela-item="${id}|${i}" aria-expanded="false">
            ${it[0] ? `<span class="revela-ico">${I(it[0])}</span>` : ''}<b>${it[1]}</b><span class="revela-txt">${r.pista || 'Toca para ver'}</span></button>`).join('');
    }
    function abrirRevela(b) {
        const [id, i] = b.dataset.revelaItem.split('|'), r = K.revela[id], it = r.items[+i];
        $('.revela-txt', b).innerHTML = it[2];
        b.classList.add('abierta'); b.setAttribute('aria-expanded', 'true');
        animar($('.revela-txt', b), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .35 });
        const n = marcar(id, +i, r.items.length, r.desc, b);
        const cuenta = $(`[data-revela-cuenta="${id}"]`);
        if (cuenta) cuenta.textContent = `${n}/${r.items.length}`;
    }

    function pintarPasos(id, p) {
        const c = $(`[data-pasos="${id}"]`); if (!c) return;
        c.innerHTML = `<div class="pasos-chips">${p.pasos.map((s, i) => `<button type="button" class="paso-chip" data-paso="${id}|${i}"><span>${i + 1}</span>${s.c || s.t}</button>`).join('')}</div>
            <div class="pasos-ficha" aria-live="polite"><span class="pasos-n" data-pasos-n="${id}"></span><b data-pasos-t="${id}"></b><p data-pasos-x="${id}"></p><div data-pasos-e="${id}"></div></div>
            <div class="botones"><button type="button" class="btn btn-suave" data-paso-mover="${id}|-1">${I('arrow-left-right')} Anterior</button><button type="button" class="btn" data-paso-mover="${id}|1">Siguiente ${I('arrow-right')}</button></div>`;
        verPaso(id, 0, null, true);
    }
    const pasoActual = {};
    function verPaso(id, i, el, inicial) {
        const p = K.pasos[id], s = p.pasos[i];
        pasoActual[id] = i;
        $$(`[data-paso^="${id}|"]`).forEach((b, k) => { b.classList.toggle('activo', k === i); b.classList.toggle('hecho', k < i); });
        $(`[data-pasos-n="${id}"]`).textContent = `Paso ${i + 1} de ${p.pasos.length}`;
        $(`[data-pasos-t="${id}"]`).innerHTML = s.t;
        $(`[data-pasos-x="${id}"]`).innerHTML = s.x || '';
        $(`[data-pasos-e="${id}"]`).innerHTML = s.e ? `<pre class="pasos-cmd"><code>${s.e}</code></pre>` : '';
        $$(`[data-paso-de="${id}"]`).forEach(f => { const n = +f.dataset.pasoN; f.classList.toggle('encendido', n <= i); f.classList.toggle('activo', n === i); });
        $$(`[data-paso-mover^="${id}|"]`).forEach(b => { b.disabled = (b.dataset.pasoMover.endsWith('|-1') && i === 0) || (b.dataset.pasoMover.endsWith('|1') && i === p.pasos.length - 1); });
        if (!inicial) { animar($(`[data-pasos="${id}"] .pasos-ficha`), { opacity: .3, x: 14 }, { opacity: 1, x: 0, duration: .3 }); marcar(id, i, p.pasos.length, p.desc, el); }
        else marcar(id, 0, p.pasos.length, null, el);
    }

    function pintarPestanas(id, p) {
        const c = $(`[data-pestanas="${id}"]`); if (!c) return;
        c.innerHTML = `<div class="pestanas-barra" role="tablist">${p.tabs.map((t, i) => `<button type="button" role="tab" class="pestana" data-pestana="${id}|${i}" aria-selected="false">${t[0]}</button>`).join('')}</div><div class="pestana-panel" data-pestana-panel="${id}" role="tabpanel"></div>`;
        verPestana(id, 0, null, true);
    }
    function verPestana(id, i, el, inicial) {
        const p = K.pestanas[id];
        $$(`[data-pestana^="${id}|"]`).forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.classList.toggle('vista', (vistos[id] && vistos[id].has(k)) || k === i); });
        const panel = $(`[data-pestana-panel="${id}"]`);
        panel.innerHTML = p.tabs[i][1];
        if (!inicial) animar(panel, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3 });
        marcar(id, i, p.tabs.length, inicial ? null : p.desc, el);
    }

    function pintarReto(id, r) {
        const c = $(`[data-reto="${id}"]`); if (!c) return;
        c.innerHTML = `<p class="reto-q">${r.q}</p><div class="reto-ops">${mezclar(r.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="reto-op" data-reto-op="${id}|${o.i}">${o.t}</button>`).join('')}</div><p class="retro" data-reto-retro="${id}" aria-live="polite"></p>`;
    }
    function responderReto(b) {
        const [id, i] = b.dataset.retoOp.split('|'), r = K.retos[id], o = r.ops[+i], ok = !!o[1];
        if (b.closest('[data-reto]').classList.contains('resuelto')) return;
        $$(`[data-reto-op^="${id}|"]`).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        const rr = $(`[data-reto-retro="${id}"]`);
        rr.className = 'retro ' + (ok ? 'ok' : 'mal'); rr.innerHTML = o[2] || (ok ? '¡Correcto!' : 'Revisa y vuelve a intentarlo.');
        if (ok) { b.closest('[data-reto]').classList.add('resuelto'); $$(`[data-reto-op^="${id}|"]`).forEach(x => { x.disabled = true; }); if (r.desc) descubrir(r.desc, b); }
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
    }

    function pintarAlternar(id, a) {
        const c = $(`[data-alternar="${id}"]`); if (!c) return;
        c.innerHTML = `<div class="alternar-barra">${a.estados.map((e, i) => `<button type="button" class="alternar-btn" data-alt="${id}|${i}" aria-pressed="false">${e[0]}</button>`).join('')}</div><div class="alternar-panel" data-alt-panel="${id}" aria-live="polite"></div>`;
        verAlternar(id, 0, null, true);
    }
    function verAlternar(id, i, el, inicial) {
        const a = K.alternar[id];
        $$(`[data-alt^="${id}|"]`).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
        const panel = $(`[data-alt-panel="${id}"]`);
        panel.innerHTML = a.estados[i][1];
        panel.className = 'alternar-panel ' + (a.estados[i][2] || '');
        if (!inicial) animar(panel, { opacity: 0, scale: .98 }, { opacity: 1, scale: 1, duration: .3 });
        marcar(id, i, a.estados.length, inicial ? null : a.desc, el);
    }

    const codPaso = {};
    function pasoCodigo(b) {
        const id = b.dataset.codigoPaso, c = K.codigo[id];
        let k = codPaso[id] || 0;
        if (k >= c.pasos.length) { reiniciarCodigo(id); k = 0; }
        const s = c.pasos[k], lineas = $$(`[data-codigo="${id}"] .linea`);
        lineas.forEach((l, n) => l.classList.toggle('activa', [].concat(s.l).includes(n)));
        const cons = $(`[data-consola="${id}"]`);
        if (cons && s.out !== undefined) { cons.insertAdjacentHTML('beforeend', `<div>${s.out}</div>`); cons.scrollTop = cons.scrollHeight; }
        const nota = $(`[data-codigo-nota="${id}"]`); if (nota) nota.innerHTML = s.nota || '';
        codPaso[id] = k + 1;
        if (codPaso[id] >= c.pasos.length) { b.innerHTML = `${I('rotate-ccw')} Repetir`; if (c.desc) descubrir(c.desc, b); }
        else b.innerHTML = `${I('play')} Siguiente paso`;
    }
    function reiniciarCodigo(id) {
        codPaso[id] = 0;
        $$(`[data-codigo="${id}"] .linea`).forEach(l => l.classList.remove('activa'));
        const cons = $(`[data-consola="${id}"]`); if (cons) cons.innerHTML = '';
        const nota = $(`[data-codigo-nota="${id}"]`); if (nota) nota.innerHTML = K.codigo[id].inicio || '';
    }

    function ejecutarTerminal(b) {
        const [id, i] = b.dataset.cmd.split('|'), t = K.terminal[id], [cmd, salida, nota] = t.cmds[+i];
        const cons = $(`[data-consola="${id}"]`);
        cons.insertAdjacentHTML('beforeend', `<div class="cmd-linea"><span class="prompt">${t.prompt || '$'}</span> ${cmd}</div>${salida ? `<div>${salida}</div>` : ''}`);
        cons.scrollTop = cons.scrollHeight;
        const n = $(`[data-terminal-nota="${id}"]`); if (n) n.innerHTML = nota || '';
        b.classList.add('usado');
        marcar(id, +i, t.min || t.cmds.length, t.desc, b);
    }

    function pintarCheck(id, c) {
        const el = $(`[data-check="${id}"]`); if (!el) return;
        el.innerHTML = c.items.map((it, i) => `<label class="check-item"><input type="checkbox" data-check-i="${id}|${i}"><span><b>${it[0]}</b>${it[1] ? `<small>${it[1]}</small>` : ''}</span></label>`).join('') + `<p class="check-cuenta" data-check-cuenta="${id}" aria-live="polite"></p>`;
        contarCheck(id, null);
    }
    function contarCheck(id, el) {
        const c = K.check[id], n = $$(`[data-check-i^="${id}|"]`).filter(x => x.checked).length, total = c.items.length;
        const msg = n === total ? c.msgs[2] : n >= Math.ceil(total / 2) ? c.msgs[1] : c.msgs[0];
        const out = $(`[data-check-cuenta="${id}"]`);
        out.innerHTML = `<b>${c.etiqueta || 'Cobertura'}: ${n}/${total}</b> ${msg}`;
        out.classList.toggle('completo', n === total);
        if (el && n === total && c.desc) descubrir(c.desc, el);
    }

    function pintarTabla(id, t) {
        const el = $(`[data-tabla="${id}"]`); if (!el) return;
        el.innerHTML = `<table class="tabla-k"><thead><tr>${t.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.filas.map((f, i) => `<tr data-fila-tabla="${id}|${i}" tabindex="0" role="button" aria-expanded="false">${f.map((c, k) => `<td${k === t.oculta ? ' class="oculta"' : ''}>${k === t.oculta ? `<span class="tabla-pista">${t.pista || 'Toca la fila'}</span><span class="tabla-dato">${c}</span>` : c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    }
    function abrirFila(tr) {
        const [id, i] = tr.dataset.filaTabla.split('|'), t = K.tabla[id];
        tr.classList.add('abierta'); tr.setAttribute('aria-expanded', 'true');
        marcar(id, +i, t.filas.length, t.desc, tr);
    }

    /* =====================================================
       MISIONES (XP e insignia solo cuando el OVA comprueba)
       preguntas: la primera opción es la correcta (se mezclan)
       clasifica: cada fila a su categoría · lineas: marcar las líneas pedidas
       ===================================================== */
    function pintarMisiones() {
        Object.entries(K.misiones).forEach(([id, m]) => {
            const c = $(`[data-mision="${id}"]`); if (!c) return;
            if (m.tipo === 'preguntas') c.innerHTML = m.preguntas.map((p, k) => `<div class="pregunta-mision" data-pregunta="${k}"><h3>${k + 1}. ${p.q}</h3>
                ${mezclar(p.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="pregunta-op" data-op-mision="${o.i}">${o.t}</button>`).join('')}<p class="explica" aria-live="polite"></p></div>`).join('');
            if (m.tipo === 'clasifica') c.innerHTML = m.filas.map((f, k) => `<div class="fila-k" data-fila-k="${k}"><span>${f[0]}</span><div>${m.cats.map(([v, n]) => `<button type="button" data-cat="${v}">${n}</button>`).join('')}</div></div>`).join('');
            if (m.tipo === 'lineas') c.innerHTML = `<div class="lineas-k${m.log ? ' log' : ''}">${m.lineas.map((l, k) => `<button type="button" class="linea-k" data-linea-k="${k}" aria-pressed="false"><span class="ln">${k + 1}</span><code>${l}</code></button>`).join('')}</div>
                <div class="fila-centro"><span class="nota-mini" data-lineas-cuenta="${id}">Marcadas: 0</span><button type="button" class="btn" data-lineas-comprobar="${id}">${I('check')} Comprobar</button></div>`;
        });
    }
    function cerrarMision(id, el) {
        const m = K.misiones[id];
        const nueva = completarMision(id, m.insignia, m.xp, el);
        retro(id, true, nueva ? m.fin : '¡Correcto! Ya habías completado esta misión.');
    }
    function responderPregunta(b) {
        const caja = b.closest('[data-pregunta]'), grupo = b.closest('[data-mision]'), id = grupo.dataset.mision, m = K.misiones[id];
        if (caja.classList.contains('resuelta')) return;
        const p = m.preguntas[+caja.dataset.pregunta], i = +b.dataset.opMision, ok = i === 0;
        $$('.pregunta-op', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        $('.explica', caja).innerHTML = p.ops[i][1] || '';
        if (ok) { caja.classList.add('resuelta'); $$('.pregunta-op', caja).forEach(x => { x.disabled = true; }); animar(caja, { scale: 1.03 }, { scale: 1, duration: .35 }); }
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$('.resuelta', grupo).length;
        if (bien === m.preguntas.length) cerrarMision(id, b);
        else retro(id, ok, `Aciertos: ${bien} de ${m.preguntas.length}`);
    }
    function elegirCategoria(b) {
        const fila = b.closest('[data-fila-k]'), grupo = b.closest('[data-mision]'), id = grupo.dataset.mision, m = K.misiones[id];
        if (fila.classList.contains('bien')) return;
        const f = m.filas[+fila.dataset.filaK], ok = b.dataset.cat === f[1];
        $$('button', fila).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        if (ok) $$('button', fila).forEach(x => { x.disabled = true; });
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$('.fila-k.bien', grupo).length;
        if (bien === m.filas.length) cerrarMision(id, b);
        else retro(id, ok, ok ? `${f[2] || '¡Bien!'} <small>(${bien} de ${m.filas.length})</small>` : (f[3] || m.pista || 'Revisa esa fila y vuelve a intentarlo.'));
    }
    function marcarLinea(b) {
        const id = b.closest('[data-mision]').dataset.mision;
        if (b.closest('[data-mision]').classList.contains('completa')) return;
        const on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(on)); b.classList.remove('mal', 'falta');
        $(`[data-lineas-cuenta="${id}"]`).textContent = `Marcadas: ${$$('.linea-k[aria-pressed="true"]', b.closest('[data-mision]')).length}`;
    }
    function comprobarLineas(b) {
        const id = b.dataset.lineasComprobar, m = K.misiones[id], grupo = $(`[data-mision="${id}"]`);
        const marcadas = $$('.linea-k', grupo).filter(x => x.getAttribute('aria-pressed') === 'true').map(x => +x.dataset.lineaK);
        const sobran = marcadas.filter(k => !m.correctas.includes(k)), faltan = m.correctas.filter(k => !marcadas.includes(k));
        $$('.linea-k', grupo).forEach(x => { const k = +x.dataset.lineaK; x.classList.toggle('mal', sobran.includes(k)); x.classList.toggle('ok', marcadas.includes(k) && m.correctas.includes(k)); });
        if (!sobran.length && !faltan.length) {
            grupo.classList.add('completa');
            $$('.linea-k', grupo).forEach(x => { x.disabled = true; });
            cerrarMision(id, b);
            if (m.explica) retro(id, true, `${m.fin} ${m.explica}`);
        } else if (sobran.length) retro(id, false, `La línea ${sobran[0] + 1} no corresponde: ${(m.porque && m.porque[sobran[0]]) || 'revísala otra vez.'}`);
        else retro(id, false, `Vas bien, pero ${faltan.length === 1 ? 'falta 1 línea' : `faltan ${faltan.length} líneas`}. ${m.pista || ''}`);
    }

    function pintarKit() {
        Object.entries(K.revela || {}).forEach(([id, r]) => pintarRevela(id, r));
        Object.entries(K.pasos || {}).forEach(([id, p]) => pintarPasos(id, p));
        Object.entries(K.pestanas || {}).forEach(([id, p]) => pintarPestanas(id, p));
        Object.entries(K.retos || {}).forEach(([id, r]) => pintarReto(id, r));
        Object.entries(K.alternar || {}).forEach(([id, a]) => pintarAlternar(id, a));
        Object.entries(K.codigo || {}).forEach(([id]) => reiniciarCodigo(id));
        Object.entries(K.check || {}).forEach(([id, c]) => pintarCheck(id, c));
        Object.entries(K.tabla || {}).forEach(([id, t]) => pintarTabla(id, t));
        pintarComprueba();
        pintarMisiones();
    }
    function clicKit(b) {
        if (b.dataset.revelaItem) { abrirRevela(b); return true; }
        if (b.dataset.paso) { const [id, i] = b.dataset.paso.split('|'); verPaso(id, +i, b); return true; }
        if (b.dataset.pasoMover) { const [id, d] = b.dataset.pasoMover.split('|'); const n = Math.max(0, Math.min(K.pasos[id].pasos.length - 1, pasoActual[id] + +d)); verPaso(id, n, b); return true; }
        if (b.dataset.pestana) { const [id, i] = b.dataset.pestana.split('|'); verPestana(id, +i, b); return true; }
        if (b.dataset.retoOp) { responderReto(b); return true; }
        if (b.dataset.alt) { const [id, i] = b.dataset.alt.split('|'); verAlternar(id, +i, b); return true; }
        if (b.dataset.codigoPaso) { pasoCodigo(b); return true; }
        if (b.dataset.cmd) { ejecutarTerminal(b); return true; }
        if (b.dataset.opMision !== undefined) { responderPregunta(b); return true; }
        if (b.dataset.cat) { elegirCategoria(b); return true; }
        if (b.dataset.lineaK !== undefined) { marcarLinea(b); return true; }
        if (b.dataset.lineasComprobar) { comprobarLineas(b); return true; }
        return false;
    }
    document.addEventListener('change', e => { if (e.target.dataset.checkI) contarCheck(e.target.dataset.checkI.split('|')[0], e.target); });
    document.addEventListener('click', e => { const tr = e.target.closest('[data-fila-tabla]'); if (tr) abrirFila(tr); });
    document.addEventListener('keydown', e => { const tr = e.target.closest && e.target.closest('[data-fila-tabla]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirFila(tr); } });


    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "El control de versiones es:", "opciones": ["Una herramienta para diseñar interfaces", "Un sistema que registra los cambios de los archivos y permite recuperar versiones", "Un servicio de mensajería para equipos", "Una forma de comprimir archivos"], "correcta": 1, "bien": "Correcto: registra la historia de los archivos y permite recuperar versiones.", "mal": "El control de versiones no es una herramienta de diseño ni de mensajería.", "objetivo": "o1"}, {"pregunta": "Git es un sistema de control de versiones distribuido porque:", "opciones": ["Cada persona tiene una copia completa del historial", "Solo funciona con conexión a internet", "Depende de un único servidor central", "Solo puede usarlo una persona"], "correcta": 0, "bien": "Correcto: en un sistema distribuido cada persona tiene el historial completo.", "mal": "Git es distribuido: no depende de un único servidor central.", "objetivo": "o2"}, {"pregunta": "Según el versionado semántico, si la versión 1.8.3 introduce un cambio incompatible, la nueva versión es:", "opciones": ["1.8.4", "1.9.0", "2.0.0", "1.8.3-beta"], "correcta": 2, "bien": "Correcto: un cambio incompatible incrementa MAJOR.", "mal": "Un cambio que rompe la compatibilidad debe incrementar MAJOR.", "objetivo": "o4"}, {"pregunta": "En GitHub Flow, antes de fusionar una rama con main se recomienda:", "opciones": ["Borrar el historial de la rama", "Copiar los archivos manualmente", "Cambiar el nombre del repositorio", "Abrir un pull request para que otra persona revise los cambios"], "correcta": 3, "bien": "Correcto: el pull request permite revisar antes de fusionar.", "mal": "La revisión se hace mediante un pull request antes de fusionar con main.", "objetivo": "o3"}, {"pregunta": "El archivo CHANGELOG.md sirve para:", "opciones": ["Guardar las contraseñas del proyecto", "Documentar para las personas los cambios relevantes de cada versión", "Reemplazar los commits", "Configurar el servidor"], "correcta": 1, "bien": "Correcto: el changelog documenta para las personas qué cambió en cada versión.", "mal": "El changelog resume los cambios relevantes de cada versión para las personas.", "objetivo": "o4"}, {"pregunta": "Un día antes de la demostración, la nueva versión del MVP falla. ¿Qué es lo más adecuado?", "opciones": ["Volver a la versión etiquetada como estable y corregir el error en una rama aparte", "Rehacer la versión anterior de memoria esa misma noche", "Buscar en los correos un archivo llamado «final_v2»", "Subir la clave de la base de datos para probar más rápido"], "correcta": 0, "bien": "Correcto: con una etiqueta como v1.0.0 se recupera la versión estable de inmediato.", "mal": "Las etiquetas y las ramas permiten volver atrás y corregir sin riesgo.", "objetivo": "o5"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya puedes versionar tu MVP con orden y seguridad." } }
    });
})();
