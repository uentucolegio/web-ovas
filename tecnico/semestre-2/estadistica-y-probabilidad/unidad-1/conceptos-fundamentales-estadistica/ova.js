(() => {
'use strict';
const ova = OVA.crear({
  clave: 'ova-conceptos-fundamentales-estadistica-v1', xpMax: 140,
  descubrimientos: ['proceso','grafica','muestra','sesgo','tipos','cero'],
  colores: ['#fde047','#7dd3fc','#86efac','#f9a8d4']
});
const { $, $$, I, descubrir, completarMision, MOVIL, MOVIMIENTO } = ova;
const QUIZ = [
 {pregunta:'¿Cómo puede un colegio de Montería investigar su conexión a internet?', opciones:['Comprar más equipos','Encuestar al alumnado y analizar los fallos','Consultar solo al usuario con mejor conexión','Suponer que todos tienen el mismo problema'], correcta:1, objetivo:'o1', bien:'Los datos de los usuarios permiten fundamentar decisiones.', mal:'Busca evidencia de distintas experiencias.'},
 {pregunta:'De 800 estudiantes se encuesta a 80 sobre lectura. Se quiere conocer a todo el colegio. ¿Cuál es la población estudiantil?', opciones:['Los 80 encuestados','Los libros','Los docentes','Los 800 estudiantes'], correcta:3, objetivo:'o2', bien:'Se busca conocer al conjunto completo de estudiantes.', mal:'Piensa en todos aquellos sobre quienes se quiere concluir.'},
 {pregunta:'En Cereté se eligen 45 de 600 estudiantes para investigar cuánto estudian en casa. ¿Cuál es la muestra?', opciones:['Los 45 seleccionados','Los 600 estudiantes','Las horas de estudio','Todo el alumnado de Cereté'], correcta:0, objetivo:'o2', bien:'La muestra es el subconjunto elegido para observar.', mal:'Identifica solamente a quienes participan.'},
 {pregunta:'Red social favorita (Instagram, Facebook, TikTok o WhatsApp). ¿Qué tipo de variable es?', opciones:['Cuantitativa discreta','Cuantitativa continua','Cualitativa nominal','Cualitativa ordinal'], correcta:2, objetivo:'o3', bien:'Son categorías sin orden natural.', mal:'¿Existe un orden natural entre esas plataformas?'},
 {pregunta:'¿Qué pareja presenta primero una variable cualitativa y luego una cuantitativa?', opciones:['Edad y estatura','Marca de celular y número de mensajes','Color de ojos y red social favorita','Número de hermanos y cantidad de mascotas'], correcta:1, objetivo:'o4', bien:'La marca identifica una categoría y los mensajes se cuentan.', mal:'Busca una categoría seguida de una cantidad.'},
 {pregunta:'¿En qué escala se registra la temperatura de Montería en grados Celsius?', opciones:['Nominal','Ordinal','Razón','Intervalo'], correcta:3, objetivo:'o3', bien:'Las diferencias son uniformes y el cero es convencional.', mal:'Cero grados Celsius no indica ausencia de temperatura.'},
 {pregunta:'Número de hermanos de siete estudiantes: 0, 1, 2, 2, 3, 2, 4. ¿Cuál es la moda?', opciones:['1','2','3','0'], correcta:1, objetivo:'o5', bien:'El 2 aparece tres veces, más que cualquier otro valor.', mal:'Cuenta cuántas veces aparece cada valor.'},
 {pregunta:'La estatura mínima es 1,55 m y la máxima 1,80 m. ¿Cuál es el rango?', opciones:['0,15 m','0,20 m','0,25 m','0,35 m'], correcta:2, objetivo:'o5', bien:'1,80 m − 1,55 m = 0,25 m.', mal:'Resta la estatura mínima a la máxima.'},
 {pregunta:'Una respuesta por estudiante. A pie 12, bicicleta 8, moto 20 y bus 10. ¿Qué significa la frecuencia total de 50?', opciones:['50 categorías','50 estudiantes encuestados','50 variables','50 estudiantes en promedio por categoría'], correcta:1, objetivo:'o5', bien:'Cada estudiante aporta una respuesta. Hay 50 respuestas.', mal:'Cada persona se contabilizó una vez.'},
 {pregunta:'En la encuesta de transporte, ¿para qué sirve un gráfico circular?', opciones:['Comparar valores con máxima precisión','Mostrar evolución durante años','Representar porcentajes del total','Calcular el promedio'], correcta:2, objetivo:'o5', bien:'Cada sector representa una parte del total de respuestas.', mal:'El círculo entero representa el 100 %.'},
 {pregunta:'¿Qué pareja muestra primero una variable cuantitativa discreta y luego una continua?', opciones:['Número de tareas y duración de la conexión','Estatura y número de mensajes','Peso y temperatura','Número de mascotas y cantidad de tareas'], correcta:0, objetivo:'o3', bien:'Las tareas se cuentan por unidades. La duración admite valores intermedios.', mal:'Busca un conteo seguido de una medición que admita fracciones.'}
];
const num = id => Number($('#'+id).value);
const fmt = n => n.toLocaleString('es-CO',{maximumFractionDigits:2});
const hojas = $$('.slides section').filter(s=>!s.querySelector('section'));
const boton = (s,attr='') => '<button type="button" class="op" '+attr+'>'+s+'</button>';
function ir(n){
 const s=hojas[n-1];
 if(MOVIL) s.scrollIntoView({behavior:MOVIMIENTO?'smooth':'instant'});
 else {
   const grupo=s.closest('.slides > section');
   Reveal.slide($$('.slides > section').indexOf(grupo),grupo===s?0:[...grupo.children].indexOf(s));
 }
 s.tabIndex=-1;
 s.focus({preventScroll:true});
}
$$('.barra-nav button').forEach(b=>b.setAttribute('aria-label',b.textContent.trim()));
hojas.forEach((s,i)=>{
 if(i===0)return;
 const nav=document.createElement('div');
 nav.className='pasar';
 nav.innerHTML=boton('← Anterior','aria-label="Anterior" data-go="'+i+'"')+' '+(i+1)+' / 22 '+boton('Siguiente →','data-go="'+(i+2)+'"');
 const next=$(':scope > button[data-go]',s);
 if(next)nav.lastElementChild.replaceWith(next);
 if(i===21)nav.lastElementChild.remove();
 if(i===18)nav.lastElementChild.textContent='Ir a recursos →';
 s.append(nav);
});
const names=['A pie','Bicicleta','Moto','Bus'], base=[6,4,7,3], pal=['#7dd3fc','#f9a8d4','#fde047','#86efac'];
const barras=vals=>vals.map((v,i)=>'<div class="barraDato">'+names[i]+'<span><i style="width:'+100*v/Math.max(...vals,1)+'%;background:'+pal[i]+'"></i></span>'+v+'</div>').join('');
// Una figura representa una respuesta individual. El mismo orden se conserva al agrupar.
const rueda=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#17372e"/>';
const transporte=[
 '<circle cx="35" cy="8" r="5" fill="currentColor"/><path d="M33 17L27 32L17 45M27 32L40 36L44 47M18 27L23 19L33 16L40 25L49 26" stroke-width="5"/>',
 rueda(14,35,11)+rueda(51,35,11)+'<path d="M14 35L25 18L34 35H14M34 35L46 19H25M51 35L43 11H50M20 14H28"/>',
 rueda(12,37,9)+rueda(53,37,9)+'<path d="M53 37L42 12H36M44 17L52 17L49 10M6 22H24M10 37L25 28L31 37H18" stroke-width="4"/><path d="M15 24H28Q32 13 43 21L34 34H22Z" fill="currentColor"/>',
 '<rect x="4" y="9" width="56" height="30" rx="6"/><path d="M5 27H59M17 10V27M30 10V27M43 10V27M49 27V39"/>'+rueda(16,40,6)+rueda(48,40,6)
];
function viaje(i){
 return '<svg class="viaje" role="img" aria-label="'+names[i]+'" viewBox="0 0 66 52" style="color:'+pal[i]+'"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+transporte[i]+'</g></svg>';
}
$$('.nube span').forEach((e,j)=>{
 const i=[0,3,1,2][j];
 e.innerHTML=viaje(i)+names[i];
});
const etapas=[
 ['Recolectar','Pregunta a 20 estudiantes cómo llegan. Registra un solo medio principal por persona.',[0,2,1,2,3,1,0,2,0,2,2,3,1,0,0,2,3,2,0,1].map(i=>'<span>'+viaje(i)+'</span>').join('')+'<div class="claveViajes">'+names.map((n,i)=>viaje(i)+n).join('')+'</div>'],
 ['Organizar','Agrupa las respuestas y cuenta cada grupo.',names.map((s,i)=>'<div class="conteo">'+viaje(i)+s+' · '+base[i]+'</div>').join('')],
 ['Analizar','Compara las frecuencias. La barra más larga corresponde a la moto.',barras(base)],
 ['Interpretar','Compara la frecuencia con el total.',barras(base)]
];
let paso=0, circular=false;
function proceso(){
 const [nombre,desc,html]=etapas[paso];
 $('#pasos').innerHTML=html;
 if(MOVIMIENTO)$('#pasos').animate([{opacity:.35},{opacity:1}],{duration:220});
 $('#proceso').innerHTML='<h3>'+ (paso+1)+' · '+nombre+'</h3>'+desc;
 const cierre=paso===3;
 const izquierda=$('#pasos').parentElement.parentElement;
 (cierre?izquierda:$('#finalPaso').parentElement).prepend($('#proceso'));
 if(cierre)izquierda.append($('#paso'));
 else $('#finalPaso').before($('#paso'));
 $('#pasos').closest('.duo').classList.toggle('decision',cierre);
 if(cierre)$('#pasos').insertAdjacentHTML('beforeend','<div class="conclusion">7 de 20 = 35 %. La moto es el transporte más frecuente, pero no alcanza la mayoría absoluta (más del 50 %).</div>');
 $('#paso').textContent=paso===3?'Repetir':'Siguiente paso';
 $('#finalPaso').hidden=paso!==3;
}
function grafica(){
 const v=base.map((_,i)=>num('v'+i)), n=v.reduce((a,b)=>a+b);
 let p=0;
 const stops=v.map((a,i)=>pal[i]+' '+p+'% '+(p+=100*a/(n||1))+'%');
 $('#grafica').innerHTML=!n?'Añade al menos una respuesta.':circular?'<div class="pie" style="background:conic-gradient('+stops.join(',')+')"></div>':barras(v);
 if(circular&&n){let suma=0;v.forEach((a,i)=>{const ang=2*Math.PI*(suma+a/2)/n;suma+=a;if(a/n>=.06){const tag=document.createElement('span');tag.textContent=i+1;tag.style.left=(50+32*Math.sin(ang))+'%';tag.style.top=(50-32*Math.cos(ang))+'%';$('.pie').append(tag);}});}
 $('#grafica').innerHTML+='<div class="leyenda">'+v.map((a,i)=>'<span style="color:'+pal[i]+'">'+(i+1)+' · '+names[i]+' '+(n?fmt(100*a/n)+' %':'—')+'</span>').join('')+'</div>';
 const lideres=names.filter((_,i)=>v[i]===Math.max(...v));
 $('#total').textContent=n+' respuestas'+(n?(lideres.length>1?' · Empate: ':' · Mayor frecuencia: ')+lideres.join(' y '):' · Sin datos para calcular porcentajes.');
 $$('[data-chart]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.chart===+circular));
}
let orden=Array.from({length:100},(_,i)=>i);
function muestra(){
 const n=num('cantidad');
 $('#dots').innerHTML=orden.map(j=>j<n?'<i class="on">✓</i>':'<i></i>').join('');
 $('#legend').textContent=n===100?'100 de 100 · Censo':n+' con marca · '+(100-n)+' sin seleccionar';
 // Cada posición conserva su respuesta al repetir el sorteo.
 const uso=orden.filter((j,i)=>j<n && (i*37)%100<63).length;
 $('#estimacion').textContent=uso+' de '+n+' usan el celular para estudiar ('+fmt(100*uso/n)+' %). '+(n===100?'El censo da 63 %.':'Sortea otra vez y compara con el censo del 63 %.');
}
const niveles=['Muy insatisfecho','Insatisfecho','Neutral','Satisfecho','Muy satisfecho'];
function iniciarOrden(){
 $('#orden').innerHTML=ova.mezclar(niveles).map(x=>boton(x,'data-nivel="'+niveles.indexOf(x)+'"')).join('');
 $('#ordenMsg').textContent='';
}
const pistas=[['Color favorito',0,'Describe una categoría.'],['Número de seguidores',1,'Podemos contar seguidores.'],['Número de identificación',0,'El código identifica a alguien. Promediar códigos carece de sentido.']];
let pista=0;
function tipos(){
 const [q]=pistas[pista];
 $('#tipos').innerHTML='<p class="tinta">'+q+'</p>'+boton('Cualitativa','data-tipo="0"')+boton('Cuantitativa','data-tipo="1"')+'<div role="status"></div>';
}
function medir(){
 $('#pets').innerHTML='<div class="medidor">'+(I('rabbit').repeat(num('mascotas'))||'0')+'</div>';
 $('#altura').innerHTML='<div class="regla"><span style="left:'+((num('metros')-1.2)*125)+'%">▼</span></div>';
 const t=num('temp'),m=num('minutos');
 $('#term').innerHTML='<div class="tubo"><i style="width:'+t/45*100+'%"></i></div>'+fmt(t)+' − 15 = '+(t-15)+' °C';
 $('#reloj').innerHTML='<div class="reloj" style="--g:'+6*m+'deg"></div>'+m+' ÷ 15 '+(m%3?'≈ ':'= ')+fmt(m/15)+' veces';
 const u=num('ultimo'),a=[2,3,3,4,u].sort((a,b)=>a-b);
 $('#numeros').innerHTML=[2,3,3,4,u].map(v=>'<span>'+v+'</span>').join('');
 $('#resumen').innerHTML='Media · '+(12+u)+' ÷ 5 = '+fmt((12+u)/5)+'<br>Moda · '+([2,4].includes(u)?[3,u].sort().join(' y '):'3')+'<br>Rango · '+a[4]+' − '+a[0]+' = '+(a[4]-a[0])+'<br>Mediana · '+a.join(' · ').replace(/^(\d+ · \d+ · )(\d+)/,'$1<mark>$2</mark>');
}
function actualizar(){
 $$('input[type=range]').forEach(e=>e.nextElementSibling.textContent=fmt(+e.value));
 medir(); grafica(); muestra();
}
$$('input[type=range]').forEach(e=>{
 e.oninput=()=>{
  e.nextElementSibling.textContent=fmt(+e.value);
  if(e.id.startsWith('v')) grafica();
  else if(e.id==='cantidad') muestra();
  else medir();
 };
 e.onkeydown=ev=>ev.stopPropagation();
 e.ontouchstart=ev=>ev.stopPropagation();
});
function alClic(b){
 const d=b.dataset;
 if(d.go)ir(+d.go);
 if('card' in d){ const p=$('span',b); p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden); }
 if(d.t){
  const zona=b.closest('.tabs');
  $$('[data-t]',zona).forEach(e=>e.setAttribute('aria-pressed',e===b));
  $$('[data-panel]',zona).forEach(e=>e.hidden=e.dataset.panel!==d.t);
 }
 if(d.r){
  const a=b.closest('.ask'),ok=d.r===a.dataset.k;
  $('.msg',a).textContent=(ok?'Correcto. '+a.dataset.yes:'Revisa. '+a.dataset.no);
  if(a.dataset.x==='proceso'){
   const motivos=['Tres alumnos usan el bus. Una frecuencia menor no justifica retirar el servicio.',a.dataset.yes,'La encuesta describe hábitos. No justifica imponer un medio de transporte.','Una mayoría absoluta exigiría al menos 11 de los 20 estudiantes.'];
   $('.msg',a).textContent=(ok?'Correcto. ':'Revisa. ')+motivos[+d.r];
   $$('[data-r]',a).forEach(op=>op.setAttribute('aria-pressed',op===b));
  }
  if(ok&&a.dataset.x)descubrir(a.dataset.x,b);
  if(MOVIL) $('.msg',a).scrollIntoView({block:'nearest',behavior:MOVIMIENTO?'smooth':'instant'});
 }
 if(b.id==='paso'){
  paso=(paso+1)%4;
  if(!paso){
   $('#finalPaso .msg').textContent='';
   $$('#finalPaso [data-r]').forEach(op=>op.removeAttribute('aria-pressed'));
  }
  proceso();
  if(paso===3){
   $('#finalPaso button').focus({preventScroll:true});
   if(MOVIL)$('#finalPaso').scrollIntoView({behavior:MOVIMIENTO?'smooth':'instant'});
  }
  else b.focus({preventScroll:!MOVIL});
 }
 if(d.chart){circular=!!+d.chart;grafica();}
 if(b.id==='rest'){base.forEach((v,i)=>$('#v'+i).value=v);circular=false;actualizar();}
 if(b.id==='sort'){orden=ova.mezclar(orden);muestra();}
 if(b.id==='cuarenta'){$('#cantidad').value=40;actualizar();}
 if(d.tipo){
  const [,k,exp]=pistas[pista],ok=+d.tipo===k;
  $('#tipos [role]').textContent=(ok?'Correcto. ':'Revisa. ')+exp;
  if(ok){
   $$('#tipos button').forEach(e=>e.disabled=true);
   if(pista===2)descubrir('tipos',b);
   $('#tipos').insertAdjacentHTML('beforeend',boton(pista===2?'Repetir':'Otra pista','id="otra"'));
  }
 }
 if(b.id==='otra'){pista=(pista+1)%3;tipos();}
 if(b.id==='reorden')iniciarOrden();
 if(d.nivel){
  const i=$$('#orden :disabled').length;
  if(+d.nivel===i){b.disabled=true;b.textContent=(i+1)+' · '+niveles[i];$('#ordenMsg').textContent=i===4?'Correcto. Hay orden, sin distancias definidas.':niveles.slice(0,i+1).join(' → ');}
  else $('#ordenMsg').textContent='Busca el nivel más bajo que queda.';
 }
}
// El arrastre y la selección por teclado comparten la misma asignación.
// El motor sigue siendo la única fuente de logros y XP.
const expediente=ova.estado.expediente ||= {};
const pruebas={};
function mision(id,fichas,destinos,solucion){
 const root=$('#'+id),banco=$('.banco',root),zonas=$('.zonas',root),msg=$('.msg',root);
 let sel=null;
 const registro=expediente[id] ||= {};
 const valida=a=>Array.isArray(a)&&a.length===fichas.length&&a.every(v=>Number.isInteger(v)&&v>=-1&&v<destinos.length);
 const valores=valida(registro.borrador)?registro.borrador.slice():Array(fichas.length).fill(-1);
 pruebas[id]={fichas,destinos,registro,valida};
 function recordar(){registro.borrador=valores.slice();ova.guardar()}
 banco.innerHTML=fichas.map((s,i)=>boton(s,'draggable="true" data-f="'+i+'"')).join('');
 zonas.innerHTML=destinos.map((s,i)=>boton(s+'<span></span>','data-z="'+i+'"')).join('');
 function pintar(){
  $$('[data-f]',root).forEach((b,i)=>{
   b.setAttribute('aria-pressed',sel===i);
   b.classList.toggle('usada',valores[i]>=0&&valores[i]===solucion[i]);
   b.classList.toggle('revisar',valores[i]>=0&&valores[i]!==solucion[i]);
  });
  $$('[data-z]',root).forEach((b,j)=>$('span',b).textContent=fichas.filter((_,i)=>valores[i]===j).join(' · ')||'Coloca aquí');
 }
 function elegir(i){
  sel=i;msg.textContent='Ficha seleccionada: '+fichas[i]+'. Elige un destino.';pintar();
 }
 function mover(j){
  if(sel===null){msg.textContent='Primero selecciona una ficha.';return;}
  if(id==='m2'&&valores.includes(j))valores[valores.indexOf(j)]=-1;
  valores[sel]=j;recordar();
  const razones=id==='m1'?[
   'La red preferida nombra una categoría sin orden.',
   'Los hermanos se cuentan en unidades enteras.',
   'La estatura mide una longitud que admite fracciones.',
   'La marca distingue categorías de celulares.',
   'Las mascotas se cuentan por unidades.',
   'El color identifica una categoría sin jerarquía.'
  ]:['Para la media sumas y divides por el número de datos.',
     'La moda tiene la frecuencia más alta.',
     'El rango es la distancia entre los extremos.',
     'La mediana ocupa el centro de la serie ordenada. Si hay dos datos centrales, promedia ambos.'];
  msg.textContent=(solucion[sel]===j?'Correcto. ':'Revisa la ficha. ')+razones[sel];
  const zona=zonas.children[j];
  zona.classList.remove('espera');
  if(MOVIMIENTO)zona.animate([{transform:'scale(.97)'},{transform:'scale(1)'}],{duration:230});
  sel=null;pintar();
 }
 $$('[data-f]',root).forEach((b,i)=>{
  b.onclick=()=>elegir(i);
  b.ondragend=()=>$$('.espera',root).forEach(z=>z.classList.remove('espera'));
  b.ondragstart=e=>{e.dataTransfer.setData('text/plain',fichas[i]);elegir(i);};
 });
 $$('[data-z]',root).forEach((b,j)=>{
  b.onclick=()=>mover(j);
  b.ondragover=e=>{e.preventDefault();b.classList.add('espera');};
  b.ondragleave=()=>b.classList.remove('espera');
  b.ondrop=e=>{e.preventDefault();mover(j);};
 });
 $('[data-clear]',root).onclick=()=>{valores.fill(-1);recordar();sel=null;msg.textContent='Puedes intentarlo otra vez.';pintar();};
 $('[data-check]',root).onclick=e=>{
  const i=valores.findIndex((v,i)=>v!==solucion[i]);
  if(i<0){
   registro.confirmado=valores.slice();recordar();
   const nueva=completarMision(id,id,40,e.currentTarget);
   msg.textContent='¡Todo correcto! '+(nueva?'Ganaste 40 XP y una insignia.':'Ya recibiste esta recompensa.');
  }else if(id==='m2'){
   msg.textContent=valores[3]>=0?'La mediana es el centro de los datos ordenados. Sustitúyela por otra ficha.':['Media: suma y divide.','Moda: busca la mayor frecuencia.','Rango: resta los extremos.'][i];
  }else msg.textContent='Revisa «'+fichas[i]+'». '+(solucion[i]?'Es un conteo o una medida.':'Es una categoría.');
 };
 pintar();
}
mision('m1',['Red social favorita','Número de hermanos','Estatura (cm)','Marca de celular','Cantidad de mascotas','Color de ojos'],['Cualitativa','Cuantitativa'],[0,1,1,0,1,0]);
mision('m2',['Media','Moda','Rango','Mediana'],['Promedio aritmético de los datos','Valor que más se repite','Diferencia entre máximo y mínimo'],[0,1,2,-1]);
$('#legend').insertAdjacentHTML('afterend','<div id="estimacion" role="status"></div>');
orden=ova.mezclar(orden);
proceso();tipos();iniciarOrden();actualizar();
// Reveal comparte el teclado con controles nativos. Mantener la activación con Enter.
document.addEventListener('keydown',e=>{
 const b=e.target.closest('.slides button,.barra-nav button');
 if(b&&e.key==='Enter'&&!e.repeat){
  e.preventDefault();
  e.stopPropagation();
  b.click();
 }
},true);
// Cuaderno de campo. Ilustraciones vectoriales locales.
const svg=(d,v='0 0 320 150')=>'<svg viewBox="'+v+'" aria-hidden="true" class="dibujo" xmlns="http://www.w3.org/2000/svg">'+d+'</svg>';
const retrato=svg(`
 <circle cx="50" cy="50" r="48" fill="#ffe27c"/>
 <path fill="#142f2c" d="M15 74Q3 8 47 8Q94 3 86 76Z"/>
 <path fill="#138269" d="M8 95Q12 72 42 70H61Q86 72 92 95"/>
 <path fill="#af583a" d="M40 59H60V75Q50 91 40 75Z"/>
 <path fill="#d98156" d="M24 40Q46 34 54 20L76 39Q76 71 51 72Q24 71 24 40"/>
 <g stroke="#102f2d" stroke-width="3" fill="#ffffff35"><circle cx="37" cy="45" r="10"/><circle cx="64" cy="45" r="10"/><path d="M47 44H54"/></g>
 <path stroke="white" fill="none" stroke-width="3" d="M43 59Q51 65 58 58"/>
 <g fill="#132f29"><circle cx="38" cy="46" r="2.5"/><circle cx="63" cy="46" r="2.5"/></g>
 <path d="M31 74L49 98L70 74" fill="none" stroke="#fff9ce" stroke-width="4"/>`,'0 0 100 100');
function guia(texto){
 return '<aside class="lia">'+retrato+'<div><strong>Lía · Analista de campo</strong>'+texto+'</div></aside>';
}
const escenas=[
 `<g transform="rotate(-9 156 75)"><rect x="119" y="9" width="84" height="134" rx="15" fill="#153932"/>
 <rect x="126" y="20" width="70" height="112" rx="9" fill="#95ddcd"/><circle cx="161" cy="68" r="24" fill="#fff"/><path d="M155 55L175 68L155 81Z" fill="#174839"/>
 <path d="M134 110H185" stroke="#fff" stroke-width="6"/><path d="M134 110H169" stroke="#d15a31" stroke-width="6"/></g>
 <g fill="#eb7654"><path d="M78 66Q44 40 60 33Q69 29 78 39Q90 24 99 36Q108 47 78 66"/><circle cx="248" cy="96" r="21"/></g><path d="M244 83L260 96L244 109Z" fill="white"/>`,
 `<circle cx="240" cy="41" r="26" fill="#fabe4e"/><path d="M17 126Q44 81 131 115T304 120V140H17" fill="#68ab81"/>
 <path d="M50 66H270V128H50" fill="#fff7d2"/><path d="M39 66L65 42H254L280 66" fill="#c56b49"/>
 <path d="M118 128V52L160 21L202 52V128" fill="#ffc975"/><path d="M109 57L160 18L211 57" fill="none" stroke="#193e33" stroke-width="7"/>
 <circle cx="160" cy="57" r="14" fill="white"/><path d="M160 46V57L167 61" stroke="#153932" stroke-width="3" fill="none"/>
 <path d="M142 128V86H178V128" fill="#193e33"/>`+[65,91,214,240].map(x=>'<rect x="'+x+'" y="80" width="16" height="25" fill="#489ca7"/>').join(''),
 `<circle cx="79" cy="45" r="23" fill="#ffd555"/><path d="M0 104Q64 48 155 90T320 60V150H0" fill="#81bb77"/><path d="M0 142L142 88L85 150M188 150L180 88L282 150" fill="#367960"/>
 <path d="M81 49H239V132H81" fill="#fff7d2"/><path d="M65 55L85 20H235L255 55" fill="#df6346"/>
 <path d="M103 20L90 55H115L124 20M148 20L144 55H174L171 20M195 20L204 55H230L216 20" fill="#fff1b2"/>
 <path d="M93 91H226V134H93Z" fill="#af6545"/><path d="M93 114H226" stroke="#743e30" stroke-width="4"/>`+Array.from({length:7},(_,i)=>'<ellipse cx="'+(102+i*19)+'" cy="84" rx="11" ry="14" fill="'+(i%2?'#ef9244':'#ffce45')+'"/>').join('')
];
$$('[data-card]').forEach((b,i)=>{
 $('.ico',b)?.remove();
 b.insertAdjacentHTML('afterbegin',svg(escenas[i]));
});
$('.portada .pista').insertAdjacentHTML('afterend',guia('¿Puedes conocer al grupo sin preguntarles a todos?'));
$('.plantel').innerHTML=svg(escenas[1])+'<div class="aulas"><b>100 estudiantes</b><span>¿A quiénes se refiere el estudio?</span></div>';

$('.objetivos').insertAdjacentHTML('afterend',guia('Empieza por definir a quién estudias. Después decide qué vas a medir.'));
$('#orden').parentNode.insertAdjacentHTML('beforeend',guia('En una finca del Sinú, la madurez del mango también se ordena: verde, pintón y maduro.'));
$('#tipos').insertAdjacentHTML('afterend',guia('En el mercado de Montería, la variedad de mango es una categoría. Los kilos vendidos son una medida.'));
const ruta=[['proceso',4,'Proceso'],['grafica',5,'Gráficas'],['muestra',7,'Muestra'],['sesgo',8,'Sesgo'],['tipos',10,'Variables'],['cero',14,'Escalas'],['m1',17,'Clasificar'],['m2',18,'Definir']];
const academia=hojas[15];
$('.fila',academia).remove();
academia.insertAdjacentHTML('beforeend','<div class="mapa" aria-label="Ruta de investigación">'+ruta.map(([id,n,s],i)=>boton('<span>'+(i<6?i+1:'M'+(i-5))+'</span>'+s,'data-go="'+n+'" data-meta="'+id+'"')).join('')+'</div>');
const medallas=[
 ['#ffd46b','<path d="M30 34H70V48Q50 67 30 48Z" fill="#264638"/><circle cx="39" cy="42" r="5" fill="#fff"/><path d="M52 40H65M52 46H61" stroke="white" stroke-width="3"/>'],
 ['#81dced','<path d="M30 63V49H40V63M45 63V37H55V63M60 63V28H70V63" fill="#164438"/>'],
 ['#fdaf9b','<circle cx="47" cy="43" r="16" stroke="#173b30" stroke-width="6" fill="#fff7"/><path d="M59 55L70 66" stroke="#173b30" stroke-width="8" stroke-linecap="round"/>']
];
$$('.insignia').forEach((e,i)=>{
 const [color,fig]=medallas[i];
 $('i,svg',e)?.remove();
 e.insertAdjacentHTML('afterbegin',svg('<path d="M29 59L21 96L43 86L50 98L57 86L79 96L71 59Z" fill="#32695a"/><path d="M50 4L80 16L92 47L78 75L50 86L22 75L8 47L20 16Z" fill="'+color+'" stroke="#193e33" stroke-width="4"/><circle cx="50" cy="45" r="32" fill="none" stroke="#fff" stroke-width="2"/>'+fig,'0 0 100 100'));
 e.insertAdjacentHTML('beforeend','<em></em>');
});
function progreso(){
 for(const b of $$('[data-meta]')){
  const id=b.dataset.meta,ok=!!(ova.estado.descubrimientos[id]||ova.estado.misiones[id]);
  b.classList.toggle('logrado',ok);
  b.setAttribute('aria-label',b.textContent+(ok?' · completado':' · pendiente'));
 }
 for(const e of $$('.insignia')){
  const ok=!!ova.estado.insignias[e.dataset.insignia];
  $('em',e).textContent=ok?'✓ Desbloqueada':'Bloqueada';
 }
 for(const a of $$('.descubre-chip')){
  const id=ruta.find(r=>hojas[r[1]-1]===a.closest('section'))[0];
  a.textContent=(ova.estado.descubrimientos[id]?'✓ Resuelto':'Reto · 10 XP')+' · '+ova.estado.xp+'/140 XP';
 }
}
progreso();
for(const event of ['ova:descubrimiento','ova:mision'])document.addEventListener(event,()=>queueMicrotask(progreso));
const dibujos=[
 '<path d="M11 11H53V44H32L18 55V44H11Z"/><path d="M32 37Q13 20 25 19L32 23Q42 14 44 24Q45 29 32 37Z" fill="#ec8262"/>',
 '<circle cx="22" cy="19" r="9"/><circle cx="45" cy="24" r="7"/><path d="M6 53V44Q21 21 37 44V53ZM36 39Q51 28 58 44V53H37"/>',
 '<path d="M13 6H34V58H13ZM22 16H34M26 26H34M22 36H34M26 46H34M49 7V57M42 14L49 7L56 14M42 50L49 57L56 50"/>',
 '<rect x="15" y="4" width="34" height="56" rx="7"/><path d="M26 10H38M27 53H37"/><circle cx="32" cy="31" r="8" fill="#76c8bc"/>',
 '<circle cx="12" cy="26" r="5"/><circle cx="26" cy="15" r="6"/><circle cx="42" cy="16" r="6"/><circle cx="54" cy="28" r="5"/><path d="M18 39Q32 18 46 39Q57 59 32 52Q6 60 18 39Z" fill="#f5b95d"/>',
 '<path d="M4 32Q32 -3 60 32Q32 67 4 32Z"/><circle cx="32" cy="32" r="13" fill="#76c8bc"/><circle cx="32" cy="32" r="5" fill="#193e33"/>'
];
$$('#m1 [data-f]').forEach((b,i)=>b.insertAdjacentHTML('afterbegin',svg('<g stroke="#163f35" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" fill="#fff6d9">'+dibujos[i]+'</g>','0 0 64 64')));
$$('#m2 [data-z]').forEach((b,i)=>b.insertAdjacentHTML('afterbegin','<small>Pista 0'+(i+1)+' · '+['(2 + 3 + 4) ÷ 3','2   3   3   4','8 − 2'][i]+'</small>'));
hojas[17].querySelector('.lead').textContent='Resuelve tres pistas. Arrastra los términos o elige una ficha y su destino. Uno de los cuatro términos sobra.';
const video=$('.recursos li'),link=$('a',video);
link.insertAdjacentHTML('afterbegin',svg('<g fill="#8ad6bb">'+Array.from({length:24},(_,i)=>'<circle cx="'+(24+i%6*20)+'" cy="'+(36+Math.floor(i/6)*24)+'" r="7" fill="'+(i%4?'#a4e6d8':'#ffde62')+'"/>').join('')+'</g><circle cx="231" cy="73" r="43" fill="#fff"/><path d="M220 51L252 73L220 95Z" fill="#174839"/>'));
video.prepend(link);
$('p',video).textContent='Matemáticas Mister Juan · Aprende a distinguir el grupo estudiado, la selección y la característica registrada.';
$('.recursos li+li').insertAdjacentHTML('afterbegin',svg(escenas[1]));
// La evaluación sigue a cargo del motor. El cuaderno aporta evidencias y repaso.
const repasar=[['Proceso',4],['Población',6],['Muestra',7],['Nominal',11],['Variables',10],['Escalas',13],['Moda',15],['Rango',15],['Frecuencia',5],['Proporciones',5],['Conteo y medida',12]];
const quizBox=$('[data-quiz-tarjeta]');
const errores=new Set();
const evidencias=[svg(escenas[0]),'800 estudiantes<br>↓<br>80 encuestados','600 estudiantes<br>↓<br>45 seleccionados',svg(escenas[0]),'¿Categoría?<br>¿Cantidad?','Montería<br>15 °C → 30 °C','0 · 1 · 2 · 2<br>3 · 2 · 4','1,55 m ↔ 1,80 m','<table><caption>Transporte</caption>'+names.map((n,i)=>'<tr><th>'+n+'</th><td>'+[12,8,20,10][i]+'</td></tr>').join('')+'</table>','<div class="rueda"></div>50 respuestas','1 · 2 · 3<br>↔<br>1,20 a 1,80 m'];
const avance=document.createElement('output');
$('.quiz-puntos').after(avance);
const actualizarQuiz=()=>{
 const final=$('.quiz-final');
 const n=$$('.quiz-puntos .ok,.quiz-puntos .mal').length;
 avance.textContent=n+' de 11 completadas';
 if(final){
  if($('.repaso',final))return;
  const destinos=errores.size?[...errores]:[0,4,10];
  final.insertAdjacentHTML('beforeend','<div class="repaso"><strong>'+(errores.size?'Conceptos por reforzar':'¡Caso resuelto! Sigue practicando')+'</strong><div>'+destinos.map(i=>boton(repasar[i][0],'data-go="'+repasar[i][1]+'"')).join('')+'</div></div>');
  return;
 }
 const q=$('h3',quizBox);
 if(!q||$('.evidencia',quizBox))return;
 const i=parseInt(q.textContent)-1;
 if(i===0)errores.clear();
 quizBox.insertAdjacentHTML('afterbegin','<div class="evidencia">'+evidencias[i]+'</div>');
 if(i&&hojas[18].classList.contains('present')){q.tabIndex=-1;q.focus({preventScroll:true});}
};
document.addEventListener('ova:respuesta',({detail})=>{
 if(!detail.correcta){
  errores.add(detail.indice);
  queueMicrotask(()=>{
   const r=$('[data-quiz-retro]');
   if(r?.classList.contains('mal')&&r.textContent&&!r.dataset.detalle){
    r.dataset.detalle='1';
    r.textContent+=' '+QUIZ[detail.indice].bien;
   }
  });
 }
 queueMicrotask(actualizarQuiz);
});
new MutationObserver(actualizarQuiz).observe(quizBox,{childList:true});


// Expediente local. La previsualización y la descarga usan el mismo lienzo.
const archivo=document.createElement('dialog');
archivo.id='expediente';archivo.setAttribute('aria-labelledby','tituloCaso');
archivo.innerHTML=`
<header><h2 id="tituloCaso">Mi informe de investigación</h2><button type="button" id="cerrarCaso" autofocus>Cerrar ×</button></header>
<div class="carpeta"><div class="fichaCaso">
<div class="resumenCaso"><b id="avanceCaso"></b><progress aria-label="Experiencia de la investigación" max="140"></progress><span id="pistasCaso"></span></div>
<div id="sinRegistro" hidden></div><label>Nombre opcional<input id="autorCaso" maxlength="80" autocomplete="off" placeholder="Tu nombre"></label>
<div class="consejoCaso">${retrato}<span><b>Lía · Analista de campo</b>¿Qué investigarías en tu comunidad? Explica qué datos recogerías y cómo los clasificarías.</span></div>
<label>Mi reflexión<textarea id="notaCaso" maxlength="600" rows="4" placeholder="En mi colegio investigaría…"></textarea></label>
<small id="guardadoCaso"></small>
<button type="button" id="pngCaso">Descargar expediente PNG</button>
<div role="status" id="avisoCaso"></div>
<details><summary>Consultar evidencias en texto</summary><div id="textoCaso"></div></details>
</div><div class="vistaCaso"><button type="button" aria-pressed="false" id="zoomCaso">Ampliar vista previa</button>
<div class="papelCaso" tabindex="0" aria-label="Vista previa desplazable"><canvas role="img" aria-label="Informe de nueve apartados. Disponible también en Consultar evidencias en texto."></canvas></div></div></div>`;
document.body.append(archivo);
const campo=s=>archivo.querySelector(s),autor=campo('#autorCaso'),nota=campo('#notaCaso'),papel=campo('canvas'),zoom=campo('#zoomCaso');
const E=ova.estado;
for(const n of [16,18]){
 const lead=hojas[n-1].querySelector('.lead');
 lead.classList.add('conCaso');
 const label=document.createElement('span');
 label.textContent=n===16?'Elige una parada. Cada pista vale 10 XP y cada misión, 40 XP.':'Elige o arrastra cada término a su pista. Sobra uno.';
 const abrir=document.createElement('button');abrir.className='btn abrirCaso';abrir.type='button';abrir.textContent='Mi informe de investigación';abrir.setAttribute('aria-haspopup','dialog');
 abrir.onclick=()=>{
  autor.value='';nota.value=expediente.nota||'';zoom.setAttribute('aria-pressed','false');zoom.textContent='Ampliar vista previa';
  campo('details').open=false;campo('#avisoCaso').textContent='';archivo.showModal();archivo.scrollTop=0;estadoNota();dibujarCaso();
  campo('.papelCaso').scrollTo(0,0);
 };
 lead.replaceChildren(label,abrir);
}
campo('#cerrarCaso').onclick=()=>archivo.close();
archivo.addEventListener('keydown',e=>e.stopPropagation());
zoom.onclick=()=>{
 const grande=zoom.getAttribute('aria-pressed')!=='true';
 zoom.setAttribute('aria-pressed',grande);zoom.textContent=grande?'Reducir vista previa':'Ampliar vista previa';
};
function estadoNota(){
 let guardada=false;
 try{guardada=JSON.parse(localStorage.getItem('ova-conceptos-fundamentales-estadistica-v1'))?.expediente?.nota===nota.value}catch{}
 campo('#guardadoCaso').textContent=nota.value.length+'/600 · '+(guardada?'Reflexión guardada en este navegador.':nota.value?'No se pudo guardar. Descarga tu copia.':'El nombre solo se usa en esta vista y el PNG.');
}
let esperaCaso;
autor.oninput=nota.oninput=()=>{
 expediente.nota=nota.value;ova.guardar();estadoNota();campo('#avisoCaso').textContent='';
 clearTimeout(esperaCaso);esperaCaso=setTimeout(dibujarCaso,160);
};
const ilustracion=source=>new Promise(resolve=>{
 const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source);
});
let arteCaso,versionCaso=0;
async function dibujarCaso(){
 const turno=++versionCaso;
 arteCaso ||= Promise.all([retrato,...$$('.insignia svg').map(e=>e.outerHTML)].map(ilustracion));
 const [lia,...sellos]=await arteCaso;
 if(turno!==versionCaso)return;
 const verdes='#103f35',verde='#126452',oro='#ffda70',tinta='#193f37',gris='#465e59',menta='#dcf1e7',crema='#fffbef';
 const g=papel.getContext('2d'),res=[],cola=[];
 const pct=(100*E.xp/140).toLocaleString('es-CO',{maximumFractionDigits:1})+' %';
 const pistas=ruta.slice(0,6).map(([k,,s])=>[s,!!E.descubrimientos[k]]);
 const ganadas=$$('.insignia').map(e=>[$('b',e).textContent,!!E.insignias[e.dataset.insignia]]);
 const antiguas=['m1','m2'].filter(id=>E.misiones[id]&&!pruebas[id].valida(pruebas[id].registro.confirmado));
 const avisoHistoria=campo('#sinRegistro');
 avisoHistoria.hidden=!antiguas.length;
 avisoHistoria.textContent='Logro conservado sin respuestas guardadas · '+antiguas.map(id=>id.toUpperCase()).join(' y ')+'. Puedes repetir la misión para documentarla sin sumar XP.';
 const total=a=>a.filter(x=>x[1]).length;
 campo('#avanceCaso').textContent=E.xp+' / 140 XP  ·  '+pct;campo('progress').value=E.xp;
 campo('#pistasCaso').textContent=total(pistas)+'/6 pistas · '+['m1','m2'].filter(id=>E.misiones[id]).length+'/2 misiones · '+total(ganadas)+'/3 insignias';
 const caja=(x,y,w,h,c,r=0)=>cola.push(()=>{g.fillStyle=c;g.beginPath();if(r&&g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()});
 const letra=(s,b)=> (b?'bold ':'')+s+'px Arial, sans-serif';
 const t=(str,x,y,s=26,c=tinta,b=false,align='left')=>cola.push(()=>{g.font=letra(s,b);g.fillStyle=c;g.textAlign=align;g.fillText(str,x,y)});
 const img=(a,x,y,w)=>{if(a)cola.push(()=>g.drawImage(a,x,y,w,w))};
 const lineas=(str,w,s)=>{
  g.font=letra(s,false);let out=[];
  for(const par of str.split(/\r?\n/)){
   let row='';
   for(const word of par.split(/\s+/)){
    if(row&&g.measureText(row+' '+word).width>w){out.push(row);row=''}
    if(row)row+=' ';
    for(const ch of word){if(g.measureText(row+ch).width>w){out.push(row);row=''}row+=ch}
   }
   out.push(row)
  }
  return out
 };
 let y=0;
 const titulo=(num,label)=>{caja(50,y,56,40,oro,10);t(num,78,y+29,24,tinta,true,'center');t(label,122,y+30,31,verdes,true);res.push('\n'+num+' · '+label);y+=60};
 const fecha=new Date().toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'});
 const nombre=autor.value.trim()||'Sin nombre';
 const reflexion=nota.value.trim().replace(/\n{3,}/g,'\n\n')||'Reflexión pendiente.';
 caja(0,0,1080,238,verdes);caja(48,26,410,43,oro,9);t('ARCHIVO   /   ESTADÍSTICA   01',67,56,23,tinta,true);
 t('Informe del detective',48,132,57,'white',true);t('de datos',48,197,57,oro,true);
 t('Montería · Córdoba',360,194,26,'#afe5ce');
 const sello=E.xp===140?'RUTA COMPLETA':E.xp?'EN CURSO':'CASO ABIERTO';
 cola.push(()=>{
  g.save();g.translate(594,47);g.rotate(-.055);g.strokeStyle='#a2ead4';g.lineWidth=3;
  g.strokeRect(-111,-22,222,44);g.setLineDash([4,5]);g.strokeRect(-105,-16,210,32);
  g.fillStyle='#a2ead4';g.font=letra(20,true);g.textAlign='center';g.fillText(sello,0,7);g.restore()
 });
 // Carpeta, fichas y lupa sobre la pizarra.
 caja(773,66,223,130,'#d99a30',16);caja(773,46,91,55,'#d99a30',13);caja(795,39,173,133,'white',9);
 [45,75,58,89].forEach((h,i)=>caja(810+i*37,148-h,23,h,i%2?verde:'#ecaa38',4));
 caja(756,132,240,70,oro,14);t('PISTAS',781,177,24,tinta,true);
 cola.push(()=>{g.strokeStyle='#74dec2';g.lineWidth=17;g.beginPath();g.arc(928,105,58,0,Math.PI*2);g.moveTo(970,147);g.lineTo(1031,208);g.stroke()});
 y=264;titulo('01','Ficha de investigación');t(fecha,1025,y-31,24,gris,false,'right');
 res.push(nombre+' · '+fecha);
 for(const line of lineas(nombre,947,31)){t(line,57,y+18,31);y+=39}
 y+=18;titulo('02','Pistas del recorrido');
 pistas.forEach(([s,ok],i)=>{const x=52+i%3*330,z=y+Math.floor(i/3)*85;
 caja(x,z,314,74,ok?menta:'#e8e9df',12);caja(x,z,8,74,ok?verde:'#a8aea5',4);
 t(s,x+24,z+30,26,tinta,true);t(ok?'Resuelta · 10 XP':'Pendiente',x+24,z+59,22,gris);res.push(s+' · '+(ok?'Resuelta':'Pendiente'))});
 y+=191;
 let counts=[0,0],origen='';
 for(const id of ['m1','m2']){
  const {registro,fichas,destinos,valida}=pruebas[id],primera=id==='m1',completa=!!E.misiones[id];
  const acreditada=completa&&valida(registro.confirmado),borrador=valida(registro.borrador)&&registro.borrador.some(i=>i>=0);
  const datos=acreditada?registro.confirmado:borrador?registro.borrador:null;
  const estado=completa?'Completada · 40 XP':datos?'En progreso':'Pendiente';
  titulo(primera?'03':'04',primera?'Misión 1 · Clasificación de variables':'Misión 2 · Definiciones');
  t(estado,1026,y-30,24,verde,true,'right');res.push(estado);
  const aviso=acreditada?'Última entrega correcta. Los reintentos no sustituyen esta evidencia.':completa?'Respuestas históricas sin registrar.'+(datos?' Se muestra el nuevo borrador.':'') :datos?'Borrador sin validar. Revisa las asignaciones antes de confirmar.':'Aún no hay respuestas registradas.';
  t(aviso,55,y+9,23,gris);res.push(aviso);y+=29;
  if(datos){
   const filas=primera?fichas.map((f,i)=>[f,destinos[datos[i]]]):destinos.map((s,j)=>[s,fichas[datos.indexOf(j)]]);
   filas.forEach(([l,r],i)=>{caja(52,y,976,43,i%2?'#f5efdf':'white',5);t(l,68,y+30,25);t(r||'Sin asignar',1006,y+30,24,r?verde:gris,true,'right');res.push(l+' · '+(r||'Sin asignar'));y+=44});
   if(primera){counts=counts.map((_,i)=>datos.filter(k=>k===i).length);origen=acreditada?'Entrega validada':'Borrador'}
  }
  y+=24
 }
 titulo('05','Radiografía de mis clasificaciones');
 if(origen){
  const caption=origen+' · '+(counts[0]+counts[1])+' de 6 fichas asignadas. Cada barra cuenta fichas.';
  t(caption,55,y+8,23,gris);res.push(caption);y+=27;
  counts.forEach((v,i)=>{const name=pruebas.m1.destinos[i];t(name,57,y+26,25,tinta,true);caja(272,y,676,30,'#e5e6d9',8);if(v)caja(272,y,676*v/6,30,i?'#d58a23':verde,8);t(String(v),997,y+26,26,tinta,true,'center');res.push(name+' · '+v);y+=48});
 }else{const msg='Sin clasificaciones registradas para graficar.';t(msg,55,y+10,25,gris);res.push(msg);y+=40}
 y+=12;titulo('06','Insignias de investigación');
 ganadas.forEach(([s,ok],i)=>{const x=52+330*i;caja(x,y,314,178,ok?menta:'#eaece6',16);
 if(ok)img(sellos[i],x+111,y+4,92);else{caja(x+133,y+39,48,40,gris,6);cola.push(()=>{g.strokeStyle=gris;g.lineWidth=7;g.beginPath();g.arc(x+157,y+40,15,Math.PI,2*Math.PI);g.stroke()})}
 t(s,x+157,y+124,23,tinta,true,'center');t(ok?'Obtenida':'Bloqueada',x+157,y+155,22,gris,false,'center');res.push(s+' · '+(ok?'Obtenida':'Bloqueada'))});
 y+=202;titulo('07','Balance del expediente');
 const balance=campo('#avanceCaso').textContent+'   /   '+campo('#pistasCaso').textContent;
 caja(52,y,976,96,verdes,16);t(balance,78,y+40,25,'white',true);caja(80,y+61,920,14,'#66897d',7);if(E.xp)caja(80,y+61,920*E.xp/140,14,oro,7);res.push(balance);y+=130;
 titulo('08','Mi reflexión');img(lia,54,y,82);t('Lía · ¿Qué datos recogerías en tu comunidad?',152,y+34,28,verde,true);t('Explica cómo los clasificarías y para qué servirían.',152,y+67,25,gris);y+=109;
 const lines=lineas(reflexion.split('\n').length>33?reflexion.replace(/\s+/g,' '):reflexion,913,28);caja(52,y,976,lines.length*38+42,'white',14);caja(52,y,8,lines.length*38+42,oro,4);
 lines.forEach((s,i)=>t(s,82,y+44+i*38,28));res.push(reflexion);y+=lines.length*38+74;
 caja(0,y,1080,108,verdes);t('09    LA U EN TU COLEGIO   /   CINTIA',52,y+43,25,oro,true);t('Universidad de Córdoba · Estadística y Probabilidad',52,y+81,25,'white');res.push('09 · La U en tu Colegio · CINTIA · Universidad de Córdoba');
 papel.width=1080;papel.height=y+108;g.fillStyle=crema;g.fillRect(0,0,1080,papel.height);
 for(const draw of cola)draw();
 campo('#textoCaso').textContent=res.join('\n');return true
}
campo('#pngCaso').onclick=async e=>{
 const b=e.currentTarget;b.disabled=true;clearTimeout(esperaCaso);
 try{
  if(!await dibujarCaso())throw Error();
  const blob=await new Promise(resolve=>papel.toBlob(resolve,'image/png'));if(!blob)throw Error();
  const a=document.createElement('a');a.download='Informe-detective.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  campo('#avisoCaso').textContent='PNG generado. Consulta las descargas de tu navegador.';
 }catch{campo('#avisoCaso').textContent='No se pudo generar la imagen. Vuelve a intentarlo.'}
 finally{b.disabled=false}
};

ova.arrancar({
 alIniciar:progreso,
 alClic,
 reveal:{controls:true,scrollActivationWidth:0,keyboardCondition:e=>!archivo.open&&!e.target.closest('input,select,textarea')&&!(e.target.closest('button,a')&&['Enter',' '].includes(e.key))},
 animaciones:{portada:s=>{
  if(!MOVIMIENTO)return;
  ova.registrar(gsap.fromTo($$('.bar',s),{scaleY:0,svgOrigin:'0 400'},{scaleY:1,duration:.8,stagger:.12,ease:'power2.out'}));
  ova.registrar(gsap.fromTo($('.lens',s),{opacity:0},{opacity:1,duration:.6,delay:.55}));
 }},
 quiz:{preguntas:QUIZ,mezclarOpciones:true,mensajes:{alto:'¡Excelente! Ya puedes interpretar y clasificar datos en situaciones reales.',medio:'Vas por buen camino. Repasa los casos que te generaron dudas.',bajo:'Explora otra vez las simulaciones y vuelve a intentarlo.'}}
});
})();
