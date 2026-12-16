(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-proteccion-api-v2',xpMax:170,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "¿Qué protege realmente CORS en una API?",
    "opciones": [
      "Controla si un navegador permite leer la respuesta desde otro origen",
      "Autentica a los usuarios que consumen la API",
      "Bloquea todas las peticiones maliciosas",
      "Cifra los datos entre cliente y servidor"
    ],
    "correcta": 0,
    "objetivo": "o1",
    "bien": "CORS controla la lectura de respuestas entre orígenes en navegadores.",
    "mal": "Repasa el alcance de cada defensa."
  },
  {
    "pregunta": "¿Qué código HTTP se devuelve cuando se excede un límite de rate limiting?",
    "opciones": [
      "200 OK",
      "401 Unauthorized",
      "429 Too Many Requests",
      "500 Internal Server Error"
    ],
    "correcta": 2,
    "objetivo": "o2",
    "bien": "429 indica demasiadas solicitudes.",
    "mal": "Repasa el alcance de cada defensa."
  },
  {
    "pregunta": "¿Por qué son seguras las consultas parametrizadas?",
    "opciones": [
      "Porque usan más memoria",
      "Porque el motor de base de datos trata los valores como datos, no como código",
      "Porque solo funcionan con bases de datos SQL",
      "Porque ocultan la consulta al cliente"
    ],
    "correcta": 1,
    "objetivo": "o3",
    "bien": "Los parámetros separan los valores de la estructura de la consulta.",
    "mal": "Repasa el alcance de cada defensa."
  },
  {
    "pregunta": "En producción, ¿qué información NUNCA debe incluir un mensaje de error al cliente?",
    "opciones": [
      "El código de estado HTTP",
      "Un mensaje genérico como 'Error interno del servidor'",
      "El stack trace con rutas y nombres de base de datos",
      "Un identificador de error para soporte"
    ],
    "correcta": 2,
    "objetivo": "o4",
    "bien": "La traza interna no debe mostrarse al cliente.",
    "mal": "Repasa el alcance de cada defensa."
  },
  {
    "pregunta": "¿Cuál es el orden recomendado de middlewares en Express?",
    "opciones": [
      "Rutas → CORS → autenticación → handler de errores",
      "CORS/seguridad → rate limiting → parseo/autenticación → rutas → handler de errores",
      "Handler de errores → CORS → rutas → autenticación",
      "Autenticación → CORS → rate limiting → rutas"
    ],
    "correcta": 1,
    "objetivo": "o4",
    "bien": "En este ejemplo el manejador de errores se registra después de las rutas.",
    "mal": "Repasa el alcance de cada defensa."
  },
  {
    "pregunta": "¿Cuál configuración de CORS es adecuada cuando la API usa cookies entre orígenes?",
    "opciones": [
      "Access-Control-Allow-Origin: *",
      "Una lista blanca de orígenes con credentials: true",
      "Permitir cualquier método y cabecera",
      "Deshabilitar el preflight OPTIONS"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "Cuando se usan credenciales, se permiten orígenes específicos.",
    "mal": "Repasa el alcance de cada defensa."
  },
  {
    "pregunta": "¿Qué medida ayuda a evitar la inyección de operadores NoSQL?",
    "opciones": [
      "Validar los tipos de entrada",
      "Permitir cualquier objeto recibido",
      "Enviar la traza al cliente"
    ],
    "correcta": 0,
    "objetivo": "o3",
    "bien": "Validar el tipo evita aceptar operadores donde se esperaba un valor.",
    "mal": "Revisa la forma del dato antes de consultar."
  }
];
document.addEventListener('click', event => { const b=event.target.closest('button[data-opcion]'); if (!b) return; const c=b.closest('.m3-caso'); if (!c || c.classList.contains('resuelto')) return; const p=c.dataset.pista; setTimeout(()=>{ const r=c.closest('section').querySelector('.retro'); if(r) r.textContent += ' ' + (b.dataset.opcion === c.dataset.correcta ? p : 'Pista: '+p); },0); }, true);

const secuencias = {"orden1": {"total": 4, "id": "m1", "tipo": "mision", "fin": "¡Correcto! Completaste el recorrido."}};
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
let solicitudesSimuladas = 0;
document.addEventListener('click', e => {
 const b=e.target.closest('button[data-trafico]'); if(!b)return;
 if(b.dataset.trafico==='reiniciar') solicitudesSimuladas=0; else solicitudesSimuladas++;
 const codigo=solicitudesSimuladas===0?'esperando':solicitudesSimuladas<=5?'200 OK':'429 Too Many Requests';
 document.getElementById('estado-trafico').textContent=`Solicitudes: ${solicitudesSimuladas} · Estado: ${codigo}`;
 if(solicitudesSimuladas===6) ova.descubrir('d2',b);
});
const repasoOriginal = [["¿CORS bloquea las peticiones hechas con curl?", "No", "Sí", "CORS controla el acceso a respuestas desde navegadores; no bloquea por sí solo curl."], ["En el ejemplo, ¿cuál es el límite de intentos de login?", "5 por minuto", "100 por minuto", "En el ejemplo se establecen cinco intentos por minuto."], ["¿Las consultas parametrizadas ayudan a prevenir la inyección SQL?", "Sí", "No", "Separan los valores de la estructura de la consulta."], ["¿Debe enviarse al cliente la traza interna en producción?", "No", "Sí", "El cliente recibe un mensaje seguro; el detalle queda en el servidor."], ["¿Un límite de solicitudes ayuda a reducir intentos de fuerza bruta?", "Sí", "No", "Limita la frecuencia de intentos, junto con otras defensas."]];
let indiceRepaso=0;
function pintarRepaso(){
 const p=document.getElementById('pregunta-repaso'), a=document.getElementById('opciones-repaso'), r=document.getElementById('retro-repaso');
 if(!p)return; a.replaceChildren();
 if(indiceRepaso>=repasoOriginal.length){p.textContent='Completaste las cinco preguntas.';return;}
 const q=repasoOriginal[indiceRepaso];p.textContent=`${indiceRepaso+1} de ${repasoOriginal.length}: ${q[0]}`;
 [1,2].forEach(i=>{const b=document.createElement('button');b.type='button';b.dataset.respuestaRepaso=String(i);b.textContent=q[i];a.appendChild(b);});
}
document.addEventListener('click', e=>{
 const b=e.target.closest('button[data-respuesta-repaso]');if(!b)return;
 const q=repasoOriginal[indiceRepaso], r=document.getElementById('retro-repaso');
 if(b.dataset.respuestaRepaso!=='1'){r.textContent='Inténtalo de nuevo. '+q[3];return;}
 r.textContent='Correcto. '+q[3];indiceRepaso++;
 if(indiceRepaso===repasoOriginal.length) ova.completarMision('m4','m4',30,b);
 pintarRepaso();
});

pintarRepaso();
ova.arrancar({alClic: b => { const id=b.dataset.descubrir; if (!id) return; document.getElementById('respuesta-'+id).hidden=false; ova.descubrir(id,b); },quiz:{preguntas:QUIZ,mezclarOpciones:true}});
})();
