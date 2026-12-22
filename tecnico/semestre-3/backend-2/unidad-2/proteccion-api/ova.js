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
    "mal": "CORS no autentica ni cifra, y curl puede llamar a la API sin problema. Piensa en qué hace el navegador."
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
    "mal": "401 es falta de autenticación y 500 un fallo interno. Busca el que habla de cantidad."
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
    "mal": "No se trata de memoria ni de ocultar la consulta. ¿Cómo interpreta el motor el valor que recibe?"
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
    "bien": "La traza revela rutas y nombres internos: queda en el registro del servidor.",
    "mal": "El código, un mensaje genérico y un identificador ayudan sin riesgo. ¿Qué dato le serviría a un atacante?"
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
    "mal": "El manejador de errores va al final, y las defensas generales van antes de las rutas."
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
    "mal": "Con cookies, el navegador rechaza el asterisco: la API debe nombrar los orígenes en los que confía."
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
    "mal": "Un operador llega como objeto donde se esperaba un texto o un número. ¿Cómo lo detectas?"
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
 ova.mezclar([1,2]).forEach(i=>{const b=document.createElement('button');b.type='button';b.dataset.respuestaRepaso=String(i);b.textContent=q[i];a.appendChild(b);});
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
// Pregunta corta que aparece al explorar: el descubrimiento se gana al responderla bien.
const COMPRUEBA = {
 "d1": [
  {
   "p": "La API solo permite https://tienda.example. Una página en https://otra.example pide los datos con fetch. ¿Qué pasa en el navegador?",
   "ops": [
    [
     "La página no puede leer la respuesta",
     true,
     "Ese origen no está permitido, así que el navegador bloquea la lectura."
    ],
    [
     "La página lee la respuesta",
     false,
     "Compara el origen de la página con el origen permitido."
    ]
   ]
  }
 ],
 "d3": [
  {
   "p": "Alguien envía como id el texto: 1 OR 1=1. Con la consulta parametrizada, ¿qué hace el motor?",
   "ops": [
    [
     "Lo trata como un valor",
     true,
     "El texto no cambia la consulta: el motor lo toma como un dato y no como SQL."
    ],
    [
     "Lo ejecuta como parte del SQL",
     false,
     "Eso pasa al concatenar. Aquí el valor viaja aparte, en la lista de valores."
    ]
   ]
  }
 ],
 "d4": [
  {
   "p": "Falla la conexión a la base de datos. ¿Qué recibe el cliente?",
   "ops": [
    [
     "500 y “Error interno”",
     true,
     "El cliente sabe que algo falló y el detalle queda en el registro del servidor."
    ],
    [
     "La traza con el nombre del servidor",
     false,
     "Ese detalle le sirve a un atacante. Debe quedar solo en el servidor."
    ]
   ]
  }
 ],
 "d5": [
  {
   "p": "Una solicitud supera el límite de intentos. ¿Llega a la autenticación?",
   "ops": [
    [
     "No, se detiene en el límite",
     true,
     "El límite va antes y responde 429, así que las etapas siguientes no trabajan."
    ],
    [
     "Sí, pasa por todas las etapas",
     false,
     "Mira el orden: ¿qué etapa está antes de la autenticación?"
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
