(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-validacion-sanitizacion-v2',xpMax:170,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "¿Cuál es la regla de oro al recibir datos en una API REST?",
    "opciones": [
      "Confiar en el cliente",
      "Considerar todo dato potencialmente malicioso",
      "Aceptar cualquier formato",
      "Validar solo los datos del formulario público"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "La entrada recibida no debe considerarse confiable por defecto.",
    "mal": "El formulario no es el único camino: alguien puede enviar datos directamente a la API."
  },
  {
    "pregunta": "¿Qué técnica de validación es más restrictiva y segura?",
    "opciones": [
      "Lista negra",
      "Lista blanca",
      "Validación visual",
      "Validación por tamaño"
    ],
    "correcta": 1,
    "objetivo": "o2",
    "bien": "Una lista permitida acepta únicamente valores definidos.",
    "mal": "Bloquear lo prohibido deja pasar lo que no previste. ¿Qué técnica acepta solo lo que definiste?"
  },
  {
    "pregunta": "La sanitización de datos se encarga de:",
    "opciones": [
      "Rechazar datos inválidos",
      "Eliminar o transformar elementos peligrosos",
      "Generar tokens de sesión",
      "Crear copias de seguridad"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "La sanitización transforma datos según el contexto de uso.",
    "mal": "Rechazar un dato es validar. Sanitizar hace algo distinto con el dato."
  },
  {
    "pregunta": "Para prevenir SQL Injection, la mejor práctica es:",
    "opciones": [
      "Eliminar comillas del input",
      "Usar consultas parametrizadas",
      "Validar solo correos",
      "No usar base de datos"
    ],
    "correcta": 1,
    "objetivo": "o2",
    "bien": "Los parámetros separan el dato de la consulta.",
    "mal": "Quitar comillas deja huecos. Busca la opción que separa el valor de la consulta."
  },
  {
    "pregunta": "¿Qué ataque aprovecha que un dato se muestra en el navegador sin tratamiento?",
    "opciones": [
      "SQL Injection",
      "NoSQL Injection",
      "Cross-Site Scripting (XSS)",
      "Command Injection"
    ],
    "correcta": 2,
    "objetivo": "o2",
    "bien": "XSS puede producirse al insertar contenido inseguro en una página.",
    "mal": "El problema ocurre en la página, no en la base de datos ni en el sistema operativo."
  },
  {
    "pregunta": "En el ejemplo presentado, ¿qué orden se propone para tratar los datos?",
    "opciones": [
      "Usar → validar → sanitizar",
      "Validar → sanitizar → usar",
      "Sanitizar → validar → usar",
      "Rechazar → validar → usar"
    ],
    "correcta": 1,
    "objetivo": "o3",
    "bien": "El dato se comprueba y trata antes de usarlo.",
    "mal": "Primero se comprueba, después se trata y al final se usa."
  }
];
document.addEventListener('click', event => { const b=event.target.closest('button[data-opcion]'); if (!b) return; const c=b.closest('.m3-caso'); if (!c || c.classList.contains('resuelto')) return; const p=c.dataset.pista; setTimeout(()=>{ const r=c.closest('section').querySelector('.retro'); if(r) r.textContent += ' ' + (b.dataset.opcion === c.dataset.correcta ? p : 'Pista: '+p); },0); }, true);

const secuencias = {"orden1": {"total": 4, "id": "d4", "tipo": "desc", "fin": "¡Correcto! Completaste el recorrido."}};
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
document.addEventListener('click', e => {
 if(!e.target.closest('[data-calcular-riesgo]'))return;
 const ids=['origen','longitud','contenido','destino'], v=ids.map(id=>document.getElementById('riesgo-'+id).value), out=document.getElementById('resultado-riesgo');
 if(v.some(x=>!x)){out.textContent='Selecciona una opción en cada campo.';return;}
 const destino=v[3];
 out.textContent=destino==='sql'?'La concatenación SQL es peligrosa: utiliza consultas parametrizadas y valida los tipos.':destino==='comando'?'Ejecutar un comando con datos externos requiere evitar la construcción de comandos y aplicar controles estrictos.':destino==='pantalla'?'Al mostrar el dato, aplica codificación adecuada al contexto para evitar XSS.':'Los parámetros ayudan frente a la inyección SQL; mantén además las validaciones apropiadas.';
 const origen=v[0]==='formulario'?'Incluso el formulario interno necesita validación.':'Valida los datos de este origen antes de utilizarlos.';
 const longitud=(v[1]==='largo'||v[1]==='desconocido')?'Controla también el tamaño de la entrada.':'Aplica el límite de longitud del campo.';
 const contenido=(v[2]==='comillas'||v[2]==='codigo')?'Los caracteres exigen tratamiento según el destino; no son una prueba de ataque por sí solos.':'Comprueba que el contenido cumple las reglas del campo.';
 out.textContent += ` ${origen} ${longitud} ${contenido}`;
});
const repasoOriginal = [["¿Qué técnica puede transformar o retirar etiquetas HTML cuando procede?", "Sanitización", "Validación", "Validar acepta o rechaza el dato; sanitizar lo transforma según dónde se va a usar."], ["¿Qué técnica ayuda a prevenir la inyección SQL?", "Consultas parametrizadas", "Escapar el texto para HTML", "Los parámetros mantienen separados los datos y la consulta."], ["Una lista permitida acepta…", "Solo los valores definidos", "Todo excepto lo prohibido", "Una lista permitida enumera los valores aceptados."], ["¿Qué práctica es riesgosa?", "Concatenar entrada en SQL", "Usar parámetros", "La concatenación puede alterar la consulta."], ["¿Dónde deben aplicarse las validaciones de la API?", "En el servidor", "Solo en el navegador", "El servidor comprueba los datos recibidos."]];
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
   "p": "Llega {\"nombre\": \"Gorra\", \"precio\": -5}. ¿Esta entrada es válida?",
   "ops": [
    [
     "No, el precio no cumple la regla",
     true,
     "El precio debe ser un número positivo, así que la API responde 400."
    ],
    [
     "Sí, los dos campos están completos",
     false,
     "Que estén completos no basta. Compara cada valor con su regla."
    ]
   ]
  }
 ],
 "d2": [
  {
   "p": "Llega estado: \"gratis\". Con la lista [pendiente, pagado], ¿qué hace la API?",
   "ops": [
    [
     "Lo rechaza",
     true,
     "“gratis” no está en la lista de valores permitidos."
    ],
    [
     "Lo acepta porque es texto",
     false,
     "La regla pide más que un texto: debe ser uno de los valores de la lista."
    ]
   ]
  }
 ],
 "d3": [
  {
   "p": "Vas a guardar un comentario en la base de datos. ¿Qué tratamiento usas en la consulta?",
   "ops": [
    [
     "Parámetros",
     true,
     "Para SQL se usan parámetros. Al mostrarlo en la página se codifica para HTML."
    ],
    [
     "Codificar para HTML",
     false,
     "Eso protege la página cuando se muestra el comentario, no la consulta SQL."
    ]
   ]
  }
 ],
 "d5": [
  {
   "p": "¿Cuál de estas consultas es segura?",
   "ops": [
    [
     "\"... WHERE email = $1\", [email]",
     true,
     "El correo viaja aparte de la consulta y no puede cambiarla."
    ],
    [
     "\"... WHERE email = '\" + email + \"'\"",
     false,
     "Aquí el correo se pega al texto SQL y puede cambiar la consulta."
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
