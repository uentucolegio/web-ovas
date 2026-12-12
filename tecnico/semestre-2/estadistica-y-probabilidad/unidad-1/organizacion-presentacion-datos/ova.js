(() => {
'use strict';
const ova = OVA.crear({
  clave: 'ova-organizacion-presentacion-datos-v1', xpMax: 170,
  descubrimientos: ['conteo','porcion','sector','intervalo','editor'],
  colores: ['#fde047','#7dd3fc','#86efac','#f9a8d4']
});
const { $, $$, I, descubrir, completarMision, MOVIL, MOVIMIENTO } = ova;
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
 nav.innerHTML=boton('← Anterior','aria-label="Anterior" data-go="'+i+'"')+' '+(i+1)+' / 21 '+boton('Siguiente →','data-go="'+(i+2)+'"');
 const next=$(':scope > button[data-go]',s);
 if(next)nav.lastElementChild.replaceWith(next);
 if(i===20)nav.lastElementChild.remove();
 if(i===17)nav.lastElementChild.textContent='Ir a recursos →';
 s.append(nav);
});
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
const datos=["Chrome", "Edge", "Chrome", "Firefox", "Chrome", "Edge", "Chrome", "Safari", "Firefox", "Chrome", "Edge", "Chrome", "Firefox", "Safari", "Chrome", "Edge", "Chrome", "Chrome", "Firefox", "Edge", "Safari", "Chrome", "Firefox", "Chrome", "Edge"];
const ruta=[['conteo',4,'Recuento'],['porcion',7,'Porcentaje'],['sector',10,'Sectores'],['intervalo',11,'Intervalos'],['editor',13,'Revisión'],['m1',15,'Tabla'],['m2',16,'Gráficos'],['m3',17,'Noticia']];
const academia=hojas[13];
academia.insertAdjacentHTML('beforeend','<div class="mapa" aria-label="Ruta de la redacción">'+ruta.map(([id,n,s],i)=>boton('<span>'+(i<5?i+1:'M'+(i-4))+'</span>'+s,'data-go="'+n+'" data-meta="'+id+'"')).join('')+'</div>');
const medallas=[
 ['#ffd46b','<path d="M30 30H70V60H30Z" fill="#264638"/><path d="M32 40H68M32 49H68M44 32V58" stroke="white" stroke-width="2"/>'],
 ['#81dced','<path d="M30 63V49H40V63M45 63V37H55V63M60 63V28H70V63" fill="#164438"/>'],
 ['#fdaf9b','<circle cx="50" cy="45" r="21" fill="#173b30"/><path d="M37 45L46 54L63 35" stroke="#fff" fill="none" stroke-width="6"/>'],
 ['#9eebac','<path d="M26 33H74V64H26Z" fill="#173b30"/><path d="M31 40H69M31 48H49M31 56H49M55 48H69V56H55Z" stroke="white" stroke-width="3"/>']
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
  a.textContent=(ova.estado.descubrimientos[id]?'✓ Resuelto':'Reto · 10 XP')+' · '+ova.estado.xp+'/170 XP';
 }
}
progreso();
for(const event of ['ova:descubrimiento','ova:mision'])document.addEventListener(event,()=>queueMicrotask(progreso));

// Las vistas de tabla y gráfico usan la misma serie de frecuencias.
const colores=['#7dd3fc','#fde047','#f9a8d4','#86efac'];
const redes=['Instagram','Facebook','TikTok','WhatsApp'], social=[8,5,4,3];
const nombres=['Chrome','Edge','Firefox','Safari'];
const encuesta=nombres.map(x=>datos.filter(v=>v===x).length);
const suma=v=>v.reduce((a,b)=>a+b,0);
const fi='f<sub>i</sub>',hi='h<sub>i</sub>';
function seleccion(s,b){$$(s).forEach(op=>op.setAttribute('aria-pressed',op===b));}
function tabla(nombres,v,caption,corta=false){
 const n=suma(v);
 const tr=(tag,arr)=>'<tr>'+arr.map((x,i)=>{
  if(tag==='th')return '<th scope="col">'+x+'</th>';
  return i?'<td>'+x+'</td>':'<th scope="row">'+x+'</th>';
 }).join('')+'</tr>';
 const fila=(s,x)=>tr('td',[s,x,...(corta?[]:[n?(x/n).toLocaleString('es-CO',{maximumFractionDigits:4}):'—',n?fmt(100*x/n)+' %':'—'])]);
 return '<table><caption>'+caption+'</caption><thead>'+tr('th',['Categoría',fi,...(corta?[]:[hi,'%'])])+'</thead><tbody>'+nombres.map((s,i)=>fila(s,v[i])).join('')+'</tbody><tfoot>'+fila('Total',n)+'</tfoot></table>';
}
function barras(ns,vs,max=Math.max(1,...vs)){
 return vs.map((v,i)=>'<div class="renglon"><span>'+ns[i]+'</span><div><i style="width:'+100*v/max+'%;background:'+colores[i]+'"></i></div><strong>'+v+'</strong></div>').join('');
}
function sectores(v,activo=-1){
 const n=suma(v);
 if(!n)return 'Sin respuestas';
 let ini=0;
 const pt=a=>[120+97*Math.sin(a),120-97*Math.cos(a)].join(' ');
 return svg(v.map((f,i)=>{
  const fin=ini+2*Math.PI*f/n,mitad=(ini+fin)/2;
  const texto='<text x="'+(120+63*Math.sin(mitad))+'" y="'+(126-63*Math.cos(mitad))+'" text-anchor="middle" font-size="16" fill="#132e27" font-weight="700">'+fmt(100*f/n)+'%</text>';
  if(!f)return '';
  if(f===n)return '<circle cx="120" cy="120" r="97" fill="'+colores[i]+'"/><text x="120" y="125" text-anchor="middle">100 %</text>';
  const sector='<path d="M120 120 L'+pt(ini)+' A97 97 0 '+(f/n>.5?1:0)+' 1 '+pt(fin)+'Z" stroke="#1f3d31" stroke-width="2" fill="'+colores[i]+'"/>';
  ini=fin;
  return '<g transform="translate('+(i===activo?9*Math.sin(mitad):0)+' '+(i===activo?-9*Math.cos(mitad):0)+')">'+sector+(f/n>=.17?texto:'')+'</g>';
 }).join(''),'0 0 240 240');
}
const trazo='<path d="M34 360H485M34 360V128" stroke="#fff" fill="none" stroke-width="3"/>';
$('#portadaGrafica').innerHTML=svg(`
 <text x="260" y="66" text-anchor="middle" fill="#fde047" font-size="56" font-weight="700">Del dato al gráfico</text>
 <path d="M78 90 Q260 70 444 88" stroke="#f9a8d4" stroke-width="4" fill="none"/>
 ${trazo}
 ${[1,2,3,4].map(n=>'<path d="M34 '+(360-n*50)+'H485" stroke="#ffffff40" stroke-dasharray="5 7"/>').join('')}
 ${encuesta.map((v,i)=>'<g class="bar"><rect x="'+(61+i*111)+'" y="'+(360-v*19)+'" width="62" height="'+v*19+'" rx="5" fill="'+colores[i]+'"/><text x="'+(91+i*111)+'" y="'+(350-v*19)+'" fill="white" font-size="32" text-anchor="middle">'+v+'</text></g>').join('')}
 ${nombres.map((n,i)=>'<text x="'+(91+i*111)+'" y="393" fill="white" font-size="25" text-anchor="middle">'+n+'</text>').join('')}
 <text x="260" y="446" font-size="31" text-anchor="middle" fill="#fde047">25 estudiantes · 4 navegadores</text>`,'0 0 520 465');
$('.portada .pista').insertAdjacentHTML('afterend',guia('Del recuento al titular. ¿Qué puedes afirmar con estos datos?'));
$('.objetivos').insertAdjacentHTML('afterend',guia('Primero cuenta, después representa y al final comprueba tu conclusión.'));
function vista(b){
 const k=+b.dataset.vista;
 seleccion('[data-vista]',b);
 $('#inicioDatos').innerHTML=k===2?barras(nombres,encuesta):'<div class="lista">'+(k?[...datos].sort():datos).map(s=>'<span style="border-color:'+colores[nombres.indexOf(s)]+'">'+s+'</span>').join('')+'</div>';
 $('#lectura').textContent=(k===2&&$('#pred').value?($('#pred').value==='Chrome'?'Tu predicción coincide. ':'Revisa tu hipótesis. '):'')+['Hay cuatro categorías mezcladas. Busca cuántas veces aparece cada una.','Al juntar respuestas iguales se facilita el recuento. La lista conserva las 25 respuestas.','Chrome encabeza la encuesta con 11 de 25 (44 %). Es la categoría más frecuente, pero no supera la mitad.'][k];
}
vista($('[data-vista]'));
// Frutas del mercado. Una observación por compra.
const frutas=['Mango','Piña','Sandía'];
const frutaSVG=[
 '<ellipse cx="36" cy="39" rx="22" ry="28" transform="rotate(32 36 39)" fill="#ffb645"/><path d="M30 19Q3 22 9 3Q28 2 30 19" fill="#9bea99"/><path d="M20 38Q17 49 26 54" fill="none" stroke="#ffeb97" stroke-width="5"/>',
 '<path d="M31 31L10 6L27 13L35 0L40 13L57 4L43 34" fill="#86efac"/><ellipse cx="34" cy="44" rx="20" ry="25" fill="#ffdc5b"/><path d="M18 32L43 61M18 49L32 65M27 23L51 50M51 32L27 61M50 50L36 65M41 23L16 50" fill="none" stroke="#b76a21" stroke-width="2"/>',
 '<path d="M2 20H68A33 42 0 0 1 2 20" fill="#8de28e"/><path d="M7 20H63A28 34 0 0 1 7 20" fill="#ff8586"/><g fill="#173d2b"><circle cx="21" cy="29" r="2.5"/><circle cx="48" cy="29" r="2.5"/><circle cx="34" cy="40" r="2.5"/></g>'
];
const ventas=[0,1,0,2,2,0,1,0,1,2,0,0];
$('#frutas').innerHTML=ventas.map(i=>'<span role="img" aria-label="'+frutas[i]+'">'+svg(frutaSVG[i],'0 0 70 72')+'</span>').join('');
function marcar(b){
 const i=+b.dataset.fruta;
 seleccion('[data-fruta]',b);
 $$('#frutas span').forEach((e,j)=>e.classList.toggle('marcaFruta',ventas[j]===i));
 $('#conteo').innerHTML=frutas.map((n,k)=>{const f=ventas.filter(x=>x===k).length;return '<span>'+n+' '+(k===i?'│'.repeat(f)+' '+f:f)+'</span>'}).join(' · ');
}
marcar($('[data-fruta]'));
$('#redes').innerHTML=tabla(redes,social,'Red social favorita');
function columna(b){
 const i=+b.dataset.col;
 seleccion('[data-col]',b);
 $$('#redes caption,#redes th,#redes td').forEach(c=>c.classList.toggle('destaca',i===0?c.tagName==='CAPTION':i===5?!!c.closest('tfoot'):c.cellIndex===i-1));
 $('#detalle').textContent=['Variable · La característica observada es la red social favorita.','Categoría · Cada nombre indica una respuesta posible.','Frecuencia absoluta · Instagram aparece 8 veces. La suma es N = 20.','Frecuencia relativa · Divide la frecuencia absoluta entre N. Para Instagram, 8/20 = 0,4.','Frecuencia porcentual · 0,4 × 100 = 40. Instagram representa el 40 %.','Total · 20 respuestas, una unidad al sumar las proporciones y 100 % al sumar porcentajes.'][i];
}
columna($('[data-col]'));
function proporcion(){
 const v=num('favoritos');
 $('#puntos').innerHTML=Array.from({length:20},(_,i)=>'<i class="'+(i<v?'lleno':'')+'"></i>').join('');
 $('#formula').innerHTML=v+' ÷ 20 = '+fmt(v/20)+'<br>'+fmt(v/20)+' × 100 = '+5*v+'<br><strong>'+5*v+' % del grupo</strong>';
}
const productos=['Mango','Yuca','Plátano','Papaya'];
function feria(){
 const v=productos.map((_,i)=>num('caja'+i)),total=suma(v),max=Math.max(...v);
 const top=productos.filter((_,i)=>v[i]===max);
 $('#cajas').innerHTML=barras(productos,v,+$('#escala').value)+'<div class="escala"><span>0</span><span>'+num('escala')/2+'</span><span>'+num('escala')+'</span></div>';
 $('#balance').textContent=total?'Total: '+total+' cajas. '+(top.length>1?'Empate: '+top.join(', '):top[0]+' lidera')+' con '+max+'.':'Sin ventas. No hay un producto líder.';
}
const comida=['Hamburguesa','Alitas de pollo','Pizza','Queso a la parrilla'], platos=[2,5,6,7];
$('#menuDatos').innerHTML=comida.map((n,i)=>boton(n+' · '+platos[i]+' de 20','data-plato="'+i+'" style="border-left:9px solid '+colores[i]+'"')).join('');
function circular(b){
 const i=+b.dataset.plato,f=platos[i];
 seleccion('[data-plato]',b);
 $('#sectores').innerHTML=sectores(platos,i)+'<span>θᵢ = (fᵢ / N) × 360°</span>';
 $('#angulo').textContent=comida[i]+' · '+f+'/20 = '+5*f+' % · '+fmt(f/20)+' × 360° = '+18*f+'°';
}
circular($('[data-plato]'));
const tiempos=[.4,.9,1.2,1.4,1.6,2,2.1,2.4,2.8,3.1,3.6,3.9];

function histo(b){
 const w=+b.dataset.ancho, f=Array(4/w).fill(0);
 // La última medición es 3,9 s. Todos los intervalos son cerrados a la izquierda y abiertos a la derecha.
 const grupo=t=>Math.floor(t/w);
 tiempos.forEach(t=>f[grupo(t)]++);
 $('#tiempos').innerHTML=tiempos.map(t=>boton(fmt(t),'data-tiempo="'+t+'" aria-label="'+fmt(t)+' segundos"')).join('');
 seleccion('[data-ancho]',b);
 const reto=$('[data-x="intervalo"]');
 $$('[data-r]',reto).forEach((op,i)=>{
  op.textContent=i?'[2, '+(2+w)+')':'['+(2-w)+', 2)';
  op.setAttribute('aria-pressed','false');
 });
 $('#resp-intervalo').textContent='';
 const ticks=(n,clase)=>'<div class="'+clase+'" aria-hidden="true">'+Array.from({length:n+1},(_,i)=>'<span>'+i+'</span>').join('')+'</div>';
 $('#histograma').innerHTML='<div class="nombreY">Frecuencia (páginas)</div>'+ticks(8,'marcasY')+
  '<div class="hist">'+f.map((n,i)=>'<div style="height:'+n*12.5+'%" aria-label="De '+i*w+' a menos de '+(i+1)*w+' segundos, '+n+' páginas" role="img"><strong>'+n+'</strong></div>').join('')+'</div>'+
  ticks(4,'marcasX')+'<div class="ejeDatos">Tiempo de carga (s)</div>';
 $('#limites').textContent='El intervalo ['+2+', '+(2+w)+') reúne '+f[2/w]+' páginas. '+(w===1?'De 2 s en adelante, sin llegar a 3 s.':'Al ampliar los intervalos se pierde detalle. El total sigue siendo 12.');
}
histo($('[data-ancho]'));
const tools=[
 ['Excel y Google Sheets','Cuenta una categoría y calcula su porcentaje.','En B2: =CONTAR.SI(A2:A21; "Instagram")','Si B2 vale 8, usa =B2/20 y formato de porcentaje para ver 40 %.'],
 ['Canva','Convierte la tabla en una infografía.','8 de 20 → 40 %','Usa una idea por gráfica y cita la fuente del recuento.'],
 ['GeoGebra','Explora el histograma de tiempos de carga.','1 s → 2 s','Al cambiar la amplitud, se modifica la forma del histograma.'],
 ['Power BI','Compara ventas por producto y municipio.','Cereté → Mango','Un filtro cambia el conjunto analizado. Revisa el denominador.'],
 ['Wordwall','Practica eligiendo representaciones.','Categorías → Barras','Relaciona cada pregunta con el gráfico que permita responderla.']
];
function tarea(b){
 seleccion('[data-tarea]',b);
 if(+b.dataset.tarea===0)return hojaCalculo();
 const [n,t,e,c]=tools[+b.dataset.tarea];
 $('#herramienta').innerHTML='<strong>'+n+'</strong><p>'+t+'</p><div>'+e+'</div>'+c;
}

$('#control').innerHTML=tabla(redes,social,'Fuente · 20 respuestas',true);
$('#borrador').innerHTML=barras(redes,[8,5,6,3]);
function corregir(b){
 const i=$('#red').selectedIndex;
 const ok=i===2&&num('valor')===4;
 $('#editor').textContent=ok?'Correcto. TikTok baja de 6 a 4 y las barras ya suman 20.':i!==2?'Compara cada barra con la fila del mismo nombre.':'Lee la fila de TikTok. Introduce el conteo, no el porcentaje.';
 if(ok){$('#borrador').innerHTML=barras(redes,social);auditoria();b.disabled=true;$('#red').disabled=true;$('#valor').disabled=true;}
}


// Encuesta original. La tabla editable alimenta su propia vista gráfica.
const form=$('#encuesta');
$('#fichas').innerHTML=datos.map(n=>boton(n,'data-nombre="'+n+'" aria-pressed="false"')).join('');
$('#tablaEncuesta').innerHTML='<table><caption>Tabla de frecuencias</caption><thead><tr><th>Navegador</th><th>Conteo</th><th>Porcentaje</th></tr></thead><tbody>'+nombres.map((n,i)=>'<tr><th scope="row">'+n+'</th><td><input id="n'+i+'" type="number" inputmode="numeric" min="0" max="25" required aria-label="Frecuencia de '+n+'"></td><td class="pct">—</td></tr>').join('')+'</tbody><tfoot><tr><th>Total</th><td id="totalN"></td><td id="totalP"></td></tr></tfoot></table>';
// El gráfico circular solo se habilita con una partición completa del grupo.
const vistasTabla=['Fichas','Barras','Sectores'];
$('#fichas').insertAdjacentHTML('beforebegin','<div class="fila modos">'+vistasTabla.map((s,i)=>boton(s,'data-modo="'+i+'"')).join('')+'</div><div id="graficoTabla" hidden></div>');
let modo=0;
function dibujarTabla(){
 const valores=nombres.map((_,i)=>num('n'+i));
 const completo=$$('#tablaEncuesta input',form).every(e=>e.validity.valid);
 const zona=$('#graficoTabla');
 seleccion('[data-modo]',$('[data-modo="'+modo+'"]'));
 $('#fichas').hidden=$('#filtro').hidden=modo!==0;
 zona.hidden=modo===0;
 if(!modo)return;
 if(!completo){zona.textContent='Completa los cuatro conteos con enteros entre 0 y 25.';return;}
 if(modo===1){zona.innerHTML=barras(nombres,valores,25)+'Escala de 0 a 25 respuestas';return;}
 if(suma(valores)!==25){zona.textContent='Para construir el círculo, los conteos deben sumar 25.';return;}
 zona.innerHTML=sectores(valores)+'<div class="claves">'+nombres.map((s,i)=>'<span style="color:'+colores[i]+'">'+s+' · '+4*valores[i]+' %</span>').join('')+'</div>';
}
function editar(){
 const v=nombres.map((_,i)=>num('n'+i));
 const n=suma(v);
 const valido=$$('input',form).every(e=>e.value===''||e.validity.valid);
 $$('.pct').forEach((e,i)=>e.textContent=$('#n'+i).value!==''&&$('#n'+i).validity.valid?fmt(4*v[i])+' %':'—');
 $('#totalN').textContent=valido?n+' / 25':'—';
 $('#totalP').textContent=valido?fmt(4*n)+' %':'—';
 dibujarTabla();
 $('#respuestaTabla').textContent=n>25?'Superas las 25 respuestas. Revisa si contaste alguna dos veces.':'';
}
form.oninput=editar;
form.onreset=()=>{setTimeout(()=>{$("#edgeH").value=$("#edgeP").value=""});modo=0;setTimeout(editar);$$('[data-nombre]').forEach(e=>e.setAttribute('aria-pressed','false'));$('#filtro').textContent='Cada ficha representa a un estudiante.';};
form.onsubmit=e=>{
 e.preventDefault();
 const i=encuesta.findIndex((v,i)=>num('n'+i)!==v);
 let msg;
 if($('#variable').selectedIndex!==2)msg='La variable es lo que preguntaste a las 25 personas.';
 else if(i!==-1)msg='Recuenta '+nombres[i]+'. Pulsa una de sus fichas para resaltar las coincidencias.';
 else if(!calculos())msg='Para Edge, divide su conteo por 25. Multiplica el cociente por 100.';
 else if($('#ganador').selectedIndex!==1)msg='La categoría preferida tiene la frecuencia más alta.';
 else{
  const premio=completarMision('m1','m1',40,$('button[type=submit]',form));
  msg='Chrome lidera (44 %), sin mayoría absoluta. '+(premio?'Ganaste 40 XP.':'Misión ya acreditada.');
 }
 $('#respuestaTabla').textContent=msg;
 if(MOVIL)$('#respuestaTabla').scrollIntoView({block:'nearest'});
};
editar();
const casos=[
 ['Marca de celular más usada','Compara directamente el número de usuarios de cada marca.',0,'Las marcas son categorías. Las longitudes permiten comparar sus conteos.'],
 ['Estudiantes por género','Representa el reparto del 100 % en sectores, con una respuesta por estudiante.',1,'Cada parte representa un porcentaje del grupo.'],
 ['Estatura de estudiantes','Agrupa las estaturas en intervalos contiguos de 5 cm.',2,'La estatura se mide y los intervalos comparten límites.'],
 ['Red social preferida','Compara cuántas personas eligieron cada red en una misma escala.',0,'La misma escala permite comparar el conteo de cada red.'],
 ['Tiempo de carga web','Busca dónde se concentran los tiempos agrupados en intervalos de un segundo.',2,'Las barras contiguas representan intervalos de una medida.'],
 ['Presupuesto mensual','Muestra como partes de un círculo el reparto entre transporte, comida y otros gastos.',1,'Las categorías no se superponen y juntas suman el presupuesto.'],
 ['Número de hermanos','Compara el conteo para cada valor separado: 0, 1, 2, 3…',0,'Es un conteo discreto. Conserva una barra separada por valor.'],
 ['Uso de navegadores','Muestra la participación de cada navegador como una fracción de una vuelta completa.',1,'Los sectores de una vuelta representan el 100 % de las respuestas.']
];
let caso=0, resuelto=false;
function esquema(tipo){
 if(tipo===1)return sectores([8,5,4,3]);
 return svg('<path d="M25 15V184H300" stroke="white" fill="none" stroke-width="3"/>'+[68,117,142,86,40].map((v,i)=>'<rect x="'+(28+54*i+(tipo===0?6:0))+'" y="'+(183-v)+'" width="'+(tipo===0?40:54)+'" height="'+v+'" fill="'+(tipo===0?colores[i%4]:colores[0])+'" stroke="#163a31"/>').join(''),'0 0 320 208');
}
function pintarCaso(){
 resuelto=false;
 $('#caso').innerHTML='<h3>'+(caso+1)+' · '+casos[caso][0]+'</h3>'+casos[caso][1];
 $('#progresoCasos').textContent='Encargo '+(caso+1)+' de 8';
 $('#vistaCaso').innerHTML='<div class="galeria">'+[0,1,2].map(i=>'<div>'+esquema(i)+['Barras','Circular','Histograma'][i]+'</div>').join('')+'</div>';
 $('#vistaCaso').insertAdjacentHTML('beforeend','<small>'+muestras[caso][0].map((x,k)=>x+': '+muestras[caso][1][k]).join(' · ')+'</small>');
 $('#otroCaso').hidden=true;
 $('#respuestaCaso').textContent='';
 $$('[data-caso]').forEach(b=>{b.disabled=false;b.setAttribute('aria-pressed','false');});
}
function respuestaCaso(b){
 if(resuelto)return;
 seleccion('[data-caso]',b);
 const i=+b.dataset.caso, ok=i===casos[caso][2];
 $('#vistaCaso').innerHTML=ok?grafCaso(caso,i):esquema(i);
 const r=$('#respuestaCaso');
 if(!ok){r.textContent='Revisa. '+casos[caso][3];if(MOVIL)r.scrollIntoView({block:'nearest'});return;}
 resuelto=true;
 r.textContent='Correcto. '+casos[caso][3];
 $('#otroCaso').hidden=false;
 $('#otroCaso').textContent=caso===7?'Practicar de nuevo':'Siguiente caso';
 if(caso===7){
  $('#progresoCasos').textContent='8 de 8 encargos resueltos';
  r.textContent+=completarMision('m2','m2',40,b)?' Ganaste 40 XP.':' Misión ya acreditada.';
 }
 $$('[data-caso]').forEach(e=>e.disabled=true);
 $('#otroCaso').focus({preventScroll:true});
 if(MOVIL)r.scrollIntoView({block:'nearest'});
}
// Edición escolar. Los cálculos usan los conteos originales, sin redondeos intermedios.
$('#pred').onchange=()=>vista($('[data-vista][aria-pressed=true]'));
const encargos=['Explica por qué contar antes de escribir el titular.','Construye la tabla de navegadores y elige una gráfica.','Compara dos resultados y escribe una conclusión para el curso.'];
$$('.objetivos li').forEach((li,i)=>{
 const titulo=$('b',li);
 titulo.innerHTML=boton(titulo.textContent,'aria-label="'+titulo.textContent+': ver aplicación"');
 $('button',li).onclick=()=>{$('#encargo').textContent=encargos[i];seleccion('.objetivos button',$('button',li))};
});
$('.objetivos').nextElementSibling.innerHTML='<div id="encargo" role="status">'+encargos[0]+'</div>';
// El buzón conserva la identidad de cada ficha aunque se repitan los nombres.
const registros=[0,2,1,3,0,1,0,2,0,1,3,0,1,2,0,3,1,0,2,0];
let elegido=0;
const usados=new Set();
function contar(mensaje=''){
 const cuenta=redes.map((_,i)=>[...usados].filter(k=>registros[k]===i).length);
 $$('#buzon button').forEach((b,k)=>{
  b.disabled=usados.has(k);b.draggable=!b.disabled;
  b.setAttribute('aria-pressed',k===elegido);
 });
 $$('#destinos button').forEach((b,i)=>b.innerHTML='<span>'+redes[i]+'</span><span aria-hidden="true">'+'Ⅰ'.repeat(cuenta[i])+'</span><b>'+cuenta[i]+'</b>');
 $('#guiaConteo').textContent=usados.size===20?'8 + 5 + 4 + 3 = 20. La suma coincide con el total N.':mensaje+' '+usados.size+'/20 · Ubica '+redes[registros[elegido]]+'.';
}
function clasificar(i){
 if(elegido<0)return;
 if(registros[elegido]!==i)return contar('Revisa la categoría.');
 usados.add(elegido);
 elegido=registros.findIndex((_,k)=>!usados.has(k));
 contar();
}
$('#buzon').innerHTML=registros.map((i,k)=>boton(['IG','FB','TT','WA'][i],'aria-label="'+(k+1)+' · '+redes[i]+'"')).join('');
$('#destinos').innerHTML=redes.map(()=>boton('')).join('');
$$('#buzon button').forEach((b,k)=>{
 b.onclick=()=>{elegido=k;contar()};
 b.ondragstart=e=>{e.dataTransfer.setData('text/plain',String(k));b.click()};
});
$$('#destinos button').forEach((b,i)=>{
 b.onclick=()=>clasificar(i);
 b.ondragover=e=>e.preventDefault();
 b.ondrop=e=>{e.preventDefault();if(e.dataTransfer.getData('text/plain')===String(elegido))clasificar(i)};
});
$('#modelo').onclick=()=>{registros.forEach((_,k)=>usados.add(k));elegido=-1;contar()};
$('#limpiar').onclick=()=>{usados.clear();elegido=0;contar()};
contar();
$$('#redes tbody th').forEach((cel,i)=>{
 cel.innerHTML=boton(redes[i]);
 $('button',cel).onclick=()=>{
  $$('#redes .destaca').forEach(e=>e.classList.remove('destaca'));
  [...cel.parentElement.children].forEach(e=>e.classList.add('destaca'));
  const f=social[i];$('#detalle').textContent=redes[i]+' · '+f+' de 20. hᵢ = '+f+' ÷ 20 = '+fmt(f/20)+'. '+fmt(f/20)+' × 100 = '+5*f+' % del curso.';
 };
});
// Laboratorio
const baseLab=[12,8,15,5], cantidades=baseLab.slice();
let vistaLab=0,reto=0,activo=0;
const retos=['Haz que el mango represente el 50 %.','Logra un empate entre exactamente dos líderes.','Reparte las ventas por igual entre los cuatro.','Consigue que un producto supere la mitad.'];
$('#mandos').innerHTML=productos.map((p,i)=>'<div class="mando">'+boton(p,'data-lab="'+i+'"')+'<input type="range" aria-label="'+p+' en cajas" min="0" max="40" value="'+cantidades[i]+'">'+boton('−','aria-label="Restar '+p+'"')+'<input aria-label="Cantidad de '+p+'" type="number" min="0" max="40" value="'+cantidades[i]+'">'+boton('+','aria-label="Sumar '+p+'"')+'</div>').join('');
$('#visor').innerHTML=['Tabla','Barras','Sectores'].map(s=>boton(s)).join('');
function leyenda(ns,v){
 return '<div class="claves">'+ns.map((p,i)=>'<span style="color:'+colores[i]+'">'+p+' '+fmt(v[i]*100/suma(v))+' %</span>').join('')+'</div>';
}
function laboratorio(){
 const v=cantidades,n=suma(v),m=Math.max(...v),lideres=productos.filter((_,i)=>v[i]===m);
 const x=v[activo],porcentaje=n?100*x/n:null;
 const calculo=n?'hᵢ = fᵢ / N = '+x+' / '+n+(10000*x%n?' ≈ ':' = ')+(x/n).toLocaleString('es-CO',{maximumFractionDigits:4}):'Sin total, no se divide.';
 const porc=n?'pᵢ = hᵢ × 100 = ('+x+'/'+n+') × 100'+(10000*x%n?' ≈ ':' = ')+fmt(porcentaje)+' %':'Porcentaje indefinido';
 $('#cuentasLab').innerHTML='<b>'+productos[activo]+' · N = '+n+'</b><span>Absoluta · cajas vendidas</span>fᵢ = '+x+'<span>Relativa · parte del total</span>'+calculo+'<span>Porcentual · por cada 100 cajas</span>'+porc;
 const cumple=n>0&&[2*v[0]===n,lideres.length===2,lideres.length===4,2*m>n][reto];
 seleccion('#visor button',$$('#visor button')[vistaLab]);
 seleccion('[data-lab]',$$('[data-lab]')[activo]);
 $('#salida').innerHTML=(!vistaLab?tabla(productos,v,'Cajas · valores redondeados'):vistaLab===1?barras(productos,v,40)+'<small>Escala común · 0 a 40 cajas</small>':n?sectores(v,activo)+leyenda(productos,v):'Sin ventas, no hay círculo.');
 $$('#salida tbody tr,#salida .renglon,#salida .claves span')[activo]?.classList.add('resalte');
 $('#informe').textContent=n?productos[activo]+': '+v[activo]+' de '+n+' cajas '+(10000*v[activo]%n?'≈ ':'= ')+fmt(100*v[activo]/n)+' %. '+(lideres.length>1?'Empate entre '+lideres.join(', '):lideres[0]+' lidera'+(2*m>n?' con mayoría absoluta':''))+'.':'N = 0. Sin ventas no hay líder ni se puede dividir por el total.';
 $('#consigna').textContent=(cumple?'✓ ¡Logrado! ':'Reto '+(reto+1)+' · ')+retos[reto];
}
$$('.mando').forEach((fila,i)=>{
 const [slider,campo]=$$('input',fila),[nombre,menos,mas]=$$('button',fila);
 function cambiar(v){
  activo=i;cantidades[i]=Math.max(0,Math.min(40,Math.round(v)));
  slider.value=campo.value=cantidades[i];laboratorio();
 }
 nombre.onclick=()=>cambiar(cantidades[i]);
 menos.onclick=()=>cambiar(cantidades[i]-1);mas.onclick=()=>cambiar(cantidades[i]+1);
 slider.addEventListener('input',()=>cambiar(+slider.value));
 campo.oninput=()=>{if(campo.value!=='')cambiar(+campo.value)};
 campo.onblur=()=>cambiar(+campo.value);
});
$$('#visor button').forEach((b,i)=>b.onclick=()=>{vistaLab=i;laboratorio()});
$('#restaurar').onclick=()=>{reto=0;$$('.mando input[type=range]').forEach((e,i)=>{e.value=baseLab[i];e.dispatchEvent(new Event('input'))});activo=0;laboratorio()};
$('#retoLab').onclick=()=>{reto=(reto+1)%4;laboratorio()};
laboratorio();
// Edición de ejes
function opciones(id,n,items){
 return '<label>'+n+' <select id="'+id+'">'+items.map(x=>'<option>'+x+'</option>').join('')+'</select></label>';
}
$('#cajas').previousElementSibling.id='cabBarras';
$('#cajas').insertAdjacentHTML('afterend','<div id="taller">'+opciones('tituloB','Título',['Precio por producto','Cajas por producto'])+opciones('escala','Máximo (cajas)',[20,40])+'<div id="diferencia" role="status"></div></div>');
function taller(){
 const d=num('caja2')-num('caja0');
 $('#cabBarras').textContent=$('#tituloB').value;
 $('#diferencia').textContent=!$('#tituloB').selectedIndex?'Revisa el título. ¿Medimos dinero o cajas?':num('caja2')!==15?'Ajusta plátano a 15 cajas.':'✓ Plátano − mango = '+num('caja2')+' − '+num('caja0')+' = '+d+' cajas.';
}
$('#tituloB').onchange=taller;$('#escala').onchange=()=>{feria();taller()};
$$('[id^=caja] input, input[id^=caja]').forEach(e=>e.addEventListener('input',taller));
$('#base').addEventListener('click',()=>queueMicrotask(taller));taller();
$('#tiempos').onclick=e=>{
 const b=e.target.closest('[data-tiempo]');if(!b)return;
 const t=+b.dataset.tiempo,w=+$('[data-ancho][aria-pressed=true]').dataset.ancho,i=Math.floor(t/w);
 seleccion('[data-tiempo]',b);
 $$('#histograma .hist div').forEach((el,k)=>el.classList.toggle('ubicado',i===k));
 $('#limites').textContent=fmt(t)+' s pertenece a ['+i*w+', '+(i+1)*w+'). Se cuenta una sola vez.';
};
// Solo A2:A21 es editable. Las columnas de resumen comparten el mismo rango.
const respuestasHoja=registros.map(i=>redes[i]);
let celda='C2';
function hojaCalculo(){
 const fila=(red,k)=>{
  const n=k+2;
  const datos=n<=6?['C','D'].map(col=>'<td>'+boton('', 'data-celda="'+col+n+'"')+'</td>').join(''):'<td></td><td></td>';
  return '<tr><th scope="row">'+n+'</th><td><select aria-label="Respuesta A'+n+'">'+['',...redes].map(x=>'<option value="'+x+'" '+(red===x?'selected':'')+'>'+(x||'—')+'</option>').join('')+'</select></td><td>'+(redes[k]||(n===6?'Total':''))+'</td>'+datos+'</tr>';
 };
 $('#herramienta').innerHTML='<article id="planilla"><header>Excel / Google Sheets <label>Filas <select id="bloqueHoja" aria-label="Filas de datos visibles"><option>2–6</option><option>7–11</option><option>12–16</option><option>17–21</option></select></label></header><output id="fx"></output>'+
  '<div class="rango" role="region" aria-label="Hoja editable, elige el grupo de filas en el encabezado"><table><thead><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody><tr><th>1</th><td>Respuesta</td><td>Red</td><td>fᵢ</td><td>%</td></tr>'+
  respuestasHoja.map(fila).join('')+'</tbody></table></div><p id="algebra" role="status"></p></article>';
 function actualizar(){
  const total=respuestasHoja.filter(Boolean).length;
  const conteos=redes.map(red=>respuestasHoja.filter(x=>x===red).length).concat(total);
  $$('[data-celda]').forEach(b=>{
   const ref=b.dataset.celda,n=+ref[1],f=conteos[n-2],esP=ref[0]==='D';
   const valor=esP?(total?fmt(100*f/total)+' %':'—'):String(f);
   b.textContent=valor;b.setAttribute('aria-label',ref+' · '+valor);
   b.setAttribute('aria-pressed',celda===ref);
   if(ref!==celda)return;
   const formula=esP?'=C'+n+'/$C$6':n===6?'=CONTARA(A2:A21)':'=CONTAR.SI($A$2:$A$21;B'+n+')';
   $('#fx').innerHTML='<b>'+ref+'</b> <i>ƒx</i> '+formula;
   $('#algebra').textContent=bloque.selectedIndex?'Rango completo · '+total+' respuestas. Instagram: '+conteos[0]+(total?' ('+fmt(100*conteos[0]/total)+' %).':'.')+' Vuelve a 2–6 para consultar las fórmulas.':esP?(total?f+' ÷ '+total+' → '+valor+'. $ fija el total al copiar. Aplica formato % una sola vez.':'Sin respuestas, C6 vale cero. No se puede dividir por cero.'):
    n===6?'CONTARA cuenta las '+total+' celdas no vacías. Deja una respuesta en blanco (—) y compara.':'CONTAR.SI cuenta las coincidencias con B'+n+' ('+redes[n-2]+'). Resultado: '+f+'. Pulsa C6 para el total y D'+n+' para el porcentaje.';
  });
 }
 const bloque=$('#bloqueHoja');
 bloque.onchange=()=>{
  const inicio=bloque.selectedIndex*5;
  $$('#planilla tbody tr').slice(1).forEach((tr,i)=>{tr.hidden=i<inicio||i>=inicio+5});
  actualizar();
 };
 bloque.onchange();
 $$('#planilla tbody select').forEach((el,k)=>el.onchange=()=>{respuestasHoja[k]=el.value;actualizar()});
 $$('[data-celda]').forEach(b=>b.onclick=()=>{celda=b.dataset.celda;actualizar()});
 actualizar();
}
tarea($('[data-tarea]'));
const controles=[
 ['¿Qué porcentaje corresponde a TikTok?',['4 %','20 %'],1,'4 ÷ 20 × 100 = 20 %.'],
 ['¿Qué unidad necesita el eje de conteo?',['Estudiantes','Minutos'],0,'Cada respuesta corresponde a una persona.'],
 ['¿Cómo debe empezar la escala de estas barras?',['En 3','En 0'],1,'Recortar la base exagera las diferencias de longitud.'],
 ['¿Qué afirmación respalda la tabla?',['Instagram lidera','Instagram supera el 50 %'],0,'8 de 20 es el 40 %, menos de la mitad.']
];
let fase=0;
function auditoria(){
 const [q,opts,ok,ayuda]=controles[fase];
 const area=$('#editor');
 $('.edicion').hidden=true;
 area.innerHTML='<strong>Control '+(fase+1)+'/4 · '+q+'</strong><div class="fila">'+opts.map(s=>boton(s)).join('')+'</div><span>La tabla y las barras ya coinciden.</span>';
 $$('button',area).forEach((b,i)=>b.onclick=()=>{
  if(i!==ok){$('span',area).textContent=ayuda;return}
  if(++fase===4){descubrir('editor',b);area.textContent='✓ Revisión terminada. '+ayuda;return}
  auditoria();$('span',area).textContent='✓ '+ayuda;$('button',area).focus({preventScroll:true});
 });
}
// Misión 1. Mantener los campos de cálculo separados de los cuatro conteos.
$('#tablaEncuesta').after(Object.assign(document.createElement('div'),{id:'calculoEdge',innerHTML:'Edge <label>hᵢ <input id="edgeH" inputmode="decimal"></label><label>pᵢ <input id="edgeP" inputmode="numeric"> %</label>'}));
function calculos(){return Number($('#edgeH').value.replace(',','.'))===6/25&&num('edgeP')===24}
const muestras=[
 [['A','B','C'],[9,6,5]],[['Grupo A','Grupo B','Grupo C'],[9,10,1]],
 [['[150,155)','[155,160)','[160,165)'],[3,7,4]],[redes,social],
 [['[0,1)','[1,2)','[2,3)','[3,4)'],[2,3,4,3]],[['Transporte','Comida','Otros'],[30,50,20]],
 [['0','1','2','3'],[3,9,5,3]],[nombres,encuesta]
];
function grafCaso(k,i){
 const [ns,v]=muestras[k];
 if(i===0)return barras(ns,v)+'<small>Frecuencia · estudiantes</small>';
 if(i===1)return sectores(v)+leyenda(ns,v);
 return '<div class="hist">'+v.map((f,j)=>'<div style="height:'+f*11+'%"><strong>'+f+'</strong><span>'+ns[j]+'</span></div>').join('')+'</div><small>'+(k===2?'Estatura (cm)':'Tiempo (s)')+' · Frecuencia</small>';
}
// Mesa editorial. La primera plana se compone sin enviar información fuera del OVA.
const mesa=$('#mesa'), noticia=$('#noticia'), claveNota='ova-organizacion-presentacion-datos-noticia-v2';
const borrador={tipo:0,motivo:0,sujeto:0,verbo:0,porcentaje:'',cantidad:'',ventaja:'',texto:''};
try{Object.assign(borrador,JSON.parse(localStorage.getItem(claveNota)||'{}'))}catch{}
let paso=0;
const formas=['Tabla','Barras','Sectores'],fines=['¿Qué quieres mostrar?','Consultar cifras exactas','Comparar longitudes','Mostrar partes de un círculo'];
const verbos=['lidera las preferencias','supera la mitad del curso','empata en primer lugar'];
function portada(){
 const d=borrador;
 $('#titular').textContent=paso===0&&!d.porcentaje?'¿Qué navegador prefiere el curso?':nombres[d.sujeto]+' '+verbos[d.verbo]+' con el '+(d.porcentaje||'…')+'\u00a0%';
 $('#prensa').innerHTML=[tabla(nombres,encuesta,'Navegador preferido · estudiantes',true),'<strong>Preferencias · estudiantes</strong>'+barras(nombres,encuesta),sectores(encuesta)+leyenda(nombres,encuesta)][d.tipo];
 $('#bajada').textContent=paso===0&&!d.cantidad?'Consulta los resultados. ¿Qué diferencia hay entre los dos navegadores más elegidos?':'De 25 estudiantes, '+(d.cantidad||'…')+' eligieron Chrome. Supera a Edge por '+(d.ventaja||'…')+' respuestas.';
 $('#firma').textContent=d.texto;
 $('.sello').hidden=paso!==4;
 try{localStorage.setItem(claveNota,JSON.stringify(d))}catch{}
}
// La descarga dibuja datos y texto locales. No utiliza imágenes ni servicios de terceros.
function exportarEdicion(){
 const lienzo=document.createElement('canvas'),g=lienzo.getContext('2d');
 lienzo.width=1200;lienzo.height=1520;
 const verde='#15372d',papel='#fffaea',oro='#ffde76';
 function caja(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function texto(c,x,y,tam,color=verde,ancho=1040,familia='Arial'){
  g.fillStyle=color;g.font='bold '+tam+'px '+familia;g.fillText(c,x,y,ancho);
 }
 caja(0,0,1200,1520,papel);
 texto('MONTERÍA    /    TECNOLOGÍA                                      EDICIÓN ESCOLAR   01',80,85,27);
 caja(80,108,1040,4,verde);
 texto('La Voz del Aula',80,236,130,verde,1040,'Georgia');
 caja(80,266,1040,9,verde);caja(80,282,1040,3,verde);
 texto($('#titular').textContent,80,364,51,verde,1040,'Georgia');
 caja(80,425,1040,530,verde);
 texto('NAVEGADOR PREFERIDO   /   25 RESPUESTAS SIMULADAS',124,495,30,oro,950);
 const total=suma(encuesta);
 if(borrador.tipo===2){
  let inicio=-Math.PI/2;
  encuesta.forEach((f,i)=>{
   const fin=inicio+2*Math.PI*f/total;
   g.fillStyle=colores[i];g.beginPath();g.moveTo(360,730);g.arc(360,730,177,inicio,fin);g.fill();
   inicio=fin;caja(605,588+i*82,32,32,colores[i]);
   texto(nombres[i]+'   '+fmt(100*f/total)+' %',665,617+i*82,35,papel,406);
  });
 }else if(borrador.tipo===1){
  encuesta.forEach((f,i)=>{
   texto(nombres[i],125,610+i*87,32,papel,170);
   caja(320,573+i*87,640*f/Math.max(...encuesta),44,colores[i]);
   texto(f,340+640*f/Math.max(...encuesta),610+i*87,34,papel,90);
  });
 }else{
  ['Navegador','Respuestas','Porcentaje'].forEach((t,i)=>texto(t,125+i*335,571,32,oro,260));
  [...nombres,'Total'].forEach((t,i)=>{
   const f=encuesta[i]??total,y=638+i*68;
   caja(125,y-46,940,1,papel);
   [t,f,fmt(100*f/total)+' %'].forEach((v,k)=>texto(v,125+k*335,y,32,papel,260));
  });
 }
 texto($('#bajada').textContent,80,1035,36,verde,1040,'Georgia');
 const comentario=$('#firma').textContent.trim();
 if(comentario){
  texto('COMENTARIO DE LA REDACCIÓN',80,1122,25);
  let linea='',y=1184;
  g.font='bold 36px Georgia';
  for(const palabra of comentario.split(/\s+/)){
   if(linea&&g.measureText(linea+' '+palabra).width>1020){
    texto(linea,80,y,36,verde,1040,'Georgia');linea='';y+=49;
   }
   linea+=(linea?' ':'')+palabra;
  }
  texto(linea,80,y,36,verde,1040,'Georgia');
 }
 caja(80,1370,1040,3,verde);
 texto($('.papel .pie').textContent,80,1430,27);
 texto('La U en tu Colegio    ·    Estadística y Probabilidad',80,1476,23);
 const enlace=document.createElement('a');
 enlace.download='La-Voz-del-Aula.png';enlace.href=lienzo.toDataURL('image/png');enlace.click();
}
function pasoNota(){
 const campo=(id,et)=>'<label>'+et+' <input id="'+id+'" type="number" min="0" max="100" required inputmode="numeric"></label>';
 $('#pasos').textContent=paso===4?'✓ Edición terminada':'0'+(paso+1)+' / 04   ·   '+['Elige la evidencia','Compón el titular','Contrasta los resultados','Revisa tu conclusión'][paso];
 mesa.innerHTML=[
 '<p>¿Cómo comunicarás los resultados? Relaciona la representación con su propósito.</p>'+opciones('tipo','Formato',formas)+opciones('motivo','Propósito',fines),
 '<p>Identifica el navegador más elegido. Distingue el primer puesto de una mayoría absoluta.</p>'+opciones('sujeto','Navegador',nombres)+opciones('verbo','Afirmación',verbos)+campo('porcentaje','Porcentaje'),
 '<p>Usa los conteos de la encuesta. Calcula la diferencia restando las dos frecuencias.</p>'+campo('cantidad','Votos por Chrome')+campo('ventaja','Ventaja frente a Edge'),
 '<label>Tu comentario (opcional)<textarea id="texto" maxlength="86" placeholder="¿Qué significa el resultado para el curso?"></textarea></label><p>Autoevaluación · ¿Citas una cifra, limitas la conclusión al curso y evitas atribuir causas? Tu comentario no recibe nota automática.</p>',
 '<h3>¡Buen cierre de edición!</h3><p>Tu titular distingue el primer puesto de la mayoría. 11 de 25 equivalen al 44 % y la diferencia es 11 − 6 = 5 respuestas.</p>'+boton('Descargar PNG','id="guardarPNG" type="button"')+boton('Insignias','data-go="14" type="button"')
 ][paso];
 $$('select,input,textarea',mesa).forEach(e=>{
  const lista=e.tagName==='SELECT';
  if(lista)e.selectedIndex=borrador[e.id];else e.value=borrador[e.id];
  e.oninput=()=>{borrador[e.id]=lista?e.selectedIndex:e.value;portada();$('#consejo').textContent=''};
  e.onkeydown=ev=>ev.stopPropagation();
 });
 if(paso===4)$('#guardarPNG').onclick=exportarEdicion;
 $('#volver').hidden=paso===0||paso===4;
 $('#seguir').textContent=['Verificar formato','Verificar titular','Verificar cifras','Cerrar edición','Editar de nuevo'][paso];
 $('#consejo').textContent='';
 portada();
}
$('#volver').onclick=()=>{paso--;pasoNota()};
noticia.onsubmit=e=>{
 e.preventDefault();
 const d=borrador;
 const fallo=[d.tipo+1!==d.motivo,d.sujeto!==0||d.verbo!==0||+d.porcentaje!==44,+d.cantidad!==11||+d.ventaja!==5][paso];
 if(fallo){$('#consejo').textContent=['La tabla da cifras, las barras comparan y los sectores muestran el reparto.','Busca el máximo. Calcula 11 ÷ 25 × 100. ¿Supera el 50 %?','Compara 11 votos con 6. Calcula la diferencia en votos, no en puntos porcentuales.'][paso];return}
 paso=(paso+1)%5;pasoNota();
 if(paso===4){
  $('#consejo').textContent=completarMision('m3','m3',40,$('#seguir'))?'Ganaste 40 XP.':'Misión ya acreditada.';
  if(MOVIL)$('.papel').scrollIntoView({block:'center'});
 }
 $('#pasos').tabIndex=-1;$('#pasos').focus({preventScroll:true});
 if(MOVIL&&paso!==4)noticia.scrollIntoView({block:'nearest'});
};
pasoNota();

pintarCaso();
const acciones={vista,fruta:marcar,col:columna,plato:circular,ancho:histo,tarea,caso:respuestaCaso};
function alClic(b){
 const d=b.dataset;
 if(d.go)return ir(+d.go);
 if(d.modo){modo=+d.modo;dibujarTabla();}
 for(const [k,fn] of Object.entries(acciones))if(k in d)return fn(b);
 if(d.r){
  const a=b.closest('.ask'),ok=d.r===a.dataset.k;
  $$('[data-r]',a).forEach(x=>x.setAttribute('aria-pressed',x===b));
  $('.msg',a).textContent=(ok?'Correcto. '+a.dataset.yes:'Revisa. '+a.dataset.no);
  if(ok)descubrir(a.dataset.x,b);
  if(MOVIL)$('.msg',a).scrollIntoView({block:'nearest'});
 }
 if(b.id==='corregir')corregir(b);
 if(b.id==='otroCaso'){caso=(caso+1)%casos.length;pintarCaso();$('[data-caso]').focus({preventScroll:true});}
 if(d.nombre){
  const filtrar=b.getAttribute('aria-pressed')!=='true';
  $$('[data-nombre]').forEach(x=>x.setAttribute('aria-pressed',filtrar&&x.dataset.nombre===d.nombre));
  $('#filtro').textContent=filtrar?'Cuenta las fichas de '+d.nombre+'. Pulsa otra vez para quitar el resaltado.':'Cada ficha representa a un estudiante.';
 }
 if(b.id==='base'){$('#tituloB').selectedIndex=0;$('#escala').selectedIndex=0;[12,8,10,5].forEach((v,i)=>{$('#caja'+i).value=v;$('#caja'+i).nextElementSibling.textContent=v;});feria();}
}
$$('input,select').forEach(e=>{
 e.addEventListener('keydown',ev=>ev.stopPropagation());
 e.addEventListener('touchstart',ev=>ev.stopPropagation(),{passive:true});
 if(e.type==='range'&&!e.closest('.lab'))e.oninput=()=>{e.nextElementSibling.textContent=e.value;e.id==='favoritos'?proporcion():feria();};
});
feria();proporcion();
const QUIZ=[
 {pregunta:'El periódico recibe 25 respuestas. ¿Qué aporta una tabla de frecuencias frente a la lista original?',opciones:['Conservar el orden de llegada','Resumir cuántas veces aparece cada opción','Mostrar únicamente la opción ganadora','Ordenar las respuestas por fecha'],correcta:1,bien:'El conteo por categoría resume la distribución completa.',mal:'Ordenar una lista no indica cuántas veces se repite cada opción.',objetivo:'o1'},
 {pregunta:'La fila de mango registra 6 de 12 compras. ¿Qué expresa el 6 en la columna fᵢ?',opciones:['El porcentaje de compras de mango','El total de frutas disponibles','La frecuencia absoluta del mango','La proporción de compras de mango'],correcta:2,bien:'Se contaron seis compras de mango. Su proporción es 6/12 y su porcentaje es 50 %.',mal:'Distingue el conteo de su proporción.',objetivo:'o2'},
 {pregunta:'Para ver dónde se concentran las estaturas en tramos de 5 cm, ¿qué representación elegirías?',opciones:['Barras por nombre del estudiante','Diagrama circular por curso','Histograma de estaturas','Línea de cambios por fecha'],correcta:2,bien:'El histograma reúne mediciones en intervalos contiguos del mismo ancho.',mal:'El interés está en la distribución de una medida continua.',objetivo:'o2'},
 {pregunta:'De 20 estudiantes, 10 eligen la red A. ¿Qué puede afirmar la redacción?',opciones:['A tiene mayoría absoluta','A reúne exactamente la mitad del grupo','A supera por diez votos a todas las demás juntas','A representa el 10 % del grupo'],correcta:1,bien:'10/20 = 0,5. La otra mitad eligió opciones distintas de A.',mal:'Para una mayoría absoluta se necesita más del 50 %.',objetivo:'o3'},
 {pregunta:'¿Por qué se tocan las barras de un histograma de tiempos agrupados en intervalos consecutivos?',opciones:['Todos los intervalos tienen igual frecuencia','El mismo dato se cuenta en ambos intervalos','Los intervalos comparten un límite sin dejar huecos','Todas las mediciones tienen valores enteros'],correcta:2,bien:'En [1, 2) y [2, 3), el 2 pertenece solo al segundo intervalo.',mal:'La continuidad se refiere al eje de tiempos, no a la altura.',objetivo:'o1'},
 {pregunta:'En A2:A21 hay nombres de redes y celdas vacías. ¿Qué función cuenta solo las apariciones de Instagram?',opciones:['CONTARA','CONTAR.SI','CONTAR','CONTAR.BLANCO'],correcta:1,bien:'CONTAR.SI compara cada respuesta con un criterio. CONTARA cuenta todas las no vacías.',mal:'CONTAR identifica números y CONTAR.BLANCO cuenta vacíos.',objetivo:'o2'},
 {pregunta:'De 25 estudiantes, 6 eligieron Edge. ¿Cuál es su frecuencia porcentual?',opciones:['6 %','19 %','24 %','25 %'],correcta:2,bien:'6 ÷ 25 = 0,24. Al multiplicar por 100 se obtiene 24 %.',mal:'Usa el total de respuestas como denominador.',objetivo:'o2'},
 {pregunta:'Se vendieron 12 cajas de mango, 8 de yuca y 15 de plátano. ¿Qué comparación es correcta?',opciones:['Mango supera a yuca por 3 cajas','Plátano supera a mango por 3 cajas','Yuca supera a mango por 4 cajas','Plátano supera a yuca por 5 cajas'],correcta:1,bien:'15 − 12 = 3 cajas. La diferencia entre plátano y yuca es 7.',mal:'Resta los conteos en el orden indicado.',objetivo:'o3'},
 {pregunta:'Chrome recibió 11 votos, Edge 6, Firefox 5 y Safari 3. ¿Qué titular respeta el alcance de la encuesta?',opciones:['Chrome supera la mitad del curso','El 44 % de Montería prefiere Chrome','Chrome y Edge reúnen el 60 % del curso','Chrome lidera el curso con el 44 %'],correcta:3,bien:'11/25 equivale al 44 %. El grupo encuestado es el curso.',mal:'Evita generalizar a toda la ciudad. Los dos primeros suman 17 de 25.',objetivo:'o3'},
 {pregunta:'Cinco de los 20 almuerzos fueron alitas. ¿Qué ángulo les corresponde en el gráfico circular?',opciones:['25°','72°','90°','180°'],correcta:2,bien:'5 ÷ 20 = 0,25. Un cuarto de 360° mide 90°.',mal:'Convierte la proporción en grados, no en porcentaje.',objetivo:'o2'}
];
const repasar=[['Recuento',4],['Tabla',6],['Intervalos',11],['Porcentaje',7],['Continuidad',11],['Herramientas',12],['Proporción',7],['Barras',9],['Encuesta',15],['Sectores',10]];
// Evidencias de partida, sin mostrar el cálculo solicitado.
const evidencias=[
 '<small>Extracto de la encuesta</small>A · B · A · A · B<br>B · C · A · C · A',
 tabla(frutas,[6,3,3],'Compras en Cereté',true),
 '<small>Estaturas (cm)</small>151 · 159 · 160<br>157 · 163 · 154',
 barras(['A','B','C'],[10,7,3]),
 '<small>Tiempos (s)</small>1,2 · 1,8 · 2,0<br>2,3 · 2,6 · 2,9',
 '<small>A2:A21 · Extracto</small>Instagram<br>Facebook<br>—<br>Instagram',
 tabla(nombres,encuesta,'Encuesta del curso',true),
 barras(productos.slice(0,3),[12,8,15],15),barras(nombres,encuesta),
 tabla(['Alitas','Otros'],[5,15],'Almuerzos',true)];

const quizBox=$('[data-quiz-tarjeta]');
const errores=new Set();
const avance=document.createElement('output');
$('.quiz-puntos').after(avance);
const actualizarQuiz=()=>{
 const final=$('.quiz-final');
 const n=$$('.quiz-puntos .ok,.quiz-puntos .mal').length;
 avance.textContent=n+' de 10 completadas';
 if(final){
  if($('.repaso',final))return;
  const destinos=errores.size?[...errores]:[0,4,8];
  final.insertAdjacentHTML('beforeend','<div class="repaso"><strong>'+(errores.size?'Conceptos por reforzar':'¡Caso resuelto! Sigue practicando')+'</strong><div>'+destinos.map(i=>boton(repasar[i][0],'data-go="'+repasar[i][1]+'"')).join('')+'</div></div>');
  return;
 }
 const q=$('h3',quizBox);
 if(!q||$('.evidencia',quizBox))return;
 const i=parseInt(q.textContent)-1;
 if(i===0)errores.clear();
 quizBox.insertAdjacentHTML('afterbegin','<div class="evidencia">'+evidencias[i]+'</div>');
 if(i&&hojas[17].classList.contains('present')){q.tabIndex=-1;q.focus({preventScroll:true});}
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


ova.arrancar({
 alIniciar:progreso,
 alClic,
 reveal:{controls:true,scrollActivationWidth:0,keyboardCondition:e=>!e.target.closest('input,select,textarea')&&!(e.target.closest('button,a')&&['Enter',' '].includes(e.key))},
 animaciones:{portada:s=>{
  if(!MOVIMIENTO)return;
  ova.registrar(gsap.fromTo($$('.bar',s),{scaleY:0,svgOrigin:'0 360'},{scaleY:1,duration:.65,stagger:.1,ease:'power2.out'}));
 }},
 quiz:{preguntas:QUIZ,mezclarOpciones:true,mensajes:{alto:'¡Edición lista! Ya puedes organizar, representar e interpretar datos.',medio:'Repasa los casos que te generaron dudas.',bajo:'Prueba de nuevo las gráficas y sus tablas antes de repetir.'}}
});
})();
