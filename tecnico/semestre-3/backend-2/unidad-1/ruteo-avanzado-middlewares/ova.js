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
    "mal": "Revisa el recorrido de la solicitud y las responsabilidades de cada componente."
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
    "mal": "Revisa el recorrido de la solicitud y las responsabilidades de cada componente."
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
    "mal": "Revisa el recorrido de la solicitud y las responsabilidades de cada componente."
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
    "mal": "Revisa el recorrido de la solicitud y las responsabilidades de cada componente."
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
    "bien": "Una consulta SQL directa no es una función típica de middleware.",
    "mal": "Revisa el recorrido de la solicitud y las responsabilidades de cada componente."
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
    "bien": "El middleware de aplicación puede registrarse para todas las rutas.",
    "mal": "Revisa el recorrido de la solicitud y las responsabilidades de cada componente."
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
    "mal": "Revisa el recorrido de la solicitud y las responsabilidades de cada componente."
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
ova.arrancar({alClic: b => { const id=b.dataset.descubrir; if (!id) return; document.getElementById('respuesta-'+id).hidden=false; ova.descubrir(id,b); },quiz:{preguntas:QUIZ,mezclarOpciones:true}});
})();
