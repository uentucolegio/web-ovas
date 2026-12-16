(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-arquitectura-v2',xpMax:140,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "¿Por qué una API puede funcionar correctamente y aun así tener una arquitectura inadecuada?",
    "opciones": [
      "Porque usa JavaScript en lugar de TypeScript",
      "Porque mezcla responsabilidades que cambian por razones diferentes en un mismo componente",
      "Porque tiene pocas rutas y pocos archivos",
      "Porque no usa una base de datos en la nube"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "Mezclar responsabilidades hace que cambios diferentes afecten el mismo componente.",
    "mal": "Repasa los ejemplos del contenido."
  },
  {
    "pregunta": "¿Cuál es la diferencia principal entre un controlador y un servicio?",
    "opciones": [
      "El controlador ejecuta las reglas del negocio y el servicio responde HTTP",
      "El controlador gestiona la petición y la respuesta HTTP; el servicio ejecuta las reglas del negocio",
      "El controlador guarda en la base de datos y el servicio define los endpoints",
      "No hay diferencia: son dos nombres para lo mismo"
    ],
    "correcta": 1,
    "objetivo": "o2",
    "bien": "El controlador maneja la petición y la respuesta; el servicio aplica reglas de negocio.",
    "mal": "Repasa los ejemplos del contenido."
  },
  {
    "pregunta": "¿Por qué conviene concentrar las consultas a la base de datos en repositorios?",
    "opciones": [
      "Porque así las consultas corren más rápido",
      "Porque el repositorio es el único archivo que puede usar async/await",
      "Porque separa qué datos se necesitan de cómo se obtienen, y el cambio de persistencia queda localizado",
      "Porque Express lo exige obligatoriamente"
    ],
    "correcta": 2,
    "objetivo": "o2",
    "bien": "El repositorio concentra cómo se obtienen y guardan los datos.",
    "mal": "Repasa los ejemplos del contenido."
  },
  {
    "pregunta": "¿Qué ventaja ofrece organizar un backend mediante módulos (por funcionalidad)?",
    "opciones": [
      "Los archivos relacionados permanecen juntos y es fácil localizar dónde hacer un cambio",
      "Reduce el número de líneas de código a la mitad",
      "Permite que cada módulo use una base de datos distinta sin configurar nada",
      "Elimina la necesidad de usar rutas"
    ],
    "correcta": 0,
    "objetivo": "o3",
    "bien": "Un módulo reúne los archivos relacionados con una funcionalidad.",
    "mal": "Repasa los ejemplos del contenido."
  },
  {
    "pregunta": "En un sistema de reservas, ¿dónde ubicarías la regla 'no se puede reservar un horario ocupado'?",
    "opciones": [
      "En la ruta, porque es lo primero que recibe la petición",
      "En el repositorio, porque hay que consultar los horarios",
      "En el servicio, porque es una regla del negocio",
      "En el controlador, porque decide la respuesta HTTP"
    ],
    "correcta": 2,
    "objetivo": "o4",
    "bien": "La disponibilidad es una regla de negocio y corresponde al servicio.",
    "mal": "Repasa los ejemplos del contenido."
  },
  {
    "pregunta": "¿Por qué crear muchas capas no garantiza una buena arquitectura?",
    "opciones": [
      "Porque las capas siempre hacen el código más lento",
      "Porque una estructura excesivamente fragmentada añade complejidad sin necesidad: la arquitectura debe ser proporcional al proyecto",
      "Porque los patrones solo funcionan con máximo dos capas",
      "Porque Node.js no soporta más de tres carpetas"
    ],
    "correcta": 1,
    "objetivo": "o4",
    "bien": "La estructura debe ser proporcional: demasiadas capas pueden añadir complejidad.",
    "mal": "Repasa los ejemplos del contenido."
  },
  {
    "pregunta": "¿Para qué se separan responsabilidades en una arquitectura backend?",
    "opciones": [
      "Para organizar y mantener el proyecto",
      "Para eliminar todas las rutas",
      "Para evitar usar bases de datos"
    ],
    "correcta": 0,
    "objetivo": "o5",
    "bien": "La separación facilita organizar y mantener el proyecto.",
    "mal": "Repasa el propósito de la arquitectura."
  }
];
document.addEventListener('click', event => { const b=event.target.closest('button[data-opcion]'); if (!b) return; const c=b.closest('.m3-caso'); if (!c || c.classList.contains('resuelto')) return; const p=c.dataset.pista; setTimeout(()=>{ const r=c.closest('section').querySelector('.retro'); if(r) r.textContent += ' ' + (b.dataset.opcion === c.dataset.correcta ? p : 'Pista: '+p); },0); }, true);

const secuencias = {"orden1": {"total": 4, "id": "d2", "tipo": "desc", "fin": "¡Correcto! Completaste el recorrido."}, "orden2": {"total": 4, "id": "m2", "tipo": "mision", "fin": "¡Correcto! Completaste el recorrido."}};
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
const clasificaciones = {"m1": [{"enunciado": "router.post('/reservas', reservaCtrl.crear);", "respuesta": "Ruta", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}, {"enunciado": "const { servicio, fecha, hora } = req.body;", "respuesta": "Controlador", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}, {"enunciado": "res.status(201).json(reserva);", "respuesta": "Controlador", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}, {"enunciado": "if (horarioOcupado(fecha, hora)) throw Error('No disponible');", "respuesta": "Servicio", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}, {"enunciado": "const total = calcularPrecio(servicio, hora);", "respuesta": "Servicio", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}, {"enunciado": "await db.query('INSERT INTO reservas (…)');", "respuesta": "Repositorio", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}], "m2": [{"enunciado": "router.post('/reservas', ctrl.crear)", "respuesta": "Ruta", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}, {"enunciado": "const r = await service.crear(req.body); res.status(201).json(r)", "respuesta": "Controlador", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}, {"enunciado": "if (!disponible(fecha, hora)) throw Error('Ocupado')", "respuesta": "Servicio", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}, {"enunciado": "await Reserva.create({ usuario, fecha, hora })", "respuesta": "Repositorio", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}], "m3": [{"enunciado": "¿reserva.routes.js pertenece al módulo backend de reservas?", "respuesta": "Sí", "opciones": ["Sí", "No"]}, {"enunciado": "¿reserva.controller.js pertenece al módulo backend de reservas?", "respuesta": "Sí", "opciones": ["Sí", "No"]}, {"enunciado": "¿estilos.css pertenece al módulo backend de reservas?", "respuesta": "No", "opciones": ["Sí", "No"]}, {"enunciado": "¿reserva.service.js pertenece al módulo backend de reservas?", "respuesta": "Sí", "opciones": ["Sí", "No"]}, {"enunciado": "¿reserva.repository.js pertenece al módulo backend de reservas?", "respuesta": "Sí", "opciones": ["Sí", "No"]}, {"enunciado": "¿logo.webp pertenece al módulo backend de reservas?", "respuesta": "No", "opciones": ["Sí", "No"]}, {"enunciado": "¿App.jsx pertenece al módulo backend de reservas?", "respuesta": "No", "opciones": ["Sí", "No"]}, {"enunciado": "¿index.html pertenece al módulo backend de reservas?", "respuesta": "No", "opciones": ["Sí", "No"]}, {"enunciado": "No se puede reservar un horario ocupado.", "respuesta": "Servicio", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}, {"enunciado": "INSERT INTO reservas (…)", "respuesta": "Repositorio", "opciones": ["Ruta", "Controlador", "Servicio", "Repositorio"]}]};
const progresoClasificacion = {m1:0,m2:0,m3:0};
function pintarClasificacion(id) {
 const cont=document.querySelector(`[data-clasificador="${id}"]`), idx=progresoClasificacion[id], lista=clasificaciones[id];
 const q=cont.querySelector('[data-clasificador-pregunta]'), area=cont.querySelector('[data-clasificador-opciones]');area.replaceChildren();
 if(idx>=lista.length){q.textContent='Completaste todos los casos.';return;}
 const item=lista[idx];q.textContent=`${idx+1} de ${lista.length}: ${item.enunciado}`;
 item.opciones.forEach(opcion=>{const b=document.createElement('button');b.type='button';b.dataset.clasificar=id;b.dataset.valor=opcion;b.textContent=opcion;area.appendChild(b);});
}
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-clasificar]');if(!b)return;
 const id=b.dataset.clasificar, item=clasificaciones[id][progresoClasificacion[id]], retro=document.querySelector(`[data-clasificador-retro="${id}"]`);
 if(b.dataset.valor!==item.respuesta){retro.textContent='Aún no. Piensa si define la ruta, maneja la petición, aplica reglas o accede a datos.';return;}
 retro.textContent='Correcto: '+item.respuesta+'.';progresoClasificacion[id]++;
 if(progresoClasificacion[id]===clasificaciones[id].length) ova.completarMision(id,id,30,b);
 pintarClasificacion(id);
});
Object.keys(clasificaciones).forEach(pintarClasificacion);

ova.arrancar({alClic: b => { const id=b.dataset.descubrir; if (!id) return; document.getElementById('respuesta-'+id).hidden=false; ova.descubrir(id,b); },quiz:{preguntas:QUIZ,mezclarOpciones:true}});
})();
