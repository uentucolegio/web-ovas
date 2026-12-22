/* =========================================================
   OVA Permisos, usuarios, chmod, procesos y servicios · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u2-3',
        xpMax: 120,
        descubrimientos: ['permisos', 'duenos'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar, estado, guardar, refrescarProgreso } = ova;

    const vistos = { permisos: new Set(), duenos: new Set() };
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
        { pregunta: "Ejecutas 'ls -l' en tu proyecto y obtienes la línea '-rw-r--r-- 1 deploy deploy 256 jul 20 10:15 .env'. ¿Qué significa exactamente esa cadena de permisos?", opciones: ["Que .env es un directorio y todos sus miembros pueden entrar en él.", "Que .env es un archivo regular: el propietario puede leerlo y escribirlo, mientras que el grupo y el resto de usuarios solo pueden leerlo.", "Que .env solo puede ser leído por el usuario deploy y por nadie más del sistema.", "Que .env es ejecutable por el propietario porque tiene el permiso w."], correcta: 1, bien: "El guion inicial indica archivo regular; rw- es del dueño, r-- del grupo y r-- de los otros.", mal: "Separa la cadena: tipo, dueño, grupo y otros. Un directorio empezaría con d.", objetivo: 'o1' },
        { pregunta: "Debes proteger un archivo .env con las credenciales de la base de datos para que ningún otro usuario del servidor pueda leerlo. ¿Qué permiso numérico corresponde?", opciones: ["chmod 644 .env, porque es el permiso estándar de los archivos de configuración.", "chmod 755 .env, porque así el servidor web puede acceder a las variables.", "chmod 600 .env, porque otorga lectura y escritura solo al propietario (6) y ningún acceso al grupo ni a otros (0 y 0).", "chmod 777 .env, porque garantiza que la aplicación siempre pueda leerlo."], correcta: 2, bien: "6 = 4 + 2 (leer y escribir) para el dueño; los dos ceros dejan sin acceso al grupo y a los otros.", mal: "Si el tercer número es distinto de 0, los otros usuarios tienen algún acceso.", objetivo: 'o1' },
        { pregunta: "Un compañero agregó un usuario a un grupo con 'sudo usermod -G dev-team frontend-dev' y ahora el usuario perdió el acceso a otros recursos. ¿Qué ocurrió?", opciones: ["La opción -G sin -a reemplaza todos los grupos suplementarios del usuario; lo correcto es usar 'usermod -aG' para agregar sin perder los existentes.", "El comando falló porque groupadd debe ejecutarse siempre antes que usermod.", "El usuario perdió su grupo principal porque -G solo funciona con usuarios de servicio.", "Nada, es un comportamiento temporal que se corrige al reiniciar el sistema."], correcta: 0, bien: "-a significa agregar; sin ella, -G deja al usuario únicamente en los grupos que escribiste.", mal: "Compara usermod -G con usermod -aG: ¿qué hace la a?", objetivo: 'o2' },
        { pregunta: "Vas a desplegar una aplicación en un servidor con Nginx y necesitas que el servidor web pueda servir los archivos de /var/www/mi-proyecto-web. ¿Cuál es la instrucción adecuada?", opciones: ["sudo chmod -R 777 /var/www/mi-proyecto-web, para que cualquier usuario pueda acceder sin problemas.", "sudo chown -R www-data:www-data /var/www/mi-proyecto-web, para asignar recursivamente el usuario y grupo con los que se ejecuta el servidor web.", "sudo groupdel www-data, para eliminar restricciones de grupo sobre la carpeta.", "sudo useradd -r www-data, porque el usuario del servidor debe crearse en cada despliegue."], correcta: 1, bien: "chown -R entrega la carpeta y su contenido a www-data, el usuario con que corre Nginx en Debian y Ubuntu, sin abrirla a todos.", mal: "777 deja escribir a cualquiera. Piensa en quién debe ser el dueño de los archivos.", objetivo: 'o3' },
        { pregunta: "¿Por qué en entornos de producción los servicios como Nginx o PostgreSQL se ejecutan con usuarios creados mediante 'useradd -r -s /usr/sbin/nologin'?", opciones: ["Porque los usuarios de servicio consumen menos memoria RAM que los usuarios normales.", "Porque son cuentas de sistema sin inicio de sesión interactivo, lo que reduce el impacto de un posible compromiso de seguridad.", "Porque systemd solo puede iniciar servicios cuyo propietario sea el usuario root.", "Porque sin la opción -r el servicio no puede escuchar en puertos de red."], correcta: 1, bien: "-r crea una cuenta de sistema y nologin impide iniciar sesión con ella, así un atacante gana menos.", mal: "Fíjate en nologin: ¿qué no se puede hacer con esa cuenta?", objetivo: 'o2' },
        { pregunta: "Tu aplicación Node.js quedó ejecutándose en segundo plano y necesitas identificar su PID para detenerla. ¿Qué comando usas?", opciones: ["systemctl list node, porque lista todos los procesos gestionados por el sistema.", "chmod -x node, porque al quitar el permiso de ejecución el proceso se detiene.", "journalctl node, porque muestra el identificador de todos los procesos activos.", "ps aux | grep node, porque muestra una instantánea de los procesos en ejecución filtrada por la palabra node, incluyendo su PID."], correcta: 3, bien: "ps aux muestra todos los procesos con su PID y grep deja solo los que contienen node.", mal: "Necesitas una lista de procesos con su PID, filtrada por nombre.", objetivo: 'o4' },
        { pregunta: "Necesitas detener un servidor web que atiende peticiones activas. ¿Cuál es el procedimiento recomendado?", opciones: ["Usar primero kill -15 (SIGTERM) para permitir una finalización ordenada y recurrir a kill -9 (SIGKILL) solo si el proceso no responde.", "Usar directamente kill -9, porque es la forma más rápida y segura de liberar el puerto.", "Usar kill -0, porque es la única señal que cierra conexiones de red abiertas.", "Reiniciar el servidor completo, ya que no existe forma de detener un proceso individual."], correcta: 0, bien: "SIGTERM permite terminar las peticiones y cerrar en orden; SIGKILL corta sin avisar.", mal: "Primero se pide y solo si no responde se fuerza. ¿Qué señal pide?", objetivo: 'o4' },
        { pregunta: "Tras modificar la configuración de Nginx, el servicio no arranca. ¿Qué secuencia de comandos te permite diagnosticar y resolver el problema?", opciones: ["top y luego chmod 777 sobre el directorio de configuración.", "ps aux | grep nginx y luego rm -rf sobre la carpeta del servicio.", "systemctl status nginx para ver el estado, sudo journalctl -u nginx -n 50 para leer el error concreto y, tras corregirlo, sudo systemctl restart nginx.", "groups nginx y luego usermod -G nginx, porque los fallos de arranque siempre son de grupos."], correcta: 2, bien: "status dice si está activo, journalctl muestra el error y restart aplica la corrección.", mal: "Diagnosticar es mirar el estado y el registro del servicio antes de tocar algo.", objetivo: 'o4' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Controlas permisos y procesos del sistema!' } }
    });

    document.addEventListener('click', e => { const b = e.target.closest('[data-opcion]'); if (b) explicarCaso(b); });
})();
