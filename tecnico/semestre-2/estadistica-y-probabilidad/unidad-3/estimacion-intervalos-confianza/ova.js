(()=>{
'use strict';
const stops=[4,5,6,7,8,11,12,13],sizes=[3,3,3];
const ova=OVA.crear({clave:'ova-estimacion-puentes-v1',xpMax:170,descubrimientos:stops.map(n=>'d'+n)});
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
const field=(id,label)=>`<label>${label} <input autocomplete="off" type="text" inputmode="decimal" maxlength="18" id="${id}"></label>`;
const range=(id,text,max,v,min=0)=>`<label class="slider">${text}<input id="${id}" type="range" min="${min}" max="${max}" value="${v}"><output for="${id}">${v}</output></label>`;
function stage(n,left,right){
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
 const face=(lia.split('<path fill="#f9d481"')[0]+helmet)
  .replace('M71 192Q81 203 92 192',thinking?'M75 195Q83 191 90 195':happy?'M68 190Q81 212 96 190Z':'M71 192Q81 203 92 192')
  .replaceAll('cy="167" r="4"',thinking?'cy="163" r="4"':happy?'cy="166" r="5"':'cy="167" r="4"');
 const hand=thinking?'M123 260Q139 219 98 207':happy?'M132 253Q183 228 186 158':'M133 249Q177 256 183 212';
 const fingers=thinking?'M99 208l-12 -8':happy?'M186 158l-9 -20M187 157l7 -24M189 161l15 -13':'M183 212v-25M183 210l-12 -8';
 return svg(224,234,`<g transform="translate(14 -49) rotate(${thinking?-6:happy?5:0} 82 175)">${face}</g>
 <g transform="translate(8 -49)" stroke-linecap="round" fill="none"><path d="${hand}" stroke="#c57d4f" stroke-width="21"/><path d="${fingers}" stroke="#c57d4f" stroke-width="9"/><path d="M127 246l12 16" stroke="#ffcf68" stroke-width="35"/></g>`);
}

const rect=(x,y,w,h,c,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const path=(d,c,w=4,f="none")=>`<path d="${d}" stroke="${c}" fill="${f}" stroke-linecap="round" stroke-width="${w}"/>`;
const coach=t=>'<div class="lia">'+guide('explicar')+'<div><b>Lía · Coordinación del proyecto</b><p>'+t+'</p></div></div>';
const buttons=n=>box('b'+n,'options');
function ask(n,labels,answer,why,hint,extra){
 choices('b'+n,labels,(i,b)=>{pick('b'+n,i);score(n,i===answer,why,hint,extra,b)})
}
const table=(cols,rows)=>'<table><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table>';
const modal=el('journal');
function panel(title,body){
 put('topic',title);put('pages',body);if(!modal.open)modal.showModal();else modal.querySelector('form button').focus();modal.scrollTop=0
}
const won=i=>E.insignias[ ['explorador','m1','m2','m3','experto'][i]];
const found=n=>!!E.descubrimientos['d'+n];

const helmet=path('M17 127Q19 68 82 68Q140 68 145 127Z','#864915',3,gold)+path('M71 110V67H92V110','#d88f23',5,gold)+rect(6,119,151,13,'#f5a72d')+path('M35 222L53 262M124 222L107 262','white',9);
const engineer=lia.split('<path fill="#f9d481"')[0]+helmet+path('M20 223L132 240L120 286L8 270Z','#f2ffef',3,'#106575')+path('M27 252L54 242L80 260L109 251M21 257L110 271M52 239L50 261M86 245L83 266',blue,2);
const group=(x,y,k,s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const grid=(w,h)=>repeat(Math.ceil(w/25),i=>line(25*i,0,25*i,h,'#ffffff18',1))+repeat(Math.ceil(h/25),i=>line(0,25*i,w,25*i,'#ffffff18',1));
const water=(y,h)=>rect(0,y,600,h,'#106e79',0)+repeat(41,i=>line(7+i*109%555,y+7+i*29%(h-10),26+i*109%555+i%5*4,y+7+i*29%(h-10),i%3?'#45a9a2':'#91d2bd',2));
const trees=(x,y,k)=>group(x,y,k,path('M0 0Q6 -33 0 -66','#754d28',6)+repeat(7,i=>`<g transform="rotate(${i*34-100} 0 -60)">`+path('M0 -60Q14 -99 34 -85Q16 -79 0 -60','none',0,i%2?'#12604d':'#22805e')+'</g>'));
const landscape=rect(0,0,600,460,'#153f48',22)+grid(600,460)+rect(15,15,570,430,'#95ded1',16)+circle(429,119,69,'#ffdd84')+
repeat(5,i=>group(42+i*99,40+35*(i%3),.75,path('M0 0H74M24 -11H53','#edfff5',8)))+
path('M15 188Q89 91 192 180Q295 94 372 168Q477 88 585 187V275H15Z','none',0,'#50ad89')+
repeat(14,i=>rect(22+i*40,220-i*7%41,34,69,[gold,'#da8060','#fff1d5'][i%3],1)+repeat(3,j=>rect(26+i*40+10*j,228-i*7%41,6,12,dark,0)))+
path('M15 255L585 237V314H15Z','none',0,'#1d7560')+water(283,153)+
repeat(2,i=>trees(70+451*i,270,1.35))+trees(558,289,.94)+trees(30,271,.95)+
repeat(2,i=>group(171+i*260,92,1,rect(-12,32,24,297,'#e6a548',3)+rect(-6,32,9,293,'#ffe6a0',3)+rect(-27,222,54,19,'#f5e1bf')+circle(0,28,7,'#c94c31')+repeat(6,j=>line(0,36+j*13,-119+j*18,188,'#244652',3)+line(0,36+j*13,119-j*18,188,'#244652',3))))+
rect(16,276,568,14,dark,2)+rect(16,272,568,6,gold,2)+repeat(33,i=>line(22+17*i,258,22+17*i,272,dark,2))+line(17,258,584,258,dark)+
rect(272,238,72,31,'#ffcd51')+repeat(5,i=>rect(277+i*13,243,10,11,dark,1))+circle(285,269,7,dark)+circle(331,269,7,dark)+
path('M260 366h95l-21 16h-60Z',dark,2,'#ffca67')+path('M307 316V367M308 321L342 353H308Z','#fff7da',3,'#fff2c7')+
group(22,78,1.32,engineer)+rect(230,394,346,42,dark)+txt(403,422,'MUESTRA  →  POBLACIÓN',gold,21)+
path('M287 110q10 -11 20 0q8 -11 20 0M354 83q8 -8 16 0q8 -8 16 0',dark,3);
put('scene',svg(600,460,landscape));el('scene').setAttribute('role','img');el('scene').setAttribute('aria-label','Lía sostiene el plano junto a un puente atirantado sobre el río Sinú.');
put('coach',coach('Conectaremos dos orillas. Una contiene los registros observados. La otra, las conclusiones que quieres sostener.'));
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const val=id=>+el(id).value;
const read=id=>{let s=el(id).value.trim();return /^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(s)?Number(s.replace(',','.')):NaN};
const right=(id,x)=>Math.abs(read(id)-x)<1e-8;
const submit=(n,t='Comprobar')=>btn(t,'id="test'+n+'"');
const segundos=new Set(['e10','left','right','shift','err','sd','a','b','me']);
function mostrarValor(id){
 const control=el(id);
 let valor=control.value;
 if(segundos.has(id)){
  valor=(val(id)/10).toFixed(1).replace('.',',');
  control.setAttribute('aria-valuetext',valor+' segundos');
 }
 control.nextElementSibling.value=valor;
}
const watch=(ids,f)=>{const update=()=>{let msg=el(ids[0]).closest('.card')?.querySelector('[role=status]');if(msg)msg.textContent='';for(let id of ids)mostrarValor(id);f()};ids.forEach(id=>el(id).oninput=update);update()};
const summary=(id,t)=>'<div class="note" aria-live="polite" id="'+id+'">'+t+'</div>';
const band=(center,e)=>[center-e,center+e];
const interval=(x,e)=>'['+band(x,e).map(fmt).join(' ; ')+'] s';
function ruler(rows,lo=1.8,hi=3.8){
 const X=v=>34+432*(v-lo)/(hi-lo),y=rows.length*71+16;
 return svg(500,y+56,rows.map(([x,e,t],i)=>{
 let a=X(x-e),b=X(x+e),v=49+71*i,c=[gold,blue,violet][i];
 return txt(250,v-21,t+' · '+fmt(x)+' s',c,19)+line(a,v,b,v,c,7)+line(a,v-12,a,v+12,c)+line(b,v-12,b,v+12,c)+circle(X(x),v,10,'white')+circle(X(x),v,6,dark)
 }).join('')+line(34,y,466,y)+repeat(5,j=>line(34+j*108,y,34+j*108,y+8)+txt(34+j*108,y+31,fmt(lo+(hi-lo)*j/4),'white',17))+txt(250,y+52,'Tiempo (s)',blue,16))
}
stage(2,guide('explicar')+'<b>Lía · Coordinación de obra</b>','Solo hay tiempo para medir una parte de las visitas. ¿Qué estrategia elegirías?'+buttons(2));
ask(2,['Recoger todos los registros','Sortear visitas de distintos días y horarios','Tomar solo las primeras del lunes'],1,'Una muestra bien elegida puede incluir situaciones distintas dentro del tiempo disponible.','Piensa qué usuarios quedarían fuera o si alcanzaría el tiempo.');
const population=arr(100,i=>(i*37%100)<64);
function drawSample(n,desktop=false){
 let a=population.flatMap((v,i)=>desktop&&v?[]:[i]);
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a.slice(0,n)
}
function mosaic(indices){
 let mobile=indices.filter(i=>population[i]).length;
 return svg(500,248,repeat(100,i=>{let x=17+i%10*24,y=7+Math.floor(i/10)*24,on=indices.includes(i);return rect(x,y,20,20,on?gold:'#49716c',3)+(population[i]?rect(x+6,y+3,8,14,on?dark:'#a5cbbf',2):rect(x+3,y+6,14,8,on?dark:'#a5cbbf',1))})+txt(371,46,'Muestra',gold)+txt(371,96,indices.length+' / 100','white',36)+txt(371,156,mobile+' móviles',blue)+txt(371,193,pct(mobile/indices.length),blue))+'<small>Fondo amarillo · muestra de '+indices.length+' visitas, '+mobile+' móviles y '+(indices.length-mobile)+' de computador.</small>'
}
stage(4,box('pool')+btn('Sortear de nuevo','id="draw"'),range('count','Muestra n',50,20,5)+'¿Cuál es la población de referencia?'+buttons(4));
const sample4=()=>put('pool',mosaic(drawSample(val('count'))));
watch(['count'],sample4);act('draw',sample4);
ask(4,['Las visitas sorteadas','Las 100 visitas de la semana','Todos los habitantes de Córdoba'],1,'La muestra cambia y las 100 visitas de interés siguen siendo las mismas.','¿De qué conjunto se extraen los puntos amarillos?','Distingue el conjunto semanal del grupo seleccionado.');
stage(5,box('biased')+buttons(50),'De las 100 visitas, 64 son móviles. Compara ambos sorteos de 20. ¿Qué selección excluye sistemáticamente a los celulares?'+buttons(5));
let modes=new Set;
choices('b50',['Todas las visitas','Solo computador'],i=>{modes.add(i);pick('b50',i);put('biased',mosaic(drawSample(20,!!i)))});
$('#b50 button').click();
choices('b5',['Entre todas','Solo computador'],(i,b)=>score(5,modes.size===2&&i===1,'La segunda selección tiene sesgo. Aumentar su tamaño sigue dejando fuera a los móviles.',modes.size<2?'Ensaya ambos sorteos primero.':'¿En cuál tienen probabilidad cero de ser elegidos?','Compara quién puede participar en cada sorteo.',b));
const symbols=['N','n','μ','x̄','p','p̂'];
stage(6,table(['Población','Muestra'],[['N · tamaño','n · tamaño'],['μ · media','x̄ · media'],['p · proporción','p̂ · proporción']])+'Ejemplo · De 40 sesiones, 2,8 s es la media muestral que estima μ.',box('pair')+buttons(6)+btn('Practicar otra vez','id="reset6"'));
let pairs=0;
const order=[3,0,5,2,1,4];
function classify(){put('pair',pairs===6?'Seis símbolos vinculados.':'Ficha '+(pairs+1)+' / 6 · ¿A qué orilla pertenece <b>'+symbols[order[pairs]]+'</b>?')}
act('reset6',()=>{pairs=0;classify();put('fb6','')});
classify();choices('b6',['Población','Muestra'],(i,b)=>{
 if(pairs===6)return;
 let ok=order[pairs]%2===i;
 if(ok)pairs++;
 if(pairs===6)score(6,true,'Los estadísticos de muestra permiten aproximar los parámetros poblacionales.','','',b);
 else feedback(6,ok,ok?'Bien. Clasifica la siguiente ficha.':'Localiza el símbolo en el cuadro y revisa qué conjunto describe.');
 classify()
});
const times=[24,27,28,26,30,29,25,28,31,27];
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
stage(7,box('dots'),'x̄ = Σxᵢ / n · xᵢ es cada tiempo, Σ indica suma y n cuenta las visitas. Divide la suma entre diez.'+range('time','Visita 1 (décimas de s)',35,24,20)+field('ans7','Nueva media (s)')+submit(7));
watch(['time'],()=>{
 times[0]=val('time');let Y=t=>195-(t-20)*11;
 put('dots',svg(500,240,repeat(4,i=>line(46,Y(20+i*5),486,Y(20+i*5),'#668e87',1)+txt(21,Y(20+i*5)+6,fmt(2+i*.5)))+line(45,Y(avg(times)),486,Y(avg(times)),gold)+times.map((t,i)=>circle(67+i*44,Y(t),8,i?blue:red)+txt(67+i*44,222,i+1,'white',16)).join(''))+'Visitas 1–10 · '+times.map(t=>fmt(t/10)).join(' · ')+' s<br>Σxᵢ = '+fmt(avg(times))+' s · Línea dorada = media')
});
act('test7',e=>score(7,val('time')!==24&&right('ans7',avg(times)/10),'La línea se mueve menos que el dato cambiado porque el cambio se reparte entre diez.','Cambia la primera visita y divide la suma por diez.','Desplaza la coma una posición a la izquierda en la suma.',e.currentTarget));
stage(8,box('phones'),range('users','Usuarios móviles',100,64)+field('ans8','Cambia el conteo. Escribe el porcentaje sin %')+submit(8));
watch(['users'],()=>{let k=val('users');put('phones',svg(440,236,repeat(100,i=>rect(12+i%10*22,5+Math.floor(i/10)*23,16,19,i<k?blue:'#53716e',3)+(i<k?circle(20+i%10*22,21+Math.floor(i/10)*23,1.7,dark):''))+txt(327,87,k+' / 100',gold,30)+txt(327,146,'p̂ = '+fmt(k/100)))+'Móviles '+k+' · Otros '+(100-k))});
act('test8',e=>score(8,val('users')!==64&&right('ans8',val('users')),'Multiplicar la proporción por cien da el porcentaje.','Cambia el número de móviles. Convierte la fracción a porcentaje.','De cien usuarios, cada móvil equivale a un punto porcentual.',e.currentTarget));
stage(9,box('histogram'),box('past')+btn('Extraer 40 tiempos','id="draw9"')+'<p>¿Deben coincidir todas las medias?</p>'+buttons(9));
let history9=[];
function hist(){
 const data=arr(40,()=>18+Math.floor(18*Math.random())),bins=arr(6,i=>data.filter(x=>Math.floor((x-18)/3)===i).length);
 history9=[avg(data)/10,...history9].slice(0,4);
 put('histogram',svg(490,196,bins.map((v,i)=>{let h=v*140/Math.max(...bins);return rect(14+77*i,165-h,77,h,i%2?blue:gold,0)+txt(52+77*i,158-h,v)+txt(14+i*77,190,fmt(1.8+.3*i),'white',15)}).join('')+txt(476,190,'3,6','white',15))+'Intervalos de 0,3 s desde 1,8 hasta 3,6. Incluyen el inicio y excluyen el final.<br>Frecuencias · '+bins.join(' / '));
 put('past','Modelo uniforme en décimas de 1,8 a 3,5 s. Media poblacional 2,65 s.<p>Medias recientes (s) · '+history9.map(fmt).join(' / ')+'</p>')
}
hist();act('draw9',hist);ask(9,['Sí','No'],1,'El sorteo cambia los datos. Dos medias pueden diferir por variación muestral.','Compara varios sorteos.');


stage(10,box('span10'),range('e10','Margen (s)',8,0)+'Aumenta E desde cero. ¿Qué permanece en el mismo lugar?'+buttons(10));
watch(['e10'],()=>{let e=val('e10')/10;put('span10',ruler([ [2.8,e,'Centro'] ])+(e?'2,8 ± '+fmt(e)+' = '+interval(2.8,e)+' s<p>Un intervalo de confianza da un rango plausible para el parámetro. El margen se extiende a ambos lados del estimador.</p>':'<strong>Estimación puntual · 2,8 s</strong><p>El margen cero es una ayuda visual para mostrar solo el punto. Aquí aún no se ha calculado un intervalo de confianza.</p>'))});
ask(10,['Centro','Extremos'],0,'El margen cambia los dos extremos por igual y conserva el centro.','Mueve E y sigue el círculo.');
stage(11,box('beam'),'En Cereté, x̄ = 3 s y E = 0,4 s. Sitúa ambos extremos en segundos.'+range('left','Izquierdo (s)',38,28,22)+range('right','Derecho (s)',38,32,22)+submit(11));
watch(['left','right'],()=>{
 const l=val('left')/10,h=val('right')/10;
 put('beam',l>h?'El inicio debe estar a la izquierda del final.':ruler([ [(l+h)/2,(h-l)/2,'Tu centro'] ],2.2,3.8)+`Límites elegidos · ${fmt(l)} s y ${fmt(h)} s<p>LI = x̄ − E　·　LS = x̄ + E</p>`)
});
act('test11',e=>score(11,val('left')===26&&val('right')===34,'3 − 0,4 = 2,6 y 3 + 0,4 = 3,4. Ambos extremos distan 0,4 s del centro.','Comprueba si el punto central coincide con 3.','Desde 3,0 s mueve 0,4 s a cada lado.',e.currentTarget));
stage(12,box('precision'),range('shift','Centro (s)',32,31,26)+range('err','Margen (s)',5,1,1)+'<p>¿Un intervalo más estrecho siempre está más cerca del valor real?</p>'+buttons(12));
watch(['shift','err'],()=>{
 let x=val('shift')/10,e=val('err')/10;
 put('precision',ruler([ [2.8,.3,'Referencia'],[x,e,'Tu diseño'] ])+'Media poblacional simulada μ = 2,8 s<br>Amplitud 2E = '+fmt(2*e)+' s · Distancia del centro a μ = '+fmt(Math.abs(2.8-x))+' s')
});
ask(12,['Siempre','No necesariamente'],1,'Precisión describe la incertidumbre. Exactitud indica cercanía al valor real. Una selección sesgada puede ser muy precisa.','Prueba un centro de 3,1 s y margen de 0,1 s.','¿El intervalo más estrecho incluye 2,8 s?');
const critical={90:1.6448536269514722,95:1.959963984540054,99:2.5758293035489};
const margin=(n,s,c)=>critical[c]*s/Math.sqrt(n);
const levels=id=>`<label>Confianza (%) <select id="${id}"><option>90</option><option selected>95</option><option>99</option></select></label>`;
function standard(random){return Math.sqrt(-2*Math.log(1-random()))*Math.cos(2*Math.PI*random())}
function experiment(total,n,s,c,random=Math.random){
 const e=margin(n,s,c),rows=[];let hits=0;
 for(let i=0;i<total;i++){
  let z=0;
  for(let j=0;j<n;j++)z+=standard(random);
  let mean=2.8+s*z/n,ok=Math.abs(mean-2.8)<=e;
  hits+=Number(ok);rows.push({mean,ok})
 }
 return {e,hits,rows}
}
stage(13,box('coverage')+btn('Consultar intervalos','id="data13"'),'Modelo normal · tiempos independientes, μ = 2,8 s y σ conocida de 0,5 s. Elige el nivel y repite el muestreo.'+levels('conf')+range('n13','Tamaño n',100,25,5)+box('runs')+'¿Qué describe el porcentaje de confianza?'+buttons(13));
let batch,ran=false;
function simulate(n){
 const c=val('conf'),s=.5,k=val('n13');
 batch=experiment(n,k,s,c);
 const {rows,e,hits}=batch,d=Math.max(...rows.map(r=>Math.abs(r.mean-2.8)))+e,X=v=>250+208*(v-2.8)/d;
 put('coverage',svg(500,237,line(250,22,250,211,'white',2)+txt(250,16,'μ = 2,8 s',gold,17)+rows.slice(0,16).map(({mean,ok},i)=>{
 const y=31+11*i;return line(X(mean-e),y,X(mean+e),y,ok?blue:red,3)+circle(X(mean),y,4,ok?gold:red)+txt(13,y+4,ok?'✓':'×',ok?blue:red,13)
 }).join('')+txt(250,232,'Tiempo (s)   ·   segmentos = intervalos','white',15))+`Primeros ${Math.min(16,n)} de ${n} · ✓ contiene μ · × queda fuera${summary('rate','Cobertura observada '+hits+'/'+n+' = '+pct(hits/n)+' · Nivel '+c+' %')}`)
}
simulate(10);choices('runs',['10','100','1.000 muestras'],i=>{simulate(10**(i+1));ran=true});
for(const id of ['conf','n13'])el(id).oninput=()=>{el('n13').nextElementSibling.value=val('n13');simulate(10);ran=false;put('fb13','')};
choices('b13',['Datos dentro del intervalo','Cobertura a largo plazo','Garantía para esta muestra'],(i,b)=>score(13,ran&&i===1,'En muchas repeticiones, esa fracción aproximada de intervalos contiene μ. Cada intervalo ya calculado la contiene o no.','Genera una serie y compara el porcentaje observado con el nivel.','Piensa en el procedimiento repetido, no en individuos.',b));
act('data13',()=>panel('Intervalos simulados · segundos',table(['N.º','Límite inf.','Límite sup.','Incluye μ'],batch.rows.map((r,i)=>[i+1,...band(r.mean,batch.e).map(v=>v.toFixed(4).replace('.',',')),r.ok?'Sí':'No']))+'Clasificación antes de redondear.'));
stage(14,box('calc14'),levels('cl')+range('size14','Tamaño n',200,25,5)+range('sd','σ (s)',8,5,1)+'¿Cómo reducirías E a la mitad manteniendo σ y el nivel?'+buttons(14));
function compute(){
 let n=val('size14'),s=val('sd')/10,c=val('cl'),e=margin(n,s,c);
 put('calc14','E = z × σ / √n<br>z · valor crítico del nivel elegido<br>'+critical[c].toFixed(4).replace('.',',')+' × '+fmt(s)+' / √'+n+' ≈ '+fmt(e)+' s'+ruler([ [2.8,e,'Media observada'] ],1.6,4)+'IC ≈ '+interval(2.8,e)+'<small>Mayor confianza o dispersión ensancha el intervalo. Un n mayor lo estrecha, manteniendo lo demás fijo.</small>')
}
watch(['size14','sd'],compute);el('cl').onchange=compute;
ask(14,['Duplicar n','Cuadruplicar n'],1,'√(4n) = 2√n. Prueba pasar de 25 a 100.','El tamaño aparece dentro de una raíz.');
stage(15,box('compare'),range('a','Media A (s)',34,32,25)+range('b','Media B (s)',34,28,25)+range('me','Margen común (s)',4,2,1)+'¿El contacto entre intervalos demuestra igualdad de medias poblacionales?'+buttons(15));
watch(['a','b','me'],()=>{
 const a=val('a'),b=val('b'),e=val('me'),ed=Math.SQRT2*e/10;
 put('compare',ruler([ [a/10,e/10,'A'],[b/10,e/10,'B'] ])+'A '+interval(a/10,e/10)+' · B '+interval(b/10,e/10)+'<p>A − B = '+fmt((a-b)/10)+' s · '+(Math.abs(a-b)>2*e?'Separados':Math.abs(a-b)===2*e?'Se tocan':'Se superponen')+'</p><p><b>Intervalo de la diferencia</b> · Con muestras independientes y el mismo nivel de confianza, E ≈ √('+fmt(e/10)+'² + '+fmt(e/10)+'²) ≈ '+fmt(ed)+' s. A − B queda en '+interval((a-b)/10,ed)+' y '+(Math.abs(a-b)/10>ed?'no incluye 0.':'incluye 0.')+'</p>')
});
ask(15,['Sí','No'],1,'La diferencia tiene su propio margen. Con A = 3,2, B = 2,8 y E = 0,2 los intervalos se tocan, pero el de la diferencia, [0,12 ; 0,68] s, no incluye 0. También hay que conocer cómo se tomaron las muestras.','Mira el intervalo de la diferencia bajo la gráfica. ¿Incluye 0 con los valores iniciales?');
stage(16,box('devices'),box('sort')+'<p>¿Cuál tiene menor media observada? ¿Qué revisarías antes de recomendar un equipo?</p>'+buttons(16));
let devices=[ [2.7,.15,'Celular'],[3,.2,'Computador'],[2.9,.18,'Tableta'] ];
function device(){put('devices',ruler(devices,2.4,3.4)+devices.map(([x,e,t])=>t+' ≈ '+interval(x,e)).join('<br>'))}
device();choices('sort',['Ordenar por tiempo','Ordenar por margen'],i=>{devices.sort((a,b)=>a[i]-b[i]);device()});
ask(16,['Tableta','Celular','Computador'],1,'Celular registra 2,7 s. Revisaríamos tamaños, conexiones y selección de usuarios antes de generalizar.','Menor tiempo significa una respuesta más rápida.');

function medal(i){
 const active=won(i),tone=active?[gold,blue,red,violet,'#ff96b5'][i]:'#dbe2e2';
 const ink=active?'#102d35':'#586769',paper=active?'#fff7d9':'#f8faf9';
 const shells=[
 'M32 3A27 27 0 1 1 31.99 3Z',
 'M32 2L57 16V44L32 59L7 44V16Z',
 'M6 12L32 3L58 12V31Q56 50 32 60Q8 50 6 31Z',
 'M32 2L60 30L32 59L4 30Z',
 'M32 2L41 8L52 8L55 19L62 30L55 40L52 52L40 52L32 60L22 52L12 52L9 40L2 30L9 19L12 8L23 8Z'];
 const symbols=[
 'M17 18H45V45H17ZM17 27H45M17 36H45M26 18V45M36 18V45M28 29H34V34H28Z',
 'M18 44L32 17L46 44M20 32Q32 42 44 32M29 14H35V19H29ZM32 26V31',
 'M13 34H51M19 34V43M45 34V43M19 34Q32 5 45 34M25 26V34M39 26V34M32 20V34',
 'M18 32H46M21 27V37M43 27V37M26 28V36M38 28V36M32 21V42',
 'M12 38H52M21 44V18M43 44V18M13 34L21 22Q32 39 43 22L51 34M32 30V38M26 16L31 21L38 13'];
 return [
 ['M17 44L13 66L23 61L29 69L33 46M47 44L51 66L41 61L35 69L31 46',tone,ink,2],
 [shells[i],tone,ink,2.5],
 [symbols[i],null,ink,2.7],
 ['M52 40a11 11 0 1 0 .01 0Z',ink,paper,1.5],
 [active?'M47 51L51 55L58 47':'M48 50H56V56H48ZM49 50V48A3 3 0 0 1 55 48V50',null,paper,active?2.6:1.7]
 ]
}
const badgeArt=i=>svg(66,72,medal(i).map(([d,f,c,w])=>path(d,c,w,f||'none')).join(''));
const level=m=>finished(m)+'/'+sizes[m]+' · '+pct(finished(m)/sizes[m]);

const titles=['Cimientos','Tramo de confianza','Dos orillas'];
const badges=['Maestro del muestreo','Arquitecto de estimaciones','Constructor de intervalos','Analista de precisión','Conector de evidencias'];
const names=['Población','Selección','Símbolos','Media','Proporción','Límites','Precisión','Cobertura'];
const units=['Identificar estimación','Reconocer proporción','Variable comparada','Extremo inferior','Extremo superior','Cambio de precisión','Intervalo A','Intervalo B','Decisión'];
const finished=m=>units.slice(m*3,m*3+3).filter((_,j)=>done[3*m+j]).length;
const phase=()=>E.xp===170?'Puente completo':E.xp>=120?'Obra avanzada':E.xp?'Construcción parcial':'Plano inicial';
function bridge(){
 const shade='#789498',complete=E.xp===170;
 return svg(600,172,rect(0,0,600,172,'#133e46')+grid(600,172)+water(128,44)+
 path('M0 90H48L70 154H0ZM600 90H552L530 154H600Z','none',0,'#559e78')+
 repeat(8,i=>{
 const x=104+56*i,ok=found(stops[i]),c=ok?blue:shade;
 return `<g ${ok?'':'stroke-dasharray="4 4"'}>`+path(`M${x-6} 90v48h12V90Z`,c,2,ok?c:'none')+rect(x-16,138,32,10,c,1)+txt(x,165,i+1,'white',13)+'</g>'
 })+repeat(9,i=>{
 const x=48+56*i,ok=done[i];
 return ok?rect(x,80,55,12,gold,1)+line(x,68,x+55,68,blue,2)+repeat(4,j=>line(x+j*16,68,x+j*16,80,blue,2)):path(`M${x} 85h51`,shade,3)
 })+(complete?path('M48 79L160 18Q300 116 440 18L552 79M160 13V85M440 13V85',gold,5)+repeat(7,i=>line(195+i*35,68-49*((i-3)/4)**2,195+i*35,80,gold,2))+txt(300,29,'SINÚ',gold):txt(300,39,'PILARES  '+stops.filter(found).length+'/8   ·   TRAMOS  '+units.filter((_,i)=>done[i]).length+'/9',gold,19)))
}
// Símbolos del plano, en el orden de los pilares numerados del puente.
const trazos=[
 'M12 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M9 27v-4a7 7 0 0 1 14 0v4M3 24v-4q0-5 6-5M29 24v-4q0-5-6-5M5 10h2M25 10h2',
 'M3 3h10v10H3zM19 3h10v10H19zM3 19h10v10H3zM18 24l4 4 8-10',
 'M5 7v20M5 19q10 9 10-4V7v15M20 10l9 12M29 10l-9 12M19 5h11',
 'M5 27V16M12 27V5M20 27V18M27 27V9M2 12h28',
 'M14 3A13 13 0 1 0 29 18H14ZM19 3v10h10A13 13 0 0 0 19 3Z',
 'M8 5H3v22h5M24 5h5v22h-5M4 16h24M16 12v8',
 'M3 16h26M16 3v26M5 16a11 11 0 1 0 22 0a11 11 0 1 0-22 0M12 16a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
 'M16 2v28M4 6h19M11 12h18M2 19h10M7 25h17'
];
function pilar(n,i){
 const ok=found(n);
 return jump('<span class="pilar '+(ok?'hecho':'')+'">'+svg(32,32,path(trazos[i],'currentColor',2.4))+
 (i+1)+' · '+names[i]+'<small>'+(ok?'✓ Acreditado':'○ Pendiente')+'</small></span>',n);
}
const obras=[
 'M8 33h76M15 28h62v5H15zM24 28V13h12v15M56 28V13h12v15M20 13V8h20v5zM52 13V8h20v5zM30 8V3M62 8V3',
 'M4 21h84v5H4zM12 26v9M80 26v9M12 21L29 6h34l17 15M29 6v15L46 6v15L63 6v15M29 6l17 15L63 6',
 'M2 24h88M5 30h18l6-6M87 30H69l-6-6M22 28V4M70 28V4M3 22L22 7Q46 30 70 7L89 22M46 19v5M34 16v8M58 16v8M34 33q6-4 12 0t12 0'
];
function plan(full){
 return `<div class="blueprint"><div class="meter"><b>${phase()}</b><span>${E.xp} / 170 XP · ${pct(E.xp/170)}</span><progress max="170" value="${E.xp}" aria-label="Avance del puente"></progress></div>
 ${bridge()}<small>Turquesa · un pilar por descubrimiento. Dorado · un tramo por respuesta acreditada.</small>
 ${full?btn('Mi plano estadístico · PNG','data-report')+'<small class="bajar">↓ Desplázate para ver misiones e insignias</small><h3>Pilares · selecciona para practicar</h3><div class="piers">'+stops.map(pilar).join('')+'</div><h3>Misiones · tramos del puente</h3>':''}
 <div class="jobs7">${titles.map((t,m)=>jump((full?svg(92,38,path(obras[m],'currentColor',2.3)):'')+'M'+(m+1)+' · '+t+'<small>'+(finished(m)===3?'✓ Completada':finished(m)?'◐ En curso':'○ Pendiente')+' · '+level(m)+'</small>'+repeat(3,i=>'<i class="'+(done[3*m+i]?'built':'')+'"></i>'),18+m)).join('')}</div></div>
 ${full?'<p>'+(units.every((_,i)=>done[i])?'✓ Todos los tramos acreditados':'○ Pendientes · '+units.filter((_,i)=>!done[i]).join(' / '))+'</p>':''}
 <div class="collection">${badges.map((b,i)=>'<div>'+badgeArt(i)+b+'<small>'+(won(i)?'✓ Obtenida':'Bloqueada · '+['8 pilares','Misión 1','Misión 2','Misión 3','170 XP'][i])+'</small></div>').join('')}</div>
 ${full?'':btn('Ver pilares y pendientes','data-route')+btn('Mi plano estadístico · PNG','data-report')}`
}
function dashboard(){panel('Mi plano de construcción',plan(true))}
function sync(){
 if(E.xp===170)ova.ganarInsignia('experto',el('stage17'));
 put('stage17',plan(false));
 all('[data-state]').forEach(b=>{let k=+b.dataset.state;b.textContent=done[k]?'✓ '+done[k]:'○ '+units[k]+' · pendiente'})
}
function award(i,result,b){
 if(done[i])return;
 done[i]=result;const m=Math.floor(i/3);
 if(finished(m)===3)ova.completarMision('m'+(m+1),'m'+(m+1),10,b);
 else ova.sumarXP(10,b);
 sync()
}
const state=i=>'<small data-state="'+i+'"></small>';
const reset=n=>btn('Reintentar','id="reset'+n+'"');
const select=(i,q,options)=>`<label>${q}<select id="q${i}"><option value="">Selecciona</option>${options.map((t,j)=>`<option value="${j}">${t}</option>`).join('')}</select></label>`;
const cases=[
 ['40 visitas promedian 2,8 s. ¿Qué estimación puntual obtienes?',['40 visitas','2,8 segundos','Media real de la población'],1,'Es la media observada.','Distingue cantidad de visitas de tiempo medio.'],
 ['64 de 100 usuarios usan celular. ¿Qué estadístico interesa?',['Media de tiempos','Proporción muestral','Parámetro poblacional'],1,'64/100 = 0,64 = 64 %.','¿Cuántos cumplen la característica respecto del total?'],
 ['Dos grupos prueban las versiones A y B. ¿Qué comparamos?',['Nombres de versiones','Poblaciones completas','Promedios de respuesta'],2,'Se compara un resumen de cada grupo.','¿Qué se mide en segundos?']
];
stage(18,box('case1')+repeat(3,i=>state(i)),box('form1')+submit(18)+btn('Otro caso →','id="more"')+reset(18));
let active=0;
function showCase(){
 const [q,opts]=cases[active];
 put('case1',`<h3>Caso ${active+1} / 3</h3>${q}<hr>`);
 put('form1',select(0,'Elige la interpretación',opts));put('fb18','')
}
showCase();act('more',()=>{active=(active+1)%3;showCase()});act('reset18',showCase);
act('test18',e=>{
 let [,opts,k,msg,hint]=cases[active],ok=el('q0').value===String(k);
 if(ok)award(active,opts[k],e.currentTarget);
 feedback(18,ok,ok?msg:hint,'Consulta los símbolos de la lámina 6. '+hint,active+30)
});
stage(19,'<h3>Plano 01 · Una muestra</h3>'+box('r19')+state(3)+state(4)+state(5),'<div class="inputs">'+field('lo','Inferior (s)')+field('hi','Superior (s)')+'</div>'+select(5,'Si E disminuye de 0,3 a 0,1 s, la estimación es…',['Menos precisa','Igual de precisa','Más precisa'])+submit(19)+reset(19));
stage(20,box('r20')+state(6)+state(7)+state(8),'<div class="inputs">'+['A inferior','A superior','B inferior','B superior'].map((t,i)=>field('end'+i,t+' (s)')).join('')+'</div>'+select(8,'¿Cuál parece más rápida en promedio?',['Versión A','Versión B','No se pueden comparar'])+submit(20)+reset(20)+btn('Mi recomendación','data-report'));
function paintTasks(){
 put('r19',ruler([ [2.8,done[3]&&done[4] ? .3 : 0,'Media'] ])+(done[3]&&done[4]?'Intervalo acreditado':'Calcula los dos extremos.'));
 put('r20',ruler([ [3.2,done[6] ? .2 : 0,'A'],[2.8,done[7] ? .2 : 0,'B'] ])+'Los puntos se extienden al acreditar cada intervalo.')
}
function verify(n,b,rows){
 let hints=[];
 rows.forEach(([i,ok,t,h])=>{if(ok)award(i,t,b);else hints.push(h)});
 paintTasks();
 feedback(n,!hints.length,hints.length?hints.join(' '):n===19?'Restar y sumar el margen da los límites. Un margen menor estrecha el intervalo.':'B tarda 0,4 s menos en las muestras. Para una conclusión formal falta estudiar la diferencia.',hints.join(' ')+' Usa media − E y media + E.')
}
act('test19',e=>verify(19,e.currentTarget,[
 [3,right('lo',2.5),'Inferior 2,5 s','Inferior · resta E.'],
 [4,right('hi',3.1),'Superior 3,1 s','Superior · suma E.'],
 [5,el('q5').value==='2','Más precisa','Compara las amplitudes 2E.']
]));
act('test20',e=>verify(20,e.currentTarget,[
 [6,right('end0',3)&&right('end1',3.4),'A · [3,0 ; 3,4] s','A · revisa ambos extremos alrededor de 3,2.'],
 [7,right('end2',2.6)&&right('end3',3),'B · [2,6 ; 3,0] s','B · revisa ambos extremos alrededor de 2,8.'],
 [8,el('q8').value==='1','B parece más rápida','Compara los tiempos medios.']
]));
for(let n of [19,20])act('reset'+n,()=>{all('.s'+n+' input,.s'+n+' select').forEach(e=>e.value='');put('fb'+n,'Se conservan los logros acreditados.')});
paintTasks();sync();

function report(){
 panel('Plano estadístico · Puentes de confianza','<label>Nombre opcional<input id="person" maxlength="85"></label><label>¿Qué versión recomendarías al colegio? Usa tus resultados y explica qué limitaciones tiene tu conclusión.<textarea rows="4" maxlength="1500" id="memo"></textarea></label>'+btn('Descargar PNG','id="save"')+btn('Mi plano','data-route')+'<details><summary>Leer plano como texto</summary><div id="plain"></div></details><canvas id="preview" width="1080" aria-label="Vista previa de tu plano"></canvas>');
 el('memo').value=E.memo||'';el('person').value=E.person||'';
 const render=()=>{
 const record=m=>units.slice(3*m,3*m+3).map((t,j)=>t+' · '+(done[m*3+j]||'Pendiente')).join('\n');
 const spans=[];
 if(done[3]&&done[4])spans.push(['Muestra',2.8,.3]);
 if(done[6])spans.push(['A',3.2,.2]);
 if(done[7])spans.push(['B',2.8,.2]);
 const blocks=[
 ['Proyecto educativo',(E.person||'Nombre opcional sin registrar')+' · '+new Date().toLocaleDateString('es-CO')+' · Córdoba · Datos simulados'],
 ['Estado de obra',phase()+' · '+E.xp+' / 170 XP · '+pct(E.xp/170)],
 ['Pilares',names.map((t,i)=>t+(found(stops[i])?' ✓':' pendiente')).join(' / ')],
 ['Cimientos',record(0)],['Tramo de confianza',record(1)],['Dos orillas',record(2)],
 ['Cotas acreditadas',spans.length?spans.map(([t,x,e])=>t+' '+interval(x,e)).join(' · '):'Pendiente de intervalos completos'],
 ['Avance por misión','Cada barra muestra ejercicios acreditados sobre tres.'],
 ['Distintivos',badges.filter((_,i)=>won(i)).join(' · ')||'Sin insignias obtenidas'],
 ['Recomendación',E.memo||'Reflexión pendiente'],['Créditos','Centro de Innovación en TIC para el apoyo de la Docencia CINTIA · Universidad de Córdoba']];
 el('plain').textContent=blocks.map(a=>a.join('\n')).join('\n\n');
 let canvas=el('preview'),c=canvas.getContext('2d');
 c.font='24px sans-serif';
 const wrap=t=>t.split('\n').flatMap(s=>{let a=[''];for(let word of s.split(' ')){if(c.measureText(a.at(-1)+' '+word).width>816)a.push('');for(let ch of word+' '){if(c.measureText(a.at(-1)+ch).width>816)a.push('');a[a.length-1]+=ch}}return a});
 let rows=blocks.map(([t,s])=>[t,wrap(s)]);
 canvas.height=320+rows.reduce((a,[,v],i)=>a+100+35*v.length+(i===7?168:i===8?218:i===6?spans.length*84:0),0);
 function fill(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function write(x,y,t,font,f){c.fillStyle=f;c.font=font+'px sans-serif';c.fillText(t,x,y)}
 fill(0,0,1080,canvas.height,'#f7fbf4');fill(0,0,1080,192,dark);
 write(60,79,'Plano estadístico', 'bold 56',gold);write(60,139,'PUENTES DE CONFIANZA    /    UNIDAD 3',24,'white');

 for(let x=0;x<1080;x+=32)fill(x,192,1,canvas.height-192,'#dbeae3');
 for(let y=192;y<canvas.height;y+=32)fill(0,y,1080,1,'#dbeae3');
 fill(735,135,288,3,blue);
 stops.forEach((n,i)=>{if(found(n))fill(765+i*32,91,6,44,blue)});
 units.forEach((_,i)=>{if(done[i])fill(736+i*32,80,30,11,gold)});
 if(E.xp===170){c.beginPath();c.moveTo(737,80);c.lineTo(801,25);c.quadraticCurveTo(879,116,960,25);c.lineTo(1023,80);c.strokeStyle=gold;c.lineWidth=5;c.stroke()}
 let y=230;
 rows.forEach(([t,lines],i)=>{
 fill(50,y,80,58,[blue,red,violet][i%3]);write(70,y+40,String(i+1).padStart(2,'0'),'bold 30',dark);
 write(160,y+34,t,'bold 31',dark);y+=77;
 for(let l of lines){write(160,y,l,24,dark);y+=35}
 if(i===7)titles.forEach((_,j)=>{
  write(160,y+23,'M'+(j+1),22,dark);
  fill(220,y,550,28,'#9aaead');fill(222,y+2,546,24,'#e3ebe9');
  fill(222,y+2,546*finished(j)/sizes[j],24,['#00786e','#b73e30','#72489b'][j]);
  write(792,y+23,level(j),'bold 23',dark);y+=56
 });
 if(i===8){
  badges.forEach((name,j)=>{
   const x=156+j*174;
   c.save();c.translate(x-50,y);c.scale(1.55,1.55);
   for(const [d,f,stroke,width] of medal(j)){
    const shape=new Path2D(d);
    if(f){c.fillStyle=f;c.fill(shape)}
    c.strokeStyle=stroke;c.lineWidth=width;c.lineCap='round';c.stroke(shape)
   }
   c.restore();c.save();c.textAlign='center';
   const [first,...rest]=name.split(' ');
   write(x,y+136,first,'bold 21',dark);write(x,y+162,rest.join(' '),'bold 18',dark);
   write(x,y+192,won(j)?'Obtenida':'Bloqueada',19,dark);c.restore()
  });y+=218
 }

 if(i===6)for(const [name,x,e] of spans){
  const mid=352+(x-2.3)*500,w=e*500;
  write(160,y+26,name,23,dark);fill(310,y+16,680,2,'#809b98');fill(mid-w,y+13,2*w,8,dark);
  for(const v of [mid-w,mid+w])fill(v-2,y,4,34,dark);
  fill(mid-8,y+8,17,17,'#b73e30');
  c.textAlign='center';for(const j of [-1,0,1])write(mid+j*w,y+59,fmt(x+j*e)+' s',21,dark);c.textAlign='left';y+=84
 }
 y+=23
 });
 write(60,y+38,'PLANO 07   /   DE LA MUESTRA A LA POBLACIÓN',23,dark)
 };
 for(const id of ['memo','person'])el(id).oninput=e=>{E[id]=e.target.value;guardar();render()};
 render();act('save',()=>{let a=document.createElement('a');a.href=el('preview').toDataURL('image/png');a.download='Puentes-de-confianza.png';a.click()})
}

const quizData=[
 [1,'¿Qué es una estimación puntual?',['Un rango','Un valor muestral para aproximar un parámetro','El parámetro exacto'],1,'Se usa un solo valor observado para estimar una característica poblacional.','Piensa en cuántos valores se comunican.'],
 [2,'¿Cómo interpretas un procedimiento de confianza del 95 %?',['Contiene al 95 % de las personas','Siempre incluye la media','En muchas repeticiones, aproximadamente 95 % de los intervalos contendrán el parámetro'],2,'La confianza se refiere al comportamiento del método en muestreos repetidos.','Recuerda qué se mantiene fijo en la simulación.'],
 [2,'Si disminuye el margen de error de un intervalo simétrico, ¿qué sucede?',['Se ensancha','Se estrecha','Permanece igual'],1,'La amplitud es dos veces el margen.','Distingue centro y distancia al extremo.'],
 [4,'¿Para qué sirven los intervalos individuales de dos grupos?',['Para eliminar la variación','Para comparar estimaciones y su incertidumbre','Para probar por sí solos una diferencia'],1,'Permiten una comparación descriptiva. Para inferir sobre la diferencia se necesita un análisis propio.','Piensa qué se estima en cada grupo.'],
 [4,'¿Cómo utilizarías un intervalo en analítica web?',['Para predecir exactamente cada visita','Para estimar el tiempo medio de carga o la tasa de clics','Para reemplazar la recolección de datos'],1,'Tiempos promedio y proporciones son parámetros que podemos estimar.','¿Qué representa una característica colectiva?'],
 [1,'De 60 estudiantes, 45 acceden por celular. ¿Qué proporción representan?',['45 %','60 %','75 %'],2,'45 ÷ 60 = 0,75.','Identifica la parte y el total.'],
 [3,'Se toman 80 de 2.000 visitas. ¿Qué representa el promedio de las 80?',['Estadístico muestral','Parámetro poblacional','Tamaño de la población'],0,'Se calculó con una parte de las visitas.','¿De dónde proceden los valores usados?'],
 [4,'La media es 4,2 s y el margen 0,4 s. ¿Cuál es el intervalo?',['[4,0 ; 4,4]','[3,8 ; 4,6]','[4,2 ; 4,6]'],1,'4,2 − 0,4 = 3,8 y 4,2 + 0,4 = 4,6.','Revisa ambos extremos.'],
 [2,'Un intervalo simétrico va de 2,4 a 3,2 s. ¿Cuál es el margen?',['0,8 s','2,8 s','0,4 s'],2,'La amplitud es 0,8 s y el margen es su mitad.','Ubica el centro y mide hasta un extremo.'],
 [4,'Dos versiones presentan medias distintas e intervalos superpuestos. ¿Qué puedes comunicar?',['Las medias poblacionales son iguales','La diferencia observada, aclarando que falta analizar su incertidumbre','La versión con menor media siempre gana'],1,'La superposición por sí sola no establece igualdad ni diferencia estadística.','Separa lo observado de lo que deseas generalizar.']
];
const questions=quizData.map(([o,pregunta,opciones,correcta,bien])=>({pregunta,opciones,correcta,bien,mal:bien,...[null,{objetivo:'o1'},{objetivo:'o2'},{objetivo:'o3'},{objetivo:'o4'}][o]}));
const tips=['La población es el conjunto de interés.','Revisa si todas las visitas tienen oportunidad de entrar.','Distingue toda la población de su parte observada.','Diez décimas forman un segundo.','El denominador incluye todos los dispositivos.','Un sorteo puede repetir la media de otro. No tiene por qué hacerlo.','El centro es tu estimación.','Mide la misma distancia a cada lado.','Mueve el centro lejos del valor real y reduce el margen.','La línea vertical representa la media conocida en esta simulación.','Duplica la raíz del tamaño y observa el margen.','Compara primero los centros y después los extremos.','Compara dispositivos bajo condiciones similares.','Cada tramo dorado requiere una respuesta correcta.','Una media de tiempos lleva unidades. Una proporción compara una parte con el total.','Escribe segundos con punto o coma.','Comprueba cada pareja de límites. Para recomendar, aclara qué información falta.'];

function aid(){
 const i=parseInt($('.quiz-tarjeta h3')?.textContent,10)-1;
 put('aid',guide(quizData[i]?'pensar':'logro')+'<p>Lía · '+(quizData[i]?.[5]||'Revisa tus decisiones y vuelve a practicar.')+'</p>')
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
for(const n of [4,5,7,8,9,10,11,12,14,15,16]){
 const box=el('stage'+n).querySelector('.pizarra');
 box.setAttribute('aria-live','polite');box.setAttribute('aria-atomic','true')
}
const portrait=matchMedia('(min-width:700px) and (max-aspect-ratio:1/1)');
const size=()=>portrait.matches?{width:950,height:1250}:{width:1280,height:740};
if(!MOVIL)portrait.addEventListener('change',()=>Reveal.configure(size()));
ova.arrancar({
 alClic:b=>{
  const d=b.dataset;
  if(d.go)go(+d.go);
  else if('route' in d)dashboard();
  else if('report' in d)report();
  else if('help' in d)panel('Lía · Coordinación',coach(tips[slides.indexOf(b.closest('.fair'))-3]))
 },
 reveal:{...size(),scrollActivationWidth:0,keyboardCondition:e=>!modal.open&&!e.target.closest('input,select,textarea')&&!(e.target.closest('button,a')&&['Enter',' '].includes(e.key))},
 quiz:{preguntas:questions,mezclarOpciones:true,mensajes:{alto:'¡Buen trabajo! Revisa el fundamento de tus decisiones.',medio:'Repasa los intervalos.',bajo:'Practica con el plano y vuelve a intentarlo.'}}
});
})();
