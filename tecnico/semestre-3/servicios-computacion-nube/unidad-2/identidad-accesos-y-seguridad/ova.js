/* =========================================================
   OVA «Identidad, accesos y seguridad en la nube» · Familia Sala de máquinas
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-identidad-accesos-y-seguridad-v1',
        xpMax: 170,
        descubrimientos: ['fuga', 'iam', 'politica', 'radio', 'practicas', 'terminal'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { MOVIMIENTO, MOVIL, $, $$, I, descubrir, completarMision, retro, registrar } = ova;

    /* =====================================================
       COMPONENTES DE LA SALA (los mismos en los OVAs de esta materia)
       ===================================================== */
    const espera = ms => new Promise(r => setTimeout(r, MOVIMIENTO ? ms : 0));
    const latido = el => el && gsap.fromTo(el, { scale: 1.12 }, { scale: 1, duration: .35, ease: 'back.out(2)' });
    const sacudir = el => el && gsap.fromTo(el, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });

    // Comprobación breve: explorar no da XP. Al terminar de explorar aparece en la misma lámina
    // la pregunta PREGUNTAS[id]; responderla bien da el descubrimiento (se puede reintentar).
    function comprobar(id, origen) {
        const q = PREGUNTAS[id], lamina = origen && origen.closest('section');
        if (!q || !lamina || ova.estado.descubrimientos[id] || $(`[data-comprueba="${id}"]`)) return;
        const caja = document.createElement('div');
        caja.className = 'comprueba'; caja.dataset.comprueba = id;
        caja.innerHTML = `<button type="button" class="btn btn-alerta comprueba-abrir" aria-expanded="${MOVIL}" aria-controls="comprueba-${id}">${I('search')} Responde y gana 10 XP</button>
            <div class="comprueba-panel" id="comprueba-${id}" role="group" aria-label="Pregunta de comprobación"${MOVIL ? '' : ' hidden'}>
                <p class="comprueba-pregunta">${q.pregunta}</p>
                <div class="comprueba-opciones"></div>
                <p class="retro" aria-live="polite"></p>
            </div>
            <span class="comprueba-aviso" role="status"></span>`;
        const abrir = $('.comprueba-abrir', caja), panel = $('.comprueba-panel', caja), r = $('.retro', caja), ops = $('.comprueba-opciones', caja);
        abrir.addEventListener('click', () => { panel.hidden = !panel.hidden; abrir.setAttribute('aria-expanded', String(!panel.hidden)); });
        ova.mezclar(q.opciones.map((texto, i) => ({ texto, ok: i === 0 }))).forEach(o => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'quiz-opcion'; b.innerHTML = o.texto;
            b.addEventListener('click', () => {
                $$('button', ops).forEach(x => x.classList.remove('mal'));
                b.classList.add(o.ok ? 'ok' : 'mal');
                r.className = 'retro ' + (o.ok ? 'ok' : 'mal'); r.innerHTML = o.ok ? q.bien : q.mal + ' Inténtalo de nuevo.';
                if (!o.ok) return;
                descubrir(id, b);
                const listo = document.createElement('button'); listo.type = 'button'; listo.className = 'btn'; listo.textContent = 'Listo';
                listo.addEventListener('click', () => caja.remove());
                $$('button', ops).forEach(x => { x.disabled = true; }); abrir.hidden = true;
                panel.appendChild(listo); listo.focus({ preventScroll: true });
            });
            ops.appendChild(b);
        });
        lamina.appendChild(caja);
        gsap.from(abrir, { scale: .7, duration: .5, ease: 'back.out(2.5)', clearProps: 'transform' });
        setTimeout(() => { $('.comprueba-aviso', caja).textContent = 'Ya puedes responder la pregunta de esta lámina para ganar 10 XP.'; }, 100);
    }

    // Tarjetas que se voltean: al ver todas las de un grupo aparece su pregunta
    function voltear(b) {
        gsap.to(b, { scaleX: 0, duration: .16, ease: 'power2.in', onComplete: () => {
            b.classList.toggle('volteada');
            gsap.to(b, { scaleX: 1, duration: .24, ease: 'back.out(2)', clearProps: 'transform' });
        } });
        b.dataset.vista = '1';
        const g = b.dataset.grupo;
        if (g && $$(`[data-grupo="${g}"]`).every(a => a.dataset.vista)) comprobar(g, b);
    }

    // Clasificar: cada fila trae data-correcta; terminar todas es un descubrimiento
    function clasificar(b) {
        const fila = b.closest('[data-correcta]'), caja = b.closest('[data-clasifica]');
        if (!fila || !caja || fila.dataset.hecha) return;
        const ok = b.dataset.clas === fila.dataset.correcta;
        fila.dataset.hecha = '1'; fila.dataset.acierto = ok ? '1' : '';
        b.classList.add(ok ? 'ok' : 'mal');
        if (ok) latido(b); else { $(`[data-clas="${fila.dataset.correcta}"]`, fila).classList.add('ok'); sacudir(fila); }
        const filas = $$('[data-correcta]', caja), hechas = filas.filter(f => f.dataset.hecha).length;
        const aciertos = filas.filter(f => f.dataset.acierto).length, fin = hechas === filas.length, id = caja.dataset.clasifica;
        retro(id, ok, `${aciertos} de ${hechas} correctas` + (fin ? (aciertos === filas.length ? ' · ¡Perfecto!' : ' · Revisa las marcadas en verde.') : ''));
        if (fin) descubrir(id, caja);
    }

    // Viaje paso a paso: <div data-viaje="id"> con li[data-paso] (data-valor opcional)
    const viajes = {};
    function viajeIr(caja, k) {
        const lis = $$('[data-paso]', caja), v = $('[data-viaje-valor]', caja);
        lis.forEach((li, i) => { li.classList.toggle('actual', i === k); li.classList.toggle('hecho', i < k); });
        if (lis[k]) gsap.fromTo(lis[k], { x: -10 }, { x: 0, duration: .35, ease: 'power2.out' });
        if (v && lis[k] && lis[k].dataset.valor !== undefined) { v.textContent = lis[k].dataset.valor; latido(v); }
        if (VIAJE_EXTRA[caja.dataset.viaje]) VIAJE_EXTRA[caja.dataset.viaje](k, caja);
    }
    function viajeFin(caja) {
        $$('[data-paso]', caja).forEach(li => { li.classList.remove('actual'); li.classList.add('hecho'); });
        comprobar(caja.dataset.viaje, caja);
    }
    function viajePaso(b) {
        const caja = b.closest('[data-viaje]'), id = caja.dataset.viaje, n = $$('[data-paso]', caja).length;
        if (caja.dataset.corriendo) return;
        const k = Math.min(n - 1, (id in viajes ? viajes[id] : -1) + 1);
        viajes[id] = k; viajeIr(caja, k);
        if (k === n - 1) viajeFin(caja);
    }
    async function viajeTodo(b) {
        const caja = b.closest('[data-viaje]'), id = caja.dataset.viaje, n = $$('[data-paso]', caja).length;
        if (caja.dataset.corriendo) return;
        caja.dataset.corriendo = '1';
        for (let k = 0; k < n; k++) { viajes[id] = k; viajeIr(caja, k); await espera(950); }
        delete caja.dataset.corriendo;
        viajeFin(caja);
    }
    function viajeReiniciar(b) {
        const caja = b.closest('[data-viaje]'), v = $('[data-viaje-valor]', caja);
        if (caja.dataset.corriendo) return;
        viajes[caja.dataset.viaje] = -1;
        $$('[data-paso]', caja).forEach(li => li.classList.remove('actual', 'hecho'));
        if (v) v.textContent = v.dataset.inicio;
        if (VIAJE_EXTRA[caja.dataset.viaje]) VIAJE_EXTRA[caja.dataset.viaje](-1, caja);
    }

    // Terminal con salida de ejemplo (TERMINALES[id] = { prompt, sesion: [ [comando, salida] ], fin })
    async function terminal(b) {
        const caja = b.closest('[data-terminal]'), ses = TERMINALES[caja.dataset.terminal], t = $('.terminal-cuerpo', caja);
        if (caja.dataset.corriendo) return;
        caja.dataset.corriendo = '1'; b.disabled = true; t.innerHTML = '';
        for (const [cmd, salida] of ses.sesion) {
            const linea = document.createElement('div');
            const p = document.createElement('span'); p.className = 'prompt'; p.textContent = ses.prompt;
            const c = document.createElement('span'); linea.append(p, c); t.appendChild(linea);
            for (const ch of cmd) { c.textContent += ch; await espera(18); }
            await espera(300);
            const s = document.createElement('div'); s.className = 'salida' + (salida.startsWith('!') ? ' error' : ''); s.textContent = salida.replace(/^!/, ''); t.appendChild(s);
            t.scrollTop = t.scrollHeight;
            await espera(550);
        }
        const fin = document.createElement('div'); fin.className = 'prompt'; fin.textContent = ses.fin; t.appendChild(fin);
        t.scrollTop = t.scrollHeight;
        delete caja.dataset.corriendo; b.disabled = false; b.innerHTML = `${I('rotate-ccw')} Ejecutar de nuevo`;
        comprobar(caja.dataset.terminal, b);
    }

    // Elige y lee: [data-elige="grupo:clave"] llena la ficha [data-ficha="grupo"]; al ver todas aparece su pregunta
    function elegir(b) {
        const [g, k] = b.dataset.elige.split(':'), d = FICHAS[g][k], caja = $(`[data-ficha="${g}"]`), grupo = $$(`[data-elige^="${g}:"]`);
        grupo.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        b.dataset.vista = '1';
        $('[data-ficha-icono]', caja).innerHTML = I(d.icono);
        $('[data-ficha-capa]', caja).textContent = d.capa;
        $('[data-ficha-nombre]', caja).textContent = d.nombre;
        $('[data-ficha-texto]', caja).innerHTML = d.texto;
        caja.classList.add('activa');
        gsap.fromTo(caja, { x: 18, opacity: .4 }, { x: 0, opacity: 1, duration: .4, ease: 'power2.out' });
        if (ELEGIR_EXTRA[g]) ELEGIR_EXTRA[g](k, b);
        if (grupo.every(x => x.dataset.vista)) comprobar(g, b);
    }

    // Misión de ordenar (ORDENAR[id] = [ [icono, texto], ... ] en el orden correcto)
    const ordenes = {};
    function ordenarIniciar(caja) {
        const id = caja.dataset.ordenar, piezas = ORDENAR[id];
        ordenes[id] = 0;
        $('.m1-ruta', caja).innerHTML = '';
        const mezcla = piezas.map((p, i) => i).sort(() => Math.random() - .5);
        $('.m1-piezas', caja).innerHTML = mezcla.map(i => `<button type="button" data-orden="${i}">${I(piezas[i][0])} ${piezas[i][1]}</button>`).join('');
    }
    function ordenarTocar(b) {
        const caja = b.closest('[data-ordenar]'), id = caja.dataset.ordenar, piezas = ORDENAR[id], n = +b.dataset.orden, k = ordenes[id];
        if (n !== k) {
            b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 600); sacudir(b);
            retro(id, false, k ? `Todavía no. ¿Qué va después de <b>${piezas[k - 1][1]}</b>?` : 'Todavía no. ¿Con qué empieza?');
            return;
        }
        b.disabled = true;
        const ruta = $('.m1-ruta', caja);
        if (k) ruta.insertAdjacentHTML('beforeend', '<span class="flecha-ruta">→</span>');
        const ficha = document.createElement('span'); ficha.className = 'ficha-ruta'; ficha.innerHTML = `${I(piezas[n][0])} ${piezas[n][1]}`; ruta.appendChild(ficha);
        gsap.from(ficha, { scale: .4, opacity: 0, duration: .4, ease: 'back.out(2.5)' });
        ordenes[id] = k + 1;
        if (k + 1 === piezas.length) {
            const nueva = completarMision(id, caja.dataset.insignia, +caja.dataset.puntos, ficha);
            retro(id, true, nueva ? caja.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
        } else retro(id, true, `${k + 1} de ${piezas.length}`);
    }

    function clicComun(b) {
        if (b.dataset.atajo) { voltear(b); return true; }
        if (b.dataset.clas) { clasificar(b); return true; }
        if (b.dataset.elige) { elegir(b); return true; }
        if (b.dataset.orden !== undefined) { ordenarTocar(b); return true; }
        return false;
    }
    const ACCIONES_COMUNES = {
        'viaje-todo': viajeTodo, 'viaje-paso': viajePaso, 'viaje-reiniciar': viajeReiniciar, terminal,
        'ordenar-reiniciar': b => { const c = b.closest('[data-ordenar]'); ordenarIniciar(c); retro(c.dataset.ordenar, true, 'Empieza otra vez.'); }
    };

    /* =====================================================
       LO PROPIO DE ESTE OVA
       ===================================================== */
    // Preguntas de comprobación de los descubrimientos: la primera opción es la correcta (se mezclan al mostrarlas)
    const PREGUNTAS = {
        fuga: { pregunta: 'Descubres que tus claves quedaron en un repositorio público. ¿Qué haces primero?', opciones: ['Revocar las claves en la consola', 'Borrar el archivo del repositorio', 'Volver privado el repositorio'], bien: 'Al revocarlas dejan de servir, aunque un bot ya las haya copiado. Después limpias el repositorio.', mal: 'Eso no inutiliza la copia que ya tienen los bots.' },
        iam: { pregunta: 'Una función Lambda debe leer archivos de S3 sin guardar claves fijas. ¿Qué le asignas?', opciones: ['Un rol con una política de lectura', 'Un usuario con contraseña', 'La cuenta raíz'], bien: 'El servicio asume el rol y recibe permisos temporales; la política dice qué puede hacer.', mal: 'Busca la pieza que asumen los servicios para tener permisos temporales.' },
        politica: { pregunta: 'Con esta política, ¿qué pasa si la función intenta borrar una imagen de <code>imagenes-app</code>?', opciones: ['Se niega, porque solo permite <code>s3:GetObject</code>', 'Se permite, porque el bucket es el correcto', 'Se permite, porque dice <code>Allow</code>'], bien: '<code>Allow</code> solo vale para la acción escrita: leer. Lo que no se permite queda negado.', mal: 'Revisa la línea <code>Action</code>: ¿qué acción aparece?' },
        radio: { pregunta: '¿Por qué con la llave del casillero el robo causó menos daño?', opciones: ['Porque esa credencial solo podía leer un bucket', 'Porque esa credencial tenía una contraseña más larga', 'Porque el atacante no pudo usar la credencial'], bien: 'El atacante sí la usó, pero solo alcanzó lo que ella permitía: ese es el mínimo privilegio.', mal: 'Compara qué recursos quedaron expuestos en cada lado.' },
        practicas: { pregunta: 'Alguien adivinó tu contraseña de AWS, pero no pudo entrar. ¿Qué práctica te protegió?', opciones: ['El MFA', 'Rotar las claves', 'Guardar los secretos en variables de entorno'], bien: 'Sin el código de tu teléfono, la contraseña sola no basta.', mal: 'Busca la práctica que pide algo más que la contraseña.' },
        terminal: { pregunta: '¿Por qué falló la creación del bucket?', opciones: ['Porque la política del usuario solo permite leer S3', 'Porque el nombre del bucket estaba mal escrito', 'Porque CloudShell no puede crear buckets'], bien: '<code>AccessDenied</code> indica falta de permiso: <code>AmazonS3ReadOnlyAccess</code> es solo de lectura.', mal: 'Lee el error de la terminal: dice <code>AccessDenied</code>.' }
    };
    const TERMINALES = {
        terminal: {
            prompt: '[cloudshell-user ~]$ ',
            sesion: [
                ['aws s3 ls --profile estudiante', '2026-03-02 10:14:07 mi-sitio-estatico\n2026-03-05 08:31:52 imagenes-app'],
                ['aws s3 mb s3://bucket-de-prueba --profile estudiante', '!make_bucket failed: s3://bucket-de-prueba An error occurred (AccessDenied) when calling the CreateBucket operation: Access Denied'],
                ['aws ec2 describe-instances --profile estudiante', '!An error occurred (UnauthorizedOperation) when calling the DescribeInstances operation: You are not authorized to perform this operation.']
            ],
            fin: '# Salida de ejemplo: solo funciona lo que permite AmazonS3ReadOnlyAccess.'
        }
    };
    const FICHAS = {
        politica: {
            efecto: { icono: 'check', capa: 'Effect', nombre: 'Efecto: permitir o negar', texto: '<code>Allow</code> permite la acción y <code>Deny</code> la niega. Si nada la permite, queda negada.' },
            accion: { icono: 'hand', capa: 'Action', nombre: 'Acción: qué se puede hacer', texto: '<code>s3:GetObject</code> significa «leer objetos de S3». Nada de borrar ni de crear.' },
            recurso: { icono: 'folder', capa: 'Resource', nombre: 'Recurso: sobre qué exactamente', texto: 'Solo el bucket <code>imagenes-app</code>, no todos los buckets de la cuenta.' }
        }
    };
    const ORDENAR = {};
    const VIAJE_EXTRA = {};
    const ELEGIR_EXTRA = {};

    // La política: se resalta la parte elegida
    ELEGIR_EXTRA.politica = k => $$('[data-parte]').forEach(s => s.classList.toggle('resaltada', s.dataset.parte === k));

    // Radio de impacto: qué queda expuesto con cada llave
    function robo(b) {
        $$('[data-casillero]').forEach(c => c.classList.toggle('expuesto', c.dataset.casillero === '0'));
        $$('[data-maestra]').forEach((c, k) => setTimeout(() => { c.classList.add('expuesto'); latido(c); }, MOVIMIENTO ? k * 120 : 0));
        latido($('[data-casillero="0"]'));
        comprobar('radio', b);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo de ova.json mide.
       La respuesta correcta va primero; el motor mezcla las opciones.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'En el caso de la fuga de credenciales, ¿por qué borrar el archivo del repositorio NO es suficiente?', opciones: ['Porque las claves ya fueron copiadas por bots; hay que revocarlas de inmediato', 'Porque GitHub no permite borrar archivos', 'Porque el archivo se borra solo', 'Porque no pasa nada al exponer claves'], correcta: 0, bien: 'Exacto: la copia ya existe; solo revocar las claves la inutiliza.', mal: 'Recorre otra vez la fuga minuto a minuto.', objetivo: 'o3' },
        { pregunta: '¿Qué es un usuario IAM?', opciones: ['Una identidad con credenciales propias a la que se asignan permisos dentro de la cuenta', 'Un servidor físico', 'Un tipo de base de datos', 'Una región de AWS'], correcta: 0, bien: 'Correcto: es una identidad con sus propias credenciales.', mal: 'Voltea la tarjeta «Usuario».', objetivo: 'o1' },
        { pregunta: '¿Cuándo usarías un ROL IAM en lugar de un usuario?', opciones: ['Para que un servicio o aplicación (como una Lambda) asuma permisos temporalmente sin credenciales guardadas', 'Para que una persona inicie sesión en la consola', 'Nunca, los roles no existen', 'Solo para la facturación'], correcta: 0, bien: 'Así es: los servicios usan roles con permisos temporales.', mal: 'Voltea la tarjeta «Rol».', objetivo: 'o1' },
        { pregunta: 'En una política IAM, ¿qué tres elementos se declaran?', opciones: ['Un efecto, una acción y un recurso', 'Un usuario, una contraseña y una región', 'Un servidor, un puerto y una IP', 'Un precio, una fecha y un límite'], correcta: 0, bien: 'Correcto: permitir o negar, qué acción y sobre qué recurso.', mal: 'Vuelve a la lámina «Así se lee una política».', objetivo: 'o1' },
        { pregunta: 'El principio de mínimo privilegio significa que…', opciones: ['cada usuario o servicio recibe solo los permisos que necesita y nada más', 'todos deben tener acceso de administrador', 'no se asignan permisos a nadie', 'los permisos se dan por orden de llegada'], correcta: 0, bien: 'Exacto: la llave del casillero, no la llave maestra.', mal: 'Repite la simulación del robo de la credencial.', objetivo: 'o2' },
        { pregunta: 'Una función Lambda solo necesita leer imágenes de un bucket. ¿Qué permiso le das?', opciones: ['s3:GetObject solo sobre ese bucket', 'Acceso de administrador a toda la cuenta', 's3:DeleteObject en todos los buckets', 'Permiso para lanzar servidores EC2'], correcta: 0, bien: 'Muy bien: justo lo que necesita, sobre el recurso exacto.', mal: 'Piensa en la acción mínima y en el recurso exacto.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la forma correcta de manejar las credenciales y claves de API en una aplicación?', opciones: ['Leerlas desde variables de entorno, nunca escribirlas en el código', 'Escribirlas directamente en el código fuente', 'Subirlas a un repositorio público por si acaso', 'Compartirlas por chat con el equipo'], correcta: 0, bien: 'Correcto: así nunca viajan a un repositorio.', mal: 'Voltea la tarjeta «Secretos fuera del código».', objetivo: 'o3' },
        { pregunta: '¿Para qué sirve el MFA (autenticación de múltiples factores)?', opciones: ['Para agregar una segunda verificación además de la contraseña, de modo que robarla no baste para entrar', 'Para acelerar el inicio de sesión', 'Para eliminar las contraseñas por completo', 'Para dar permisos de administrador'], correcta: 0, bien: 'Exacto: sin tu teléfono, la contraseña sola no sirve.', mal: 'Voltea la tarjeta «MFA».', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: Object.assign({
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))
        }, {}),
        acciones: Object.assign({}, ACCIONES_COMUNES, { robo }),
        alClic: b => { if (clicComun(b)) return;  },
        alIniciar: () => { $$('[data-ordenar]').forEach(ordenarIniciar);  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Ya diseñas accesos seguros en la nube!' }
        }
    });
})();
