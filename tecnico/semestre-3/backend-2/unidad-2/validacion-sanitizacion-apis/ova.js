(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-validacion-sanitizacion-v2',xpMax:170,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "¿Cuál es la regla de oro al recibir datos en una API REST?",
    "opciones": [
      "Confiar en el cliente",
      "Considerar todo dato potencialmente malicioso",
      "Aceptar cualquier formato",
      "Validar solo al inicio del día"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "La entrada recibida no debe considerarse confiable por defecto.",
    "mal": "Repasa las reglas de entrada y el contexto de uso."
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
    "mal": "Repasa las reglas de entrada y el contexto de uso."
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
    "mal": "Repasa las reglas de entrada y el contexto de uso."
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
    "mal": "Repasa las reglas de entrada y el contexto de uso."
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
    "mal": "Repasa las reglas de entrada y el contexto de uso."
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
    "mal": "Repasa las reglas de entrada y el contexto de uso."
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
const repasoOriginal = [["¿Qué técnica puede transformar o retirar etiquetas HTML cuando procede?", "Sanitización", "Autenticación", "El tratamiento depende del contexto en que se utilizará el dato."], ["¿Qué técnica ayuda a prevenir la inyección SQL?", "Consultas parametrizadas", "Eliminar espacios", "Los parámetros mantienen separados los datos y la consulta."], ["Una lista permitida acepta…", "Solo los valores definidos", "Todo excepto lo prohibido", "Una lista permitida enumera los valores aceptados."], ["¿Qué práctica es riesgosa?", "Concatenar entrada en SQL", "Usar parámetros", "La concatenación puede alterar la consulta."], ["¿Dónde deben aplicarse las validaciones de la API?", "En el servidor", "Solo en el navegador", "El servidor comprueba los datos recibidos."]];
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
