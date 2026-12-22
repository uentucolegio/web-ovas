(()=>{
'use strict';
const stops=[4,6,7,8,9,11,12,14,15,16],sizes=[4,3,3,4];
const ova=OVA.crear({clave:'ova-leyes-adicion-multiplicacion-sinu-v1',xpMax:240,descubrimientos:stops.map(n=>'d'+n)});
const {estado:E,guardar,MOVIL,MOVIMIENTO}=ova;
const done=E.trabajo??={}, $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)), el=id=>document.getElementById(id);
const slides=all('.fair'),put=(id,s)=>el(id).innerHTML=s,act=(id,f)=>el(id).onclick=f;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const fmt=n=>n.toLocaleString('es-CO',{maximumFractionDigits:2,useGrouping:false}),pct=v=>fmt(v*100)+' %';
const btn=(text,attr='')=>`<button type="button" ${attr}>${text}</button>`,jump=(t,n)=>btn(t,`data-go="${n}"`);
const box=(id,cl='')=>`<div id="${id}" class="${cl}"></div>`;
const svg=(w,h,s)=>`<svg aria-hidden="true" viewBox="0 0 ${w} ${h}">${s}</svg>`;
const gold='#ffda79',blue='#65e1d4',violet='#e0c4ff',red='#ffab9c';
const txt=(x,y,s,c='white',f=20)=>`<text x="${x}" y="${y}" font-size="${f}" fill="${c}" text-anchor="middle" font-weight="600">${s}</text>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const dark='#123b39';
const line=(x,y,a,b,c='white',w=3)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
const field=(id,label)=>`<label>${label} <input autocomplete="off" type="text" inputmode="text" maxlength="18" id="${id}"></label>`;
const range=(id,text,max,v,min=0)=>`<label class="slider">${text}<input id="${id}" type="range" min="${min}" max="${max}" value="${v}"><output for="${id}">${v}</output></label>`;
function value(s){
 const a=s.trim().replace(',','.').match(/^(\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*(\d+)|\s*(%))?$/);
 return a&&(a[2]===undefined||+a[2]>0)?+a[1]/(a[3]?100:a[2]===undefined?1:+a[2]):NaN;
}
const eq=(s,v)=>Math.abs(value(s)-v)<(Number.isInteger(v)?1e-9:v<.01?.000051:.00051);
function stage(n,left,right){
 const alt={4:'Solo A, dos. Ambos, dos. Solo B, dos. Ninguno, cero.',6:'Solo A, tres. Ambos, dos. Solo B, tres. Ninguno, dos.',7:'Los códigos del 1 al 5 aparecen en ambas listas.',9:'Solo A, trece. Ambos, cinco. Solo B, diez. Ninguno, doce.',15:'El 60 % es móvil y el resto de escritorio. Chrome representa el 70 % en móvil y el 50 % en escritorio.'};
 if(alt[n])left='<span class="assist">'+alt[n]+'</span>'+left;
 put('stage'+n,`<div class="layout"><div class="pizarra">${left}</div><div class="card">${right}<div id="fb${n}" role="status"></div></div></div>`)
}
const attempts={};
function feedback(n,ok,text,extra='',key=n){
 attempts[key]=ok?0:(attempts[key]||0)+1;
 const pane=el('fb'+n);pane.className=ok?'ok':'retry';
 pane.textContent=(ok?'✓ Lía · ':'Lía · Pista '+Math.min(2,attempts[key])+' · ')+(attempts[key]>1&&extra?extra:text);
}
function score(n,ok,yes,no,hint,b){
 feedback(n,ok,ok?yes:no,hint);
 if(ok&&stops.includes(n)){ova.descubrir('d'+n,b);sync()}
}
function choices(id,labels,fn){
 put(id,labels.map(t=>btn(t)).join(''));
 [...el(id).children].forEach((b,i)=>b.onclick=()=>fn(i,b))
}
function pick(id,i){[...el(id).children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
function pulse(target){
 if(MOVIMIENTO)target?.animate([{opacity:.38,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
}
const lia=`<path d="M22 232Q-12 169 32 120Q70 71 131 124Q172 169 143 237" fill="#162434"/><path d="M8 275Q14 196 83 202Q145 197 160 275" fill="#f7c351"/><path d="M45 210L81 261L119 210" fill="#008875"/><circle cx="81" cy="161" r="56" fill="#c57d4f"/><path fill="#1d2736" d="M21 152Q30 72 106 105Q147 119 138 171L99 131L72 146L81 126Z"/><g stroke="#172c37" stroke-width="4" fill="none"><circle cx="58" cy="167" r="19"/><circle cx="105" cy="167" r="19"/><path d="M77 167H86M71 192Q81 203 92 192"/></g><circle cx="58" cy="167" r="4"/><circle cx="105" cy="167" r="4"/><path fill="#f9d481" d="M30 117Q26 46 83 62Q139 45 137 117Z"/><path stroke="#9d5527" stroke-width="14" d="M29 106H137"/><ellipse cx="82" cy="117" rx="82" ry="12" fill="#ffdf94"/><path d="M30 224L79 237L132 224V278H30Z" fill="#fffae3" stroke="#a16225" stroke-width="4"/><path d="M79 237V278" stroke="#bd9866" stroke-width="3"/>`;
function guide(mode){
 const thinking=mode==='pensar', happy=mode==='logro';
 const face=lia.split('<path d="M30 224')[0]
  .replace('M71 192Q81 203 92 192',thinking?'M75 195Q83 191 90 195':happy?'M68 190Q81 212 96 190Z':'M71 192Q81 203 92 192')
  .replaceAll('cy="167" r="4"',thinking?'cy="163" r="4"':happy?'cy="166" r="5"':'cy="167" r="4"');
 const hand=thinking?'M123 260Q139 219 98 207':happy?'M132 253Q183 228 186 158':'M133 249Q177 256 183 212';
 const fingers=thinking?'M99 208l-12 -8':happy?'M186 158l-9 -20M187 157l7 -24M189 161l15 -13':'M183 212v-25M183 210l-12 -8';
 return svg(224,234,`<g transform="translate(14 -49) rotate(${thinking?-6:happy?5:0} 82 175)">${face}</g>
 <g transform="translate(8 -49)" stroke-linecap="round" fill="none"><path d="${hand}" stroke="#c57d4f" stroke-width="21"/><path d="${fingers}" stroke="#c57d4f" stroke-width="9"/><path d="M127 246l12 16" stroke="#ffcf68" stroke-width="35"/></g>`);
}
// Casetas, guirnalda, visitantes y acreditación de la feria.
function booth(x,y,color,label,icon){
 return `<g transform="translate(${x} ${y})">
 <rect x="8" y="35" width="146" height="120" fill="#ffefcb" rx="8"/>
 <rect x="18" y="55" width="126" height="69" rx="5" fill="${dark}"/>
 ${txt(81,99,icon,color,34)}
 ${repeat(7,i=>`<path fill="${i%2?color:'#fff5d7'}" d="M${10+20*i} 0h20l${(i-2)*3} 34q-12 23-23 0Z"/>`)}
 <rect y="121" width="162" height="40" rx="6" fill="${color}"/>${txt(81,147,label,dark,17)}</g>`
}
function person(x,y,i){
 return `<g transform="translate(${x} ${y})">${circle(0,0,11,['#c47648','#ffcb94','#93512c'][i%3])}<path d="M-11 0Q-12 -24 12 -5L13 3L5 -4Z" fill="#142632"/><path d="M-15 37Q-16 10 0 11Q15 10 15 37" fill="${[blue,red,gold,violet][i%4]}"/><path d="M-7 14L0 24L7 14" stroke="white" fill="none"/>${circle(0,25,3,dark)}</g>`
}
function fair(){
 return svg(560,410,`<path d="M-12 343Q97 285 238 355T612 334" stroke="#41978f" stroke-width="62" fill="none"/>
 <path d="M-12 343Q97 285 238 355T612 334" stroke="${blue}" stroke-width="3" stroke-dasharray="15 12" fill="none"/>
 <path d="M0 0Q280 103 560 0" fill="none" stroke="white" stroke-width="2"/>
 ${repeat(15,i=>`<path d="M${9+i*37} ${4+47*Math.sin(i*Math.PI/14)}l12 22 11 -22Z" fill="${[red,blue,gold,violet][i%4]}"/>`)}
 ${txt(280,119,'F E R I A   •   S I N Ú',gold,26)}
 ${booth(18,150,blue,'Programación','&lt;/&gt;')}${booth(378,150,gold,'Diseño','✎')}
 <g transform="translate(199 106) scale(.98)">${lia}<path d="M46 215L80 248L119 215" stroke="#ec705f" stroke-width="6" fill="none"/><rect x="47" y="235" width="68" height="40" rx="6" fill="white"/>${txt(81,262,'LÍA',dark,20)}</g>
 ${repeat(6,i=>person(i<3?42+i*52:410+(i-3)*50,330+i%2*20,i))}`)
}
put('scene',fair()+'<b>Montería · Córdoba</b><small>Simulación educativa · Datos ficticios</small>');
const liaTip=(s,mode='explicar')=>`<div class="lia">${guide(mode)}<div><b>Lía · Coordinadora</b><br>${s}</div></div>`;
put('coach',liaTip('Elige una estrategia, calcula y explica qué decisión permite tomar tu resultado.'));
const names=['Ana','Luis','Sara','Juan','Sol','José'];
const cardName=i=>`<span class="ticket">${svg(38,55,person(19,13,i))}${names[i]}<small>#0${i+1}</small></span>`;
stage(2,box('lists')+box('total2'),liaTip('Ana aparece en ambos talleres. Observa cómo se reúnen sus dos registros en una credencial. Ahora busca otra coincidencia.','pensar')+box('dupes')+btn('Restaurar listas','id="reset2"')+jump('Ver objetivos →',3));
let merged=[];
function lists(){
 const groups=[[0,1,2,3],[0,2,4,5]];
 put('lists',groups.map((g,i)=>'<b>'+['Programación','Diseño'][i]+'</b><div class="tickets">'+g.filter(k=>!i||!merged.includes(k)).map(cardName).join('')+'</div>').join(''));
 put('total2',8-merged.length+' credenciales · '+merged.length+' coincidencias unificadas');
 choices('dupes',names,(k,b)=>{
 const ok=[0,2].includes(k)&&!merged.includes(k);
 if(ok){merged.push(k);lists();pulse(el('lists'));el('dupes').children[k].focus({preventScroll:true})}
 feedback(2,ok,ok?(merged.length===2?'8 registros − 2 repetidos = 6 personas. Conservamos ambas inscripciones.':'Una credencial menos. Busca la otra persona inscrita dos veces.'):'Compara el número de identificación en las dos listas.')
 })
}
act('reset2',()=>{merged=[];lists();put('fb2','')});lists();
// Partición de un universo finito. El tamaño de los círculos es esquemático.
function regions(N,a,b,c){return [a-c,c,b-c,N-a-b+c]}
const part=['Solo A','Ambos','Solo B','Ninguno'],colors=[blue,violet,gold,'#e1eae5'];
function venn(v,sel=[0,1,2,3],A='A',B='B'){
 const paint=i=>sel.includes(i)?colors[i]:'#315857';
 return svg(530,274,`<rect x="4" y="4" width="522" height="265" rx="19" fill="${sel.includes(3)?'#486964':dark}" stroke="#a0c9b9" stroke-dasharray="6 4"/>
 ${txt(185,34,A,blue)}${txt(345,34,B,gold)}
 ${circle(196,144,101,paint(0))}${circle(334,144,101,paint(2))}
 <path d="M265 70.24A101 101 0 0 1 265 217.76A101 101 0 0 1 265 70.24" fill="${paint(1)}"/>
 ${[196,334].map(x=>`<circle cx="${x}" cy="144" r="101" stroke="white" fill="none" stroke-width="2"/>`).join('')}
 ${[164,265,366,469].map((x,i)=>txt(x,i===3?221:136,part[i],i<3&&sel.includes(i)?dark:'white',17)+txt(x,i===3?250:172,String(v[i]),i<3&&sel.includes(i)?dark:'white',23)).join('')}`)
}
stage(4,venn([2,2,2,0],[0,1,2],'Taller A','Taller B')+'A ∪ B · Seis asistentes en total', '<b>Ejemplo · A y B</b><p>Ana y Sara están en ambos talleres. La unión incluye también a quienes van a uno solo.</p><b>¿Quiénes cuentan si pedimos A o B?</b>'+box('or4'));
choices('or4',['Solo las dos personas comunes','Las seis personas','Solo las cuatro de un taller'],(i,b)=>score(4,i===1,'2 + 2 + 2 = 6. Cada asistente cuenta una vez.','«O» incluye a quien cumple las dos condiciones.','Suma solo A, ambos y solo B.',b));
function marbles(r,a,g=0){
 const N=r+a+g;
 return svg(420,158,`<path d="M24 10Q3 144 42 145H378Q417 144 396 10" fill="#ffffff12" stroke="#fff5d7" stroke-width="4"/>`+repeat(N,i=>{
 const x=72+i%5*69,y=47+Math.floor(i/5)*61,k=i<r?0:i<r+a?1:2;
 return circle(x,y,26,[red,'#94d7ff','#97e5ae'][k])+txt(x,y+7,'RAV'[k],dark,22)
 }))
}
stage(5,marbles(4,3,3)+'4 rojas · 3 azules · 3 verdes'+box('single5'),'<b>Eventos mutuamente excluyentes</b><p>En una extracción no pueden salir ambos colores. P(R ∩ A) = 0.</p><div class="math">P(R ∪ A) = P(R) + P(A)<br>4/10 + 3/10 = 7/10 = 70 %</div>Elige otra pareja para comparar.'+box('mix5'));
choices('mix5',['Roja o azul','Roja o verde','Azul o verde'],i=>{pick('mix5',i);put('single5',i===2?'(3 + 3) / 10 = 60 %':'(4 + 3) / 10 = 70 %');pulse(el('single5'))});el('mix5').firstChild.click();
stage(6,box('layers')+box('formula6'),'<b>Lee las capas de la suma</b>'+box('steps6')+box('note6')+'<p>Si el centro aparece en cada lista, ¿qué debes hacer al sumarlas?</p>'+box('fix6'));
choices('steps6',['1 · A','2 · Añadir B','3 · Corregir'],i=>{
 pick('steps6',i);put('layers',venn([3,2,3,2],i?[0,1,2]:[0,1]));
 put('formula6',['P(A) = 5/10','5/10 + 5/10 = 10/10','P(A ∪ B) = P(A) + P(B) − P(A ∩ B)'][i]);
 put('note6',['Tres solo en A y dos comunes forman A.','La suma incluye dos veces el centro. Dos personas están fuera.','(5 + 5 − 2) / 10 = 80 %. Son ocho personas diferentes.'][i]);pulse(el('layers'))
});el('steps6').firstChild.click();
choices('fix6',['Restarlo una vez','Eliminarlo dos veces','Sumarlo otra vez'],(i,b)=>score(6,i===0,'Se resta una copia. La otra permanece en la unión.','Queremos que cada persona cuente una vez.','De dos copias conserva una.',b));
stage(7,box('scan')+box('scanCount'),'<b>Grupo de programación web</b><p>18 usuarios de laptop y 15 de tablet producen 33 registros. Quienes usan ambas tienen dos registros.</p>'+field('deduct','¿Cuántos registros sobran?')+btn('Unificar listas','id="dedup"')+btn('Repetir','id="again7"'));
function scan(correct){
 put('scan',svg(510,237,repeat(correct?28:33,i=>{
 const common=i<5||i>=28;
 const x=34+i%9*55,y=32+Math.floor(i/9)*56;
 return circle(x,y,23,common?violet:i<18?blue:gold)+txt(x,y+6,'#'+(i>=28?i-27:i+1),dark,16)
 })));put('scanCount',correct?'28 estudiantes distintos · 12 sin estos dispositivos':'33 registros · Busca los códigos repetidos')
}
scan(false);act('again7',()=>{scan(false);el('deduct').value='';put('fb7','')});
act('dedup',e=>{const ok=eq(el('deduct').value,5);scan(ok);pulse(el('scan'));score(7,ok,'(18 + 15 − 5) / 40 = 28/40 = 70 %. El 30 % restante no usa ninguno.','Cuenta los códigos que aparecen dos veces.','Del #1 al #5 hay dos copias por persona.',e.currentTarget)});
const counts=v=>'<table><tr>'+part.map(x=>'<th>'+x+'</th>').join('')+'</tr><tr>'+v.map(x=>'<td>'+x+'</td>').join('')+'</tr></table>';
stage(8,box('venn8')+box('count8'),range('N','Total',100,40,1)+range('A','Laptop',40,18)+range('B','Tablet',40,15)+range('C','Ambos',15,5)+box('union8','math')+btn('Restaurar','id="reset8"')+'<p>Con los totales fijos, aumenta «Ambos». ¿Qué pasa con la unión?</p>'+box('ask8'));
function update8(){
 put('fb8','');
 const N=+el('N').value;
 for(const id of ['A','B'])el(id).max=N;
 const a=+el('A').value,b=+el('B').value;
 const prev=+el('C').value;el('C').min=0;el('C').max=Math.min(a,b);el('C').min=Math.max(0,a+b-N);el('C').value=prev;
 const c=+el('C').value,v=regions(N,a,b,c);
 for(const id of 'NABC')el(id).nextSibling.value=el(id).value;
 put('venn8',venn(v,undefined,'A · Laptop','B · Tablet'));
 put('count8',counts(v)+`Ambos · mínimo ${el('C').min}, máximo ${el('C').max}`);
 put('union8',`(${a} + ${b} − ${c}) / ${N} = ${a+b-c}/${N} ≈ ${pct((a+b-c)/N)}`)
}
for(const id of 'NABC')el(id).oninput=update8;
act('reset8',()=>{el('N').value=40;update8();el('A').value=18;el('B').value=15;update8();el('C').value=5;update8()});update8();
choices('ask8',['Aumenta','Disminuye','Es igual'],(i,b)=>score(8,i===1,'Cada coincidencia adicional resta una persona del total único.','Fíjate en el signo que precede a la intersección.','Prueba con 5 y luego 6 en Ambos, manteniendo 18 y 15.',b));
stage(9,box('venn9')+box('bars9'),'<b>A · Laptop　 B · Tablet</b><p>Solo A = 18 − 5 = 13. Para practicar, elige una pregunta y marca todas las regiones que le corresponden.</p><label>Mostrar <select id="region">'+['Exactamente uno','A o B','A y B','Solo A','Solo B','Ninguno'].map(t=>'<option>'+t+'</option>').join('')+'</select></label>'+box('parts9')+btn('Verificar selección','id="test9"'));
const chosen=new Set(),v9=regions(40,18,15,5);
function paint9(){
 put('venn9',venn(v9,[...chosen]));
 const sum=[...chosen].reduce((a,i)=>a+v9[i],0);
 put('bars9',[[18,'Laptop'],[15,'Tablet'],[28,'Unión'],[sum,'Selección']].map(([x,t])=>`<div class="bar">${t}<meter min="0" max="40" value="${x}" aria-label="${t}"></meter>${x} · ${pct(x/40)}</div>`).join(''));
 [...el('parts9').children].forEach((b,i)=>b.setAttribute('aria-pressed',chosen.has(i)))
}
choices('parts9',part,(i)=>{if(chosen.has(i))chosen.delete(i);else chosen.add(i);paint9()});
el('region').onchange=()=>{chosen.clear();paint9();put('fb9','')};paint9();
act('test9',e=>{
 const i=el('region').selectedIndex,answer=['02','012','1','0','2','3'][i];
 score(9,[...chosen].sort().join('')===answer,['13 + 10 = 23. El centro pertenece a los dos.','La unión reúne 28 de 40.','Los 5 comunes cumplen las dos condiciones.','18 − 5 = 13.','15 − 5 = 10.','40 − 28 = 12.'][i],['Excluye el centro y el exterior.','Incluye el centro una vez.','Busca la coincidencia.','Quita los comunes de A.','Quita los comunes de B.','Busca fuera de los dos círculos.'][i],'Revisa cada región por separado. ¿Cumple la condición?',e.currentTarget)
});
stage(10,box('grid10','pairs')+box('calc10'),'<b>Ejemplo · Cara y par</b><p>C2, C4 y C6 son tres pares de doce. C significa cara y S, sello.</p>'+box('coin')+box('dice')+liaTip('Selecciona un resultado de moneda y una condición del dado. ¿Qué casillas cumplen ambas?'));
let side=0,die=0;
function pairs(){
 pick('coin',side);pick('dice',die);
 const nums=[2,4,6];
 const good=[nums,[1,3,5],[5,6]][die];
 put('grid10',repeat(12,i=>`<span class="${Math.floor(i/6)===side&&good.includes(i%6+1)?'hit':''}">${i<6?'C':'S'}${i%6+1}</span>`));
 put('calc10',good.map(x=>'CS'[side]+x).join(' · ')+'<p>1/2 × '+good.length+'/6 = '+good.length+'/12 ≈ '+pct(good.length/12)+'</p>');pulse(el('grid10'))
}
choices('coin',['Cara','Sello'],i=>{side=i;pairs()});choices('dice',['Par','Impar','Mayor que 4'],i=>{die=i;pairs()});pairs();
stage(11,svg(480,184,repeat(12,i=>circle(48+i%6*77,51+Math.floor(i/6)*82,32,i<6&&i%2?gold:'#47746c')+txt(48+i%6*77,58+Math.floor(i/6)*82,(i<6?'C':'S')+(i%6+1),i<6&&i%2?dark:'white')))+'P(A ∩ B) = P(A) × P(B)<p>1/2 × 3/6 = 3/12 = 1/4 = 25 %</p>', '<b>1 · Cara ocupa media matriz.</b><p>2 · Dentro de esa fila, 3 de 6 números son pares.</p><p>3 · El producto indica qué parte del total cumple las dos condiciones.</p>'+field('joint','Ahora, sello y mayor que 4. Usa fracción o %. Si redondeas, deja un decimal.')+btn('Comprobar','id="test11"'));
function numeric(n,id,target,yes,no,hint){
 act('test'+n,e=>score(n,eq(el(id).value,target),yes,no,hint,e.currentTarget))
}
numeric(11,'joint',1/6,'S5 y S6 son dos de doce. 1/2 × 2/6 = 1/6 ≈ 16,67 %.','El dado permite 5 o 6. Recuerda la moneda.','Hay dos pares favorables entre doce.');
stage(12,box('urns')+btn('Observar tras una roja','id="take"')+btn('Reiniciar','id="return"'),'<b>Dos rojas seguidas</b><p>Con devolución, la primera vuelve a la urna y la segunda mantiene su probabilidad.</p><div class="math">4/10 × 4/10 = 16 %</div>'+box('without')+'<p>Si apartas la primera roja, ¿qué ocurre con la probabilidad de dos rojas?</p>'+box('ask12'));
function urn(taken){
 put('urns',`<div>Con devolución · 4 R y 6 A${marbles(4,6)}</div><div>Sin devolución · ${taken?3:4} R y 6 A${marbles(taken?3:4,6)}</div>`);
 put('without',taken?'Sin devolución quedan 3 rojas de 9. <b>4/10 × 3/9 = 2/15 ≈ 13,33 %.</b>':'Observa las dos urnas después de extraer una roja.');pulse(el('urns'))
}
act('take',()=>urn(true));act('return',()=>urn(false));urn(false);
choices('ask12',['Baja','Sube','No cambia'],(i,b)=>{urn(true);score(12,i===0,'La segunda probabilidad baja del 40 % al 33,33 % aproximadamente.','Revisa cuántas rojas quedan entre las nueve fichas.','Compara 3/9 con 4/10.',b)});
stage(13,box('hundred')+box('context'),'<b>Regla general si P(A) &gt; 0</b><div class="math">P(A ∩ B) = P(A) × P(B | A)</div><p>La barra se lee «dado que». Si P(B | A) = P(B), hay independencia. Si cambia, hay dependencia.</p>'+box('zoom')+box('step13'));
choices('zoom',['100 visitas','60 móviles','Ambas condiciones'],i=>{
 pick('zoom',i);
 put('hundred',svg(440,233,repeat(100,k=>circle(20+k%10*44,12+Math.floor(k/10)*23,9,i===0?blue:k<42&&i===2?gold:k<60?blue:'#58716d'))));
 pulse(el('hundred'));put('context',['100 visitas en total','60 de 100 usan móvil','42 de 60 usan Chrome en móvil'][i]);
 put('step13',['El total de referencia son todas las visitas.','La condición móvil reduce el grupo a 60.','70 % de 60 = 42. Del total, 0,60 × 0,70 = 42 %.'][i])
});el('zoom').lastChild.click();
function leaves(m,c,e){return [m*c,m*(1-c),(1-m)*e,(1-m)*(1-e)]}
const routeNames=['Móvil + Chrome','Móvil + otro','Escritorio + Chrome','Escritorio + otro'];
function tree(m,c,e,selected,results=true){
 const q=leaves(m,c,e);
 return svg(540,306,repeat(2,i=>{
 const y=78+i*150,active=selected.some(k=>Math.floor(k/2)===i);
 return line(22,150,172,y,active?gold:'#8cafa5',active?5:2)+txt(93,i?257:52,i?'Escritorio':'Móvil')+txt(93,i?283:78,pct(i?1-m:m),gold,18)
 })+circle(22,150,9,blue)+repeat(4,i=>{
 const y=38+i*75,j=i>>1,k=j?e:c,col=selected.includes(i)?gold:'#c7dfda';
 return line(172,78+j*150,370,y,col,selected.includes(i)?5:2)+txt(280,i%2?y+27:y-11,(i%2?'Otro ':'Chrome ')+((j?1-m:m)===0?'—':pct(i%2?1-k:k)),col,18)+circle(370,y,6,col)+txt(453,y+7,results?pct(q[i]):'?',col,22)
 }))
}
stage(14,box('tree14')+box('leaf14'),range('mobile','Móvil %',100,60)+range('cm','Chrome | móvil %',100,70)+range('ce','Chrome | PC %',100,50)+range('visits','Visitas',1000,100,1)+'<label>Seguir <select id="branch">'+routeNames.map(t=>'<option>'+t+'</option>').join('')+'</select></label>'+box('math14','math')+field('treeAns','Probabilidad del recorrido · % o decimal. Si redondeas, deja un decimal en el %')+btn('Verificar','id="test14"')+btn('Restaurar','id="base14"'));
const params=()=>['mobile','cm','ce'].map(id=>+el(id).value/100);
function treeUpdate(){
 const [m,c,e]=params(),n=+el('visits').value,i=el('branch').selectedIndex,q=leaves(m,c,e),a=i<2?m:1-m,k=i<2?c:e;
 for(const id of ['mobile','cm','ce','visits'])el(id).nextSibling.value=el(id).value;
 el('cm').disabled=!m;el('ce').disabled=m===1;
 put('tree14',tree(m,c,e,[i]));
 el('tree14').setAttribute('aria-label',routeNames.map((name,j)=>name+' '+pct(q[j])).join('. '));
 el('tree14').setAttribute('role','img');
 put('leaf14',`Suma de las cuatro rutas · 100 %<br>${routeNames[i]} · ≈ ${fmt(n*q[i])} visitas de ${n}`);
 put('math14',a===0?'Grupo vacío. La condición no se define. La intersección vale 0.':fmt(a)+' × '+fmt(i%2?1-k:k)+' = '+pct(q[i]));
 put('fb14','');el('treeAns').value=''
}
for(const id of ['mobile','cm','ce','visits','branch'])el(id).oninput=()=>{treeUpdate();if(id==='branch')pulse(el('tree14'))};
act('base14',()=>{[60,70,50,100,0].forEach((v,i)=>{if(i<4)el(['mobile','cm','ce','visits'][i]).value=v;else el('branch').selectedIndex=0});treeUpdate()});
treeUpdate();act('test14',e=>{
 const i=el('branch').selectedIndex,q=leaves(...params())[i];
 score(14,eq(el('treeAns').value,q),'El recorrido representa '+pct(q)+' del total. Las ramas hermanas se complementan.','Sigue la línea resaltada. Multiplica las proporciones sucesivas.','Si usas porcentajes, incluye el signo %.',e.currentTarget)
});
stage(15,box('tree15')+box('paths15'),'<b>Ejemplo · Otros navegadores</b><p>Móvil y otro = 18 %. Escritorio y otro = 20 %. Las rutas son excluyentes y suman 38 %.</p>'+field('chrome','Selecciona ambas rutas de Chrome. ¿Qué porcentaje total representan?')+btn('Sumar rutas','id="test15"'));
const paths=new Set();
choices('paths15',routeNames,(i,b)=>{if(paths.has(i))paths.delete(i);else paths.add(i);b.setAttribute('aria-pressed',paths.has(i));put('tree15',tree(.6,.7,.5,[...paths]));pulse(el('tree15'));put('fb15','')});
put('tree15',tree(.6,.7,.5,[]));
act('test15',e=>score(15,[...paths].sort().join()==='0,2'&&eq(el('chrome').value,.62),'42 % + 20 % = 62 %. Como 70 % dentro de móvil difiere del 62 % global, hay dependencia.','Marca los dos caminos que terminan en Chrome y suma sus probabilidades conjuntas.','Puedes comprobarlo restando el 38 % a 100 %.',e.currentTarget));
stage(16,box('logic'),liaTip('Dos eventos excluyentes con probabilidad positiva no son independientes. Su intersección vale cero, pero su producto es positivo.')+'<p>Queremos todas las visitas de Chrome por dispositivo. ¿Cómo combinas las leyes?</p>'+box('strategy'));
put('logic','<h3>¿Qué cuenta como éxito?</h3><div class="math">Al menos uno → Unión<br>Sumar y restar la coincidencia</div><div class="math">Ambos → Intersección<br>Multiplicar por la condicionada</div><p>Varios caminos incompatibles<br>↓<br>Sumar los productos</p>');
choices('strategy',['Sumar los porcentajes condicionados','Multiplicar en cada ruta y sumar las rutas','Multiplicar las rutas entre sí'],(i,b)=>score(16,i===1,'Ponderas cada navegador por su grupo. Después sumas rutas sin coincidencias.','Cada porcentaje condicionado tiene un grupo de referencia distinto.','Una visita no usa los dos dispositivos a la vez.',b));
// Un único registro por respuesta. El motor conserva los XP y las insignias.
const titles=['Inscripciones','Credenciales','Portal web','Apertura'];
const badges=['Conexiones descubiertas','Selector de estrategias','Control de aforo','Arquitecto de caminos','Coordinador tecnológico','Experto en probabilidad'];
const badgeKeys=['explorador','m1','m2','m3','m4','experto'];
// Trazos locales compartidos por las acreditaciones y los puestos.
const strokes=[
'M3 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0M9 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
'M4 12h16M12 4v16',
'M4 5v14M8 5v14M12 5v14M16 5v14M2 17L21 6',
'M3 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0M9 12a6 6 0 1 0 12 0a6 6 0 1 0-12 0M12 8v8',
'M4 4h16v16H4zM4 12h16M12 4v16',
'M5 5l14 14M19 5L5 19',
'M4 10a8 8 0 1 1 2 8M4 4v6h6',
'M3 12h5M8 5v14M8 5h7M8 19h7M15 2v6m0-6h6m-6 6h6M15 16v6m0-6h6m-6 6h6',
'M5 20v-8l8-8m-6 0h6v6M5 12h10l5 5m0-6v6h-6',
'M12 2l10 10-10 10L2 12zM9 15l6-6m-5 0h5v5',
'M4 3h16v18H4zM8 8h8M8 12h8M8 16h4',
'M2 5h20v14H2zM6 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0M5 16q3-5 6 0M14 10h5m-5 4h4',
'M2 4h20v13H2zM12 17v4m-5 0h10M9 8l-3 3 3 2m6-5 3 3-3 2',
'M5 22V3l14 4-14 5M2 22h7',
'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
];
const ink=(i,x=0,y=0,c='currentColor')=>`<path transform="translate(${x} ${y})" d="${strokes[i]}" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const tones=['#00695f','#a13a57','#774895','#285e9a','#994414','#73560b'];
const medals=()=>'<div class="medals">'+badges.map((name,i)=>{
 const got=E.insignias[badgeKeys[i]],tone=got?tones[i]:'#526566';
 const crest=svg(64,70,`<path fill="${tone}" d="M14 40L6 69l13-6 7 6 6-22 6 22 7-6 13 6-9-29Z"/>
 <path fill="${got?gold:'#ced9d6'}" stroke="${tone}" stroke-width="2" d="M32 1l12 5 11 2 3 11 5 11-6 12-3 10-12 3-10 5-12-5-11-3-3-10-5-12 5-11L9 8l11-2Z"/>
 ${circle(32,30,22,tone)}${ink([0,9,11,7,12,14][i],20,18,'white')}
 ${got?'':circle(51,50,12,'#fff')+'<path d="M46 48v-3a5 5 0 0 1 10 0v3M44 48h14v9H44z" fill="none" stroke="#334747" stroke-width="2"/>'}`);
 return `<div class="${got?'won':'locked'}" style="--tone:${tone}">${crest}${name}<small>${got?'✓ Obtenida':'Bloqueada'}</small></div>`
}).join('')+'</div>';
const completed=m=>Array.from({length:sizes[m-1]},(_,i)=>done[m+'-'+i]).filter(Boolean).length;
const missionButtons=(illustrate=false)=>'<div class="jobs">'+titles.map((t,i)=>{
 const r=completed(i+1),state=r===sizes[i]?'ready':r?'active':'waiting';
 const tone=['#b44156','#236b9a','#784596','#146857'][i];
 const stand=illustrate?svg(68,56,`<path d="M10 17h48v35H10Z" fill="#fff9df" stroke="#214942" stroke-width="2"/>
 <path fill="${tone}" d="M12 3h44l10 15H2Z M2 17h64v5H2Z M6 47h56v7H6Z"/>
 <path fill="white" d="M20 3h9l-2 15H14ZM39 3h9l6 15H41Z"/>
 ${ink(i+10,22,22,'#173f39')}`):'';
 return btn(`${stand}<span>${t}<small>${state==='ready'?'✓ Completa':r?'En progreso':'Pendiente'} · ${r}/${sizes[i]}</small></span>`,`class="${state}" data-go="${i+18}"`)
}).join('')+'</div>';
const progress=()=>`<b>${E.xp} / 240 XP · ${(E.xp/240*100).toLocaleString('es-CO',{maximumFractionDigits:1})} % · ${Object.keys(E.insignias).length} de 6 insignias</b><progress aria-label="XP acumulados" max="240" value="${E.xp}"></progress>`;
function sync(){
 if(E.xp===240)ova.ganarInsignia('experto',el('stage17'));
 put('stage17','<div class="layout"><div class="pizarra">'+fair()+'<b>Feria Conexión Sinú · Montería</b></div><div class="card">'+progress()+missionButtons()+medals()+'</div></div>')
}
function award(m,i,b){
 const id=m+'-'+i;
 if(done[id])return 'Ya acreditado.';
 done[id]=true;
 if(completed(m)===sizes[m-1])ova.completarMision('m'+m,'m'+m,10,b);
 else ova.sumarXP(10,b);
 sync();return '+10 XP'
}
sync();
const requests=['Extraer una ficha roja o verde.','Obtener sello y un número mayor que 4 al lanzar una moneda y un dado.','Elegir a un estudiante que use laptop o tablet.','Recibir una visita desde móvil y Chrome.'];
stage(18,'<h3>Solicitudes · Arrastra o selecciona</h3>'+box('requests'),'<b id="selection">Elige una solicitud.</b>'+box('bins')+box('count18')+btn('Practicar otra vez','id="repeat1"')+jump('Misión 2 →',19));
let selected=-1;
function selectCard(i){selected=i;pick('requests',i);put('selection','Solicitud '+(i+1)+' · ¿Qué ley usarías?')}
function classify(k,b){
 const i=selected;
 if(i<0)return feedback(18,false,'Selecciona primero una tarjeta.');
 const ok=i%2===k;
 const why=['La ficha tiene un solo color. Suma probabilidades excluyentes.','Los dos resultados deben ocurrir juntos.','Es una unión. Descuenta a quien usa ambos.','La segunda condición se aplica dentro de las visitas móviles.'][i];
 feedback(18,ok,ok?why+' '+award(1,i,b):'¿Basta al menos un evento o deben ocurrir los dos?',why,'req'+i);
 if(ok){el('requests').children[i].textContent='✓ '+requests[i];put('count18',completed(1)+' de 4 acreditadas');selected=-1;pick('requests',-1);put('selection','Selecciona otra tarjeta o repite.')}
}
function requestsUI(){
 choices('requests',requests,(i)=>selectCard(i));
 [...el('requests').children].forEach((b,i)=>{b.draggable=true;b.ondragstart=e=>{e.dataTransfer.setData('text/plain',String(i));selectCard(i)}});
 put('count18',completed(1)+' de 4 acreditadas');selected=-1;put('selection','Elige una solicitud.');put('fb18','')
}
requestsUI();act('repeat1',requestsUI);
choices('bins',['A ∪ B · Adición','A ∩ B · Multiplicación'],classify);
[...el('bins').children].forEach((b,i)=>{b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();classify(i,b)}});
stage(19,box('make19')+'A · Laptop　B · Tablet'+box('build19'),box('task2'));
put('build19',['Solo A','Ambos','Solo B','Ninguno'].map((s,i)=>field('v'+i,s)).join('')+btn('Validar diagrama','id="build"'));

function preview19(){put('make19',venn([0,1,2,3].map(i=>/^\d{1,2}$/.test(el('v'+i).value)?el('v'+i).value:'?')))}
for(let i=0;i<4;i++)el('v'+i).oninput=preview19;
preview19();
put('task2',liaTip('Los cuatro usuarios comunes están incluidos en ambos totales. Resta esos cuatro para hallar cada región exclusiva. El exterior completa los 30.'));
act('build',()=>{
 const ok=[8,4,6,12].every((x,i)=>el('v'+i).value.trim()===String(x));
 if(ok){for(let i=0;i<4;i++)el('v'+i).readOnly=true;render(2)}
 feedback(19,ok,ok?'8 + 4 + 6 + 12 = 30. Usa estas regiones para calcular.':'El centro ya cuenta en las dos listas. Revisa las regiones.','Solo A = 12 − 4. Solo B = 10 − 4. El resto queda fuera.')
});
stage(20,'<h3>200 visitas estimadas</h3>'+svg(460,216,line(18,102,220,54,gold)+line(18,102,220,172)+line(220,54,405,21,gold)+line(220,54,405,106)+txt(123,47,'Celular 55 %',gold)+txt(119,180,'Otro 45 %')+txt(342,71,'Chrome 80 %',gold)+txt(350,135,'Otro 20 %')+circle(18,102,10,blue)+circle(220,54,9,gold))+'El 80 % corresponde al grupo celular.',box('task3'));
stage(21,box('brief'),box('task4')+btn('Mi informe ↓','data-report'));
const tasks={
2:[
 ['¿Probabilidad de laptop o tablet?',.6,'(12 + 10 − 4)/30 = 18/30 = 60 %.','Suma las tres regiones interiores una vez.'],
 ['¿Probabilidad de solo laptop?',8/30,'Solo laptop = (12 − 4)/30 = 8/30 ≈ 26,67 %.','Excluye la coincidencia del total de laptop.'],
 ['¿Cuántos no usan ninguno?',12,'30 − 18 = 12 estudiantes.','Resta la unión al total de estudiantes.']],
3:[
 ['¿Probabilidad de celular y Chrome?',.44,'0,55 × 0,80 = 0,44, una parte del total.','Elige primero el grupo celular. Multiplica por su proporción de Chrome.'],
 ['¿Qué recorrido respeta la condición?',1,'El 80 % tiene como referencia las visitas del 55 % móvil.','Lee «de esas visitas». Ese grupo debe ir primero.', ['Chrome 80 % → celular 55 %','Celular 55 % → Chrome 80 %','Computador 45 % → Chrome 80 %']],
 ['¿Cuántas visitas se esperan desde celular y Chrome?',88,'200 × 0,44 = 88 visitas esperadas.','Multiplica el total por la probabilidad conjunta.']],
4:[
 ['¿Cuántas personas asistirán a uno o ambos talleres?',80,'55 + 40 − 15 = 80 participantes diferentes.','Descuenta las inscripciones repetidas.'],
 ['¿Cuántas credenciales adicionales se necesitan?',5,'80 − 75 = 5. Solicita cinco credenciales más.','Compara los participantes únicos con las credenciales disponibles.'],
 ['¿Cuántas visitas móviles con Chrome se esperan?',210,'500 × 0,60 × 0,70 = 210 visitas previstas.','Sigue solo la rama de Chrome en móvil.'],
 ['¿Cuántas visitas con Chrome se esperan en total?',310,'210 + 500 × 0,40 × 0,50 = 310. Conviene probar Chrome.','Añade las visitas desde escritorio con Chrome.']]
};
const pos={};
function render(m){
 const i=pos[m],t=tasks[m][i];
 if(m===4)put('brief',i<2?boothView()+'<p>100 inscritos · 55 en programación · 40 en diseño · 15 en ambos</p><b>75 credenciales disponibles</b>':tree(.6,.7,.5,i===2?[0]:[0,2],i===4)+'500 visitas · Móvil 60 %, escritorio 40 %. Chrome en cada grupo, 70 % y 50 % respectivamente.');
 const controls=btn('Repetir misión','data-again="'+m+'"')+jump(m<4?'Siguiente misión →':'Evaluación →',m+18);
 put('task'+m,t?`<b>Encargo ${i+1} de ${sizes[m-1]} · ${completed(m)} acreditados</b><p>${t[0]}</p>`+(t[4]?box('options3'):field('answer'+m,t[1]<1?'Fracción, decimal o porcentaje con %. Si redondeas, deja tres cifras decimales o un decimal en el %':'Cantidad')+btn('Comprobar','id="check'+m+'"')):`<h3>✓ ${badges[m]}</h3><p>Completaste los ${sizes[m-1]} encargos. Puedes repetirlos sin duplicar puntos.</p>`+controls);
 if(!t)return;
 const grade=(v,b)=>{
  const ok=t[4]?v===t[1]:eq(v,t[1]);
  if(!ok)return feedback(m+17,false,t[3],['Prueba otra vez.', '','Separa solo A, solo B y el centro. Para probabilidades divide entre 30.','55 de cada 100 son móviles. De esas 55 toma el 80 %.','Para el aforo usa personas únicas. Para el portal suma solo recorridos incompatibles.'][m],'m'+m+i);
  const reward=award(m,i,b);pos[m]++;render(m);
  feedback(m+17,true,t[2]+' '+reward);
  el('task'+m).querySelector('input,button')?.focus({preventScroll:true})
 };
 if(t[4])choices('options3',t[4],grade);
 else act('check'+m,e=>grade(el('answer'+m).value,e.currentTarget))
}
function boothView(){return svg(460,195,booth(35,20,blue,'Programación','55')+booth(262,20,gold,'Diseño','40')+circle(230,90,35,violet)+txt(230,98,'15',dark,23))}
for(let m=2;m<=4;m++){pos[m]=completed(m);if(m!==2)render(m)}
for(const id of ['legend','total2','single5','note6','union8','bars9','calc10','without','step13','leaf14','selection'])el(id)?.setAttribute('aria-live','polite');
const modal=el('journal');
function panel(title,body){
 modal.classList.toggle('coord',title==='Mi coordinación');
 put('topic',title);put('pages',body);if(!modal.open)modal.showModal();else modal.querySelector('form button').focus();modal.scrollTop=0
}
const labels=['Unión','Adición','Recuento','Venn','Regiones','Producto','Devolución','Árbol','Rutas','Estrategia'];
function dashboard(){
 panel('Mi coordinación',`<div class="credential"><b>Conexión Sinú · Personal de organización</b><label>Nombre opcional <input id="person" maxlength="65"></label>${progress()}</div><h3>Descubrimientos · ${Object.keys(E.descubrimientos).length}/10</h3><div class="trail">${stops.map((n,i)=>btn(svg(24,24,ink(i))+labels[i]+(E.descubrimientos['d'+n]?' ✓':''),`aria-label="${labels[i]} · ${E.descubrimientos['d'+n]?'Descubierto':'Pendiente'}" class="${E.descubrimientos['d'+n]?'found':''}" data-go="${n}"`)).join('')}</div><h3>Puestos de la feria</h3>${missionButtons(true)}<h3>Mis insignias</h3>${medals()}${btn('Informe de planificación','data-report')}`);author()
}
let personName='';
function author(){el('person').value=personName;el('person').oninput=e=>personName=e.target.value}
const tips=[
 'En A o B cuenta también a quien asiste a ambos. En A y B solo cuenta la coincidencia.',
 'Al sacar una sola ficha, roja y azul son excluyentes. Suma las cantidades y divide entre diez.',
 'Dibuja dos listas. Si alguien figura dos veces, conserva una copia al calcular la unión.',
 'Una persona tiene una sola credencial, aunque pueda asistir a dos talleres.',
 'La intersección no puede superar al grupo menor. Si la suma supera al total, parte de las listas debe coincidir.',
 'Exactamente uno excluye a quienes están en ambos. El exterior representa a quienes no cumplen ninguna condición.',
 'Fija primero una fila de la matriz. Después busca los números favorables dentro de esa fila.',
 'Multiplica numeradores entre sí y denominadores entre sí. Un resultado par y cara ocupan tres casillas de doce.',
 'Apartar la ficha reduce el total y también las opciones de su color. Devolverla recupera la composición inicial.',
 'P(B | A) pregunta por B dentro de A. Si A no tiene casos posibles en el modelo, no se divide por cero.',
 'Ejemplo con 100 visitas. De 60 móviles, el 70 % usa Chrome. Son 42 de las 100 visitas.',
 'Separa por dispositivo. Multiplica dentro de cada camino y suma los caminos incompatibles.',
 'Si los grupos se cruzan, resta la intersección una vez. Para calcular el cruce necesitas la segunda proporción dentro de la primera.',
 'Elige un puesto. Los símbolos se activan al demostrar cada aprendizaje. Las respuestas se guardan en este navegador.',
 'Una sola ficha roja o azul admite una unión. En una visita móvil con Chrome exigimos ambas características.',
 'Ejemplo con 40 personas. Si 18 usan laptop y 5 usan ambos, 13 usan solo laptop. El denominador sigue siendo 40.',
 'Un 70 % dentro de un 60 % del total equivale a 0,70 × 0,60 = 0,42.',
 'Calcula primero participantes distintos y después la diferencia de capacidad. En el portal separa estimaciones por dispositivo.'
];
function report(){
 panel('Informe de planificación',`<p>Montería · Datos simulados · ${completed(4)}/4 decisiones verificadas</p><label>Nombre opcional <input maxlength="65" id="person"></label>${tasks[4].map((r,i)=>'<p><b>'+r[0]+'</b><br>'+(done['4-'+i]?r[2]:'Pendiente')+'</p>').join('')}<label>Recomendación y justificación <textarea id="memo" maxlength="500" rows="4" placeholder="¿Qué solicitarías y qué datos respaldan tu decisión?"></textarea></label><small>Reflexión personal sin calificación automática. El nombre se usa solo en esta sesión.</small>${btn('Descargar PNG','id="save"')}${btn('Imprimir / PDF','id="print"')}${btn('Mi coordinación','data-route')}<p role="status" id="notice"></p>`);
 author();el('memo').value=E.memo||'';el('memo').oninput=e=>{E.memo=e.target.value;guardar()};
 act('save',()=>exportPlan(false));act('print',()=>exportPlan(true))
}
async function exportPlan(print){
 const c=document.createElement('canvas'),g=c.getContext('2d'),rows=[];
 let y=92;
 function text(s,size=32,color=dark){
  const font='600 '+size+'px sans-serif';g.font=font;
  let row='';
  function flush(){rows.push({row,y,font,color});y+=size*1.45;row=''}
  for(const word of s.split(/\s+/)){
   if(row&&g.measureText(row+' '+word).width>1040)flush();
   if(row)row+=' ';
   for(const ch of word){if(g.measureText(row+ch).width>1040)flush();row+=ch}
  }flush();y+=10
 }
 text('CONEXIÓN SINÚ   /   Plan de feria',51,gold);text('Montería · Datos simulados · '+completed(4)+'/4 decisiones',30,'white');y=244;
 text(personName.trim()||'Equipo de coordinación',39);
 text('01   Participantes y capacidad',37);
 text('100 inscritos · 55 en programación · 40 en diseño · 15 en ambos · 75 credenciales disponibles',28);
 const v=done['4-0'];
 const drawing=svg(1100,305,`<g transform="translate(0 14)">${venn(v?[40,15,25,20]:['?',15,'?','?'],undefined,'A · Código','B · Diseño').replace('<svg ','<svg width="530" height="274" ')}</g><g transform="translate(546 0)">${tree(.6,.7,.5,[0,2],!!done['4-3']).replace('<svg ','<svg width="540" height="305" ')}</g>`).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="305" ');
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(drawing);await img.decode();
 const top=y;y+=357;
 tasks[4].forEach((r,i)=>{if(i===2)text('02   Portal · 500 visitas previstas',37);text(done['4-'+i]?r[2]:r[0]+' · Pendiente',30)});
 text('03   Justificación del equipo',37);text(E.memo||'Sin comentario.',29);
 text('Acreditaciones · '+E.xp+' / 240 XP',37);text(badges.filter((_,i)=>E.insignias[badgeKeys[i]]).join(' · ')||'En curso',26);
 text('La U en tu Colegio · CINTIA · Universidad de Córdoba',24);
 c.width=1200;c.height=Math.ceil(y+45);
 g.fillStyle='#fff9e9';g.fillRect(0,0,c.width,c.height);g.fillStyle=dark;g.fillRect(0,0,1200,186);g.fillRect(50,top,1100,315);g.drawImage(img,50,top+5);
 for(const r of rows){g.font=r.font;g.fillStyle=r.color;g.fillText(r.row,75,r.y)}
 if(print){
 const sheet=new Image();sheet.id='printPlan';sheet.src=c.toDataURL();await sheet.decode();modal.append(sheet);window.print();sheet.remove()
 }else c.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Conexion-Sinu.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);put('notice','Informe generado en este navegador.')})
}
const questions=[
 {pregunta:"¿Qué regla permite calcular A o B incluyendo las coincidencias?",opciones:["Adición","Producto de las probabilidades","Complemento de A","Cociente de B entre A"],correcta:0,bien:"La unión cuenta cada resultado una vez.",mal:"Busca la regla que descuenta el doble conteo.",objetivo:"o1"},
 {pregunta:"Si A y B son mutuamente excluyentes, ¿qué fórmula general da su unión?",opciones:["P(A) × P(B)","P(A) + P(B)","P(A) − P(B)","1 − P(A)"],correcta:1,bien:"No hay intersección que restar.",mal:"¿Qué valor tiene el cruce?",objetivo:"o1"},
 {pregunta:"Si P(A) > 0, ¿cómo calculas P(A ∩ B) con P(A) y P(B | A)?",opciones:["P(A) + P(B | A)","P(A) − P(B | A)","P(A) × P(B | A)","P(A) / P(B | A)"],correcta:2,bien:"El producto combina el primer grupo y la proporción dentro de él.",mal:"Piensa en una rama de dos etapas.",objetivo:"o1"},
 {pregunta:"Lanzas dos veces una moneda equilibrada de forma independiente. ¿Qué probabilidad hay de obtener dos caras?",opciones:["1/2","1/3","1/4","3/4"],correcta:2,bien:"1/2 × 1/2 = 1/4.",mal:"Solo una de las cuatro secuencias sirve.",objetivo:"o2"},
 {pregunta:"En un árbol de visitas, ¿qué representa el recorrido completo Móvil → Chrome?",opciones:["La unión de los eventos","Solo la condición de ser móvil","La intersección de los eventos","Usar Chrome desde cualquier equipo"],correcta:2,bien:"Se deben cumplir las dos condiciones.",mal:"Recorre ambos niveles.",objetivo:"o3"},
 {pregunta:"En Cereté, de 50 estudiantes, 25 participan en robótica, 20 en diseño y 8 en ambos. ¿Qué porcentaje participa en al menos uno?",opciones:["90 %","74 %","16 %","58 %"],correcta:1,bien:"(25 + 20 − 8) / 50 = 74 %.",mal:"Los ocho comunes ya están en ambas listas.",objetivo:"o2"},
 {pregunta:"Hay 12 solo en A, 6 en ambos, 8 solo en B y 4 en ninguno. ¿Cuántos participan exactamente en una actividad?",opciones:["26","6","20","30"],correcta:2,bien:"12 + 8 = 20. El centro corresponde a dos actividades.",mal:"Busca las regiones exclusivas.",objetivo:"o3"},
 {pregunta:"Hay tres fichas rojas y dos azules. Sacas dos al azar sin devolución. ¿Probabilidad de dos rojas?",opciones:["36 %","30 %","60 %","24 %"],correcta:1,bien:"3/5 × 2/4 = 30 %.",mal:"Después de una roja, quedan cuatro fichas.",objetivo:"o2"},
 {pregunta:"El 60 % de las visitas es móvil. De ellas, el 75 % utiliza Chrome. ¿Qué porcentaje del total cumple ambas condiciones?",opciones:["75 %","60 %","45 %","15 %"],correcta:2,bien:"0,60 × 0,75 = 45 %.",mal:"El 75 % se aplica dentro del grupo móvil.",objetivo:"o2"},
 {pregunta:"En Lorica el 40 % de visitas es móvil y el resto de escritorio. Usan Chrome el 80 % de las móviles y el 50 % de las de escritorio. ¿Qué porcentaje total usa Chrome?",opciones:["65 %","32 %","30 %","62 %"],correcta:3,bien:"0,40 × 0,80 + 0,60 × 0,50 = 62 %.",mal:"Combina las dos rutas de Chrome.",objetivo:"o3"}
];
const prompts=['¿Qué condición debe cumplir una persona para entrar?','Imagina dos talleres sin asistentes comunes.','¿Cuál es el grupo de referencia?','Escribe las secuencias posibles.','Sigue el recorrido desde la entrada.','Distingue inscripciones de personas.','Lee con cuidado «exactamente».','¿Qué queda en la bolsa?','¿A quién se aplica cada porcentaje?','Organiza las visitas por dispositivo.'];
function aid(){
 const i=parseInt($('.quiz-tarjeta h3')?.textContent,10)-1;
 put('aid',i===6?venn([12,6,8,4]):i===7?marbles(3,2):i===9?'<table><tr><th>Equipo</th><th>Uso de Chrome dentro del grupo</th></tr><tr><td>Móvil</td><td>80 %</td></tr><tr><td>Escritorio</td><td>50 %</td></tr></table>':guide(prompts[i]?'pensar':'logro'));
 el('aid').insertAdjacentHTML('beforeend','<p>Lía · '+(prompts[i]||'Puedes revisar los puestos de la feria y repetir el desafío.')+'</p>')
}
new MutationObserver(aid).observe($('.quiz-tarjeta'),{childList:true});
function go(n){
 if(modal.open)modal.close();
 const s=slides[n-1];
 if(MOVIL)s.scrollIntoView({behavior:MOVIMIENTO?'smooth':'instant'});
 else{const {h,v}=Reveal.getIndices(s);Reveal.slide(h,v||0)}
 s.tabIndex=-1;s.focus({preventScroll:true})
}
modal.onkeydown=e=>e.stopPropagation();
for(const s of slides)s.addEventListener('touchstart',e=>{if(e.target.closest('button,input,select'))e.stopPropagation()},{passive:true});
const portrait=matchMedia('(min-width:700px) and (max-aspect-ratio:1/1)');
const size=()=>portrait.matches?{width:950,height:1250}:{width:1280,height:740};
if(!MOVIL)portrait.addEventListener('change',()=>Reveal.configure(size()));
ova.arrancar({
 alClic:b=>{
  const d=b.dataset;
  if(d.go)go(+d.go);
  else if('route' in d)dashboard();
  else if('report' in d)report();
  else if('help' in d){const n=slides.indexOf(b.closest('.fair'))+1;panel('Lía · '+slides[n-1].querySelector('h2').textContent,liaTip(tips[n-4],n%2?'pensar':'explicar'))}
  else if(d.again){const m=+d.again;pos[m]=0;put('fb'+(17+m),'');if(m===2){for(let i=0;i<4;i++){el('v'+i).readOnly=false;el('v'+i).value=''}preview19();put('task2','Reconstruye las regiones para practicar.')}else render(m)}
 },
 reveal:{...size(),scrollActivationWidth:0,keyboardCondition:e=>!modal.open&&!e.target.closest('input,select,textarea')&&!(e.target.closest('button,a')&&['Enter',' '].includes(e.key))},
 quiz:{preguntas:questions,mezclarOpciones:true,mensajes:{alto:'¡Buen trabajo! Revisa el fundamento de tus decisiones.',medio:'Repasa los cruces y recorridos.',bajo:'Practica con los diagramas y vuelve a intentarlo.'}}
});
})();
