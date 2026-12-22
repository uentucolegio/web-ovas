(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-ruteo-middlewares-v1',xpMax:140,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "¿Cuál es el propósito principal del ruteo avanzado en una API REST?",
    "opciones": [
      "Mejorar el rendimiento de la base de datos",
      "Organizar las rutas por responsabilidad funcional para facilitar el mantenimiento",
      "Reducir el número de endpoints en la API",
      "Eliminar la necesidad de middlewares"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "Agrupar rutas por responsabilidad facilita encontrarlas y modificarlas.",
    "mal": "El ruteo no toca la base de datos ni reduce endpoints. Piensa en cómo quedan ordenadas las rutas."
  },
  {
    "pregunta": "¿Qué es un middleware en Express.js?",
    "opciones": [
      "Una función que se ejecuta después del controlador",
      "Una función que se ejecuta entre la recepción de la solicitud y la generación de la respuesta",
      "Un tipo de base de datos",
      "Una herramienta de testing"
    ],
    "correcta": 1,
    "objetivo": "o2",
    "bien": "Puede procesar la solicitud o la respuesta durante la cadena.",
    "mal": "Recuerda el recorrido: solicitud, middleware, controlador, respuesta. ¿En qué punto actúa?"
  },
  {
    "pregunta": "¿Cuántos parámetros tiene un middleware de error en Express?",
    "opciones": [
      "2 parámetros",
      "3 parámetros",
      "4 parámetros (err, req, res, next)",
      "5 parámetros"
    ],
    "correcta": 2,
    "objetivo": "o3",
    "bien": "Express reconoce el manejador de errores por sus cuatro parámetros.",
    "mal": "Un middleware normal recibe req, res y next. El de errores recibe además el error."
  },
  {
    "pregunta": "¿Qué código de estado HTTP deberías usar cuando un recurso no existe?",
    "opciones": [
      "400 Bad Request",
      "401 Unauthorized",
      "403 Forbidden",
      "404 Not Found"
    ],
    "correcta": 3,
    "objetivo": "o3",
    "bien": "404 indica que el recurso no se encontró.",
    "mal": "400 es una solicitud mal hecha, 401 falta de autenticación y 403 falta de permiso. Busca el de “no encontrado”."
  },
  {
    "pregunta": "¿Cuál de los siguientes NO es un uso típico de un middleware?",
    "opciones": [
      "Validación de datos",
      "Autenticación de usuarios",
      "Ejecución de consultas SQL directas",
      "Logging de solicitudes"
    ],
    "correcta": 2,
    "objetivo": "o2",
    "bien": "Las consultas a la base de datos corresponden a la capa de acceso a datos, no a un middleware.",
    "mal": "Validar, autenticar y registrar ocurren antes del controlador. ¿Cuál es trabajo de la capa de datos?"
  },
  {
    "pregunta": "¿Qué tipo de middleware se ejecuta para TODAS las rutas de la aplicación?",
    "opciones": [
      "Middleware a nivel de ruta",
      "Middleware a nivel de router",
      "Middleware a nivel de aplicación",
      "Middleware de error"
    ],
    "correcta": 2,
    "objetivo": "o2",
    "bien": "Con app.use, sin una ruta delante, el middleware se aplica a todas las rutas que se registran después.",
    "mal": "Compara app.use, router.use y el middleware escrito en una sola ruta. ¿Cuál abarca más?"
  },
  {
    "pregunta": "¿Cuál es la ventaja principal de organizar las rutas por recurso?",
    "opciones": [
      "Reduce el tamaño de los archivos",
      "Facilita el trabajo en equipo y el mantenimiento del código",
      "Elimina la necesidad de bases de datos",
      "Aumenta la velocidad de la API"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "Separar por recurso facilita la colaboración y el mantenimiento.",
    "mal": "Los archivos no quedan más pequeños en total ni la API más rápida. Piensa en quienes trabajan en el código."
  }
];
document.addEventListener('click', event => { const b=event.target.closest('button[data-opcion]'); if (!b) return; const c=b.closest('.m3-caso'); if (!c || c.classList.contains('resuelto')) return; const p=c.dataset.pista; setTimeout(()=>{ const r=c.closest('section').querySelector('.retro'); if(r) r.textContent += ' ' + (b.dataset.opcion === c.dataset.correcta ? p : 'Pista: '+p); },0); }, true);

const secuencias = {"orden1": {"total": 4, "id": "d3", "tipo": "desc", "fin": "¡Correcto! Completaste el recorrido."}, "orden2": {"total": 4, "id": "d5", "tipo": "desc", "fin": "¡Correcto! Completaste el recorrido."}};
const avanceSecuencia = {};
document.addEventListener('click', event => {
  const boton = event.target.closest('button[data-secuencia]');
  if (!boton) return;
  const id = boton.dataset.secuencia, cfg = secuencias[id], panel = boton.closest('[data-panel-secuencia]');
  if (!cfg || !panel) return;
  const estado = avanceSecuencia[id] || 0, salida = panel.querySelector('[data-estado-secuencia]');
  if (boton.dataset.paso !== String(estado)) {
    salida.textContent = 'Ese paso todavía no corresponde. Revisa el paso anterior e inténtalo de nuevo.';
    return;
  }
  boton.disabled = true; avanceSecuencia[id] = estado + 1;
  const elegidos = panel.querySelector('[data-orden-elegido]');
  const elemento = document.createElement('li'); elemento.textContent = boton.textContent; elegidos.appendChild(elemento);
  if (avanceSecuencia[id] === cfg.total) {
    salida.textContent = cfg.fin;
    if (cfg.tipo === 'desc') ova.descubrir(cfg.id, boton);
    else ova.completarMision(cfg.id, cfg.id, 30, boton);
  } else salida.textContent = `Paso ${avanceSecuencia[id]} de ${cfg.total} correcto. Elige el siguiente.`;
});
// Pregunta corta que aparece al explorar: el descubrimiento se gana al responderla bien.
const COMPRUEBA = {
 "d1": [
  {
   "p": "¿Qué línea consulta el usuario 7?",
   "ops": [
    [
     "GET /usuarios/7",
     true,
     "GET consulta y la URL señala el usuario 7."
    ],
    [
     "POST /usuarios/7",
     false,
     "POST se usa para crear. Busca el método que consulta."
    ],
    [
     "GET /productos/7",
     false,
     "El método es correcto, pero la URL señala otro recurso."
    ]
   ]
  }
 ],
 "d2": [
  {
   "p": "Debes agregar GET /cosechas/2026. ¿En qué router va?",
   "ops": [
    [
     "cosechasRouter",
     true,
     "La URL empieza por /cosechas, así que va con las demás rutas de ese recurso."
    ],
    [
     "productoresRouter",
     false,
     "Mira la primera parte de la URL: ¿qué recurso nombra?"
    ],
    [
     "pedidosRouter",
     false,
     "Mira la primera parte de la URL: ¿qué recurso nombra?"
    ]
   ]
  }
 ],
 "d4": [
  {
   "p": "Quieres registrar todas las solicitudes que llegan a la API. ¿Dónde pones el middleware?",
   "ops": [
    [
     "En app.use, antes de las rutas",
     true,
     "A nivel de aplicación pasa por él cada solicitud que llega."
    ],
    [
     "En router.use de pedidos",
     false,
     "Así solo registrarías las solicitudes de pedidos."
    ],
    [
     "En una ruta GET",
     false,
     "Así solo registrarías esa ruta."
    ]
   ]
  }
 ]
};
function comprobar(id, boton) {
  const nota = document.getElementById('respuesta-' + id);
  nota.hidden = false;
  if (document.getElementById('comprueba-' + id)) return;
  const caja = document.createElement('div');
  caja.className = 'm3-caso comprueba'; caja.id = 'comprueba-' + id;
  caja.innerHTML = '<p></p><div></div><p class="retro" aria-live="polite"></p>';
  nota.after(caja);
  const [texto, opciones, retro] = caja.children, preguntas = COMPRUEBA[id];
  let n = 0;
  const pintar = () => {
    texto.textContent = (preguntas.length > 1 ? `${n + 1} de ${preguntas.length}: ` : '') + preguntas[n].p;
    opciones.replaceChildren(...ova.mezclar(preguntas[n].ops).map(([rotulo, ok, explica]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = rotulo;
      b.addEventListener('click', () => {
        if (caja.classList.contains('resuelto')) return;
        opciones.querySelectorAll('.mal').forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        retro.className = 'retro ' + (ok ? 'ok' : 'mal');
        retro.textContent = (ok ? 'Correcto. ' : 'Inténtalo de nuevo. ') + explica;
        if (!ok) return;
        if (++n < preguntas.length) { pintar(); texto.tabIndex = -1; texto.focus(); return; }
        caja.classList.add('resuelto'); ova.descubrir(id, b);
      });
      return b;
    }));
  };
  pintar();
}
ova.arrancar({alClic: b => { const id=b.dataset.descubrir; if (!id) return; comprobar(id,b); },quiz:{preguntas:QUIZ,mezclarOpciones:true}});
})();
