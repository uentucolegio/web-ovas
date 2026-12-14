(()=>{
'use strict';
const stops=[4,5,6,7,8,9,10,11,13,15];
const ova=OVA.crear({clave:'ova-correlacion-trama-v1',xpMax:190,descubrimientos:stops.map(n=>'d'+n)});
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
document.addEventListener('input',e=>{
 const n=e.target.closest('[id^="stage"]')?.id.slice(5);
 if(!n||!el('fb'+n))return;
 put('fb'+n,'');
 if(el('b'+n))pick('b'+n,-1)
});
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
 const face=(lia.split('<path fill="#f9d481"')[0]+capArt)
  .replace('M71 192Q81 203 92 192',thinking?'M75 195Q83 191 90 195':happy?'M68 190Q81 212 96 190Z':'M71 192Q81 203 92 192')
  .replaceAll('cy="167" r="4"',thinking?'cy="163" r="4"':happy?'cy="166" r="5"':'cy="167" r="4"');
 const hand=thinking?'M123 260Q139 219 98 207':happy?'M132 253Q183 228 186 158':'M133 249Q177 256 183 212';
 const fingers=thinking?'M99 208l-12 -8':happy?'M186 158l-9 -20M187 157l7 -24M189 161l15 -13':'M183 212v-25M183 210l-12 -8';
 return svg(224,234,`<g transform="translate(14 -49) rotate(${thinking?-6:happy?5:0} 82 175)">${face}</g>
 <g transform="translate(8 -49)" stroke-linecap="round" fill="none"><path d="${hand}" stroke="#c57d4f" stroke-width="21"/><path d="${fingers}" stroke="#c57d4f" stroke-width="9"/><path d="M127 246l12 16" stroke="#ffcf68" stroke-width="35"/></g>`);
}

const rect=(x,y,w,h,c,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const path=(d,c,w=4,f="none")=>`<path d="${d}" stroke="${c}" fill="${f}" stroke-linecap="round" stroke-width="${w}"/>`;
const coach=(t,pose="explicar")=>'<div class="lia">'+guide(pose)+'<div><b>Lía · Asesoría de datos</b><p>'+t+'</p></div></div>';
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

const group=(x,y,k,s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const grid=(w,h)=>repeat(Math.ceil(w/25),i=>line(25*i,0,25*i,h,'#ffffff18',1))+repeat(Math.ceil(h/25),i=>line(0,25*i,w,25*i,'#ffffff18',1));
const ink='#15363b',paper='#fffae7',val=id=>+el(id).value;
const select=(id,t,a)=>'<label>'+t+'<select id="'+id+'">'+a.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></label>';
function watch(ids,f){
 const update=()=>{for(const k of ids){let e=el(k);if(e.type==='range'){e.nextElementSibling.value=e.dataset.factor?show(e.value/e.dataset.factor):e.value;e.setAttribute('aria-valuetext',e.nextElementSibling.value)}}
 f()};ids.forEach(k=>el(k).oninput=update);update()
}
const test=(n,label='Comprobar')=>btn(label,'id="test'+n+'"');
function check(n,f,yes,no,hint){
 act('test'+n,e=>score(n,f(),yes,no,hint,e.currentTarget))
}
const colors=[gold,blue,'#ff987b','#cbb1ff','#c3df74'];
const diamond=(x,y,r,c)=>path('M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z',c,1,c);
const band=(x,y,n,r)=>repeat(n,i=>diamond(x+i*r*2,y,r,colors[i%3])+diamond(x+i*r*2,y,r*.55,ink)+diamond(x+i*r*2,y,r*.2,paper));
const capArt=path('M23 142Q28 64 95 85Q137 89 143 150Q99 93 23 142',ink,2,ink)+path('M24 133Q85 86 142 133',gold,13)+band(34,125,7,8)+circle(142,104,17,'#dd5739')+circle(144,100,7,gold)+path('M34 219L70 271M127 219L96 270',ink,14)+band(42,247,6,8);
const palm=path('M5 169Q20 66 0 0',ink,11)+repeat(8,i=>'<g transform="rotate('+(i*38-140)+')">'+path('M0 0Q40-37 82 15Q53-3 0 0',ink,2,i%2?'#166353':ink)+'</g>');
const spindle=(x,y,c)=>group(x,y,1,rect(6,0,37,83,paper)+rect(0,12,49,60,c)+repeat(8,i=>line(2,16+7*i,47,14+7*i,ink,1)));
put('scene',svg(600,500,`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#68cfc1"/><stop offset=".55" stop-color="#ffe1a2"/><stop offset="1" stop-color="#fb9271"/></linearGradient></defs>`+
rect(0,0,600,500,'url(#sky)',28)+circle(145,134,75,'#fff6be')+repeat(4,i=>group(142+i*33,55+i%2*32,.8,path('M0 0q10-4 17 6q6-12 18-10',ink,3)))+
path('M0 238Q111 121 237 200T600 180V355H0Z','none',0,'#429783')+
path('M0 245Q180 188 318 224Q52 251 499 288Q590 378 207 420H0Z','none',0,'#13737b')+
repeat(22,i=>line(9+i*47%221,252+i*37%87,45+i*47%221,252+i*37%87,blue,2))+
group(61,115,.87,palm)+group(220,177,.42,palm)+path('M0 360Q204 282 600 380V500H0Z',ink,2,ink)+
rect(266,47,303,398,'#793e2b',12)+rect(277,58,281,374,'#f2be78')+rect(289,73,257,341,ink)+
repeat(23,i=>line(295+i*11,73,295+i*11,408,'#fffbcc55',2))+
repeat(7,i=>line(290,131+i*26,546,131+i*26,'#fffbcc44',2))+
rect(251,43,332,21,'#9d5737')+band(304,98,8,16)+band(304,320,8,16)+band(304,355,8,16)+repeat(16,i=>line(297+i*16,375,297+i*16,416-(i%4)*6,gold,4))+
line(303,281,527,134,gold,5)+repeat(9,i=>circle(311+i*26,270-i*16+[8,-19,1,20,-14,14,2,-18,6][i],10,ink)+circle(311+i*26,270-i*16+[8,-19,1,20,-14,14,2,-18,6][i],7,blue))+
group(26,121,1.23,guide('logro').replace(/^<svg[^>]*>|<\/svg>/g,''))+
spindle(467,383,red)+spindle(522,389,blue)+rect(21,409,421,61,paper,13)+txt(232,447,'X    VISITAS    •    Y    SOLICITUDES',ink,21)+band(12,488,25,12)));
const ad=[[1,120],[2,145],[3,170],[4,210],[5,230],[6,260]],web=[[50,9],[100,16],[150,20],[200,24],[250,31]];
// Núcleo numérico. Solo datos finitos con hasta cuatro decimales en el editor.
function number(s){
 s=String(s).trim().replace(',','.');
 return /^[+-]?(?:\d{1,7}(?:\.\d{1,4})?|\.\d{1,4})$/.test(s)&&Math.abs(+s)<=100000?Number(s):null
}
function fit(rows){
 if(rows.length<2||rows.some(r=>r.length!==2||!r.every(Number.isFinite)))return null;
 let n=rows.length,X=rows.reduce((s,r)=>s+r[0],0)/n,Y=rows.reduce((s,r)=>s+r[1],0)/n;
 let xx=0,yy=0,xy=0;
 for(let [x,y] of rows){xx+=(x-X)**2;yy+=(y-Y)**2;xy+=(x-X)*(y-Y)}
 if(rows.every(r=>r[0]===rows[0][0]))xx=0;
 if(rows.every(r=>r[1]===rows[0][1])){yy=0;xy=0}
 let b=xx?xy/xx:null,a=xx?Y-b*X:null;
 let r=xx&&yy?Math.min(1,Math.max(-1,xy/Math.sqrt(xx*yy))):null;
 return {X,Y,xx,yy,xy,r,a,b}
}
function predict(a,b,x){return a+b*x}
function loss(d,a,b){return d.reduce((s,[x,y])=>s+(y-predict(a,b,x))**2,0)}
// Fin del núcleo
const show=v=>v===null?'no definido':v!==0&&(Math.abs(v)<.0001||Math.abs(v)>99999)?v.toExponential(2).replace('.',','):String(+v.toFixed(4)).replace('.',',');
const lineEq=(a,b)=>'ŷ ≈ '+show(a)+(b<0?' − ':' + ')+show(Math.abs(b))+'x';
function series(rows,xName='Visitas',yName='Formularios',model=null,active=-1,residual=false){
 let xs=rows.map(r=>r[0]),ys=rows.map(r=>r[1]);
 let lo=Math.min(...xs),hi=Math.max(...xs);
 if(model&&model.a!==null)ys.push(...[lo,hi].map(x=>predict(model.a,model.b,x)));
 let min=Math.min(...ys),max=Math.max(...ys);
 if(lo===hi){lo--;hi++}if(min===max){min--;max++}
 const X=x=>82+(x-lo)/(hi-lo)*354,Y=y=>202-(y-min)/(max-min)*151;
 let art=txt(84,23,yName,gold,17)+txt(286,258,xName,gold,17)+line(70,39,70,213)+line(70,213,457,213)+
 repeat(3,i=>{let y=min+i*(max-min)/2,x=lo+i*(hi-lo)/2;return line(72,Y(y),454,Y(y),'#ffffff44',1)+txt(36,Y(y)+5,show(y),paper,15)+txt(X(x),234,show(x),paper,15)});
 if(model&&model.a!==null)art+=line(X(lo),Y(model.a+model.b*lo),X(hi),Y(model.a+model.b*hi),gold,4);
 art+=rows.map(([x,y],i)=>(residual?line(X(x),Y(y),X(x),Y(model.a+model.b*x),red,4):'')+circle(X(x),Y(y),i===active?11:8,ink)+circle(X(x),Y(y),i===active?8:5,i===active?red:blue)).join('');
 return svg(475,266,art)+'<details><summary>Datos · '+xName+' / '+yName+'</summary>'+rows.map(r=>r.map(show).join(' → ')).join(' · ')+'</details>'
}
const reset=n=>btn('Restablecer','id="reset'+n+'"');
const change=(k,v)=>{el(k).value=v;el(k).oninput()};
stage(2,series(web)+'Tabla original · cada visita puede terminar en una solicitud.',coach('¡Bienvenido al taller! Soy Lía, tu asesora. Si recibimos más visitas, ¿qué necesitas para estimar las solicitudes?','logro')+buttons(2));
ask(2,['Solo la fecha','Pares de visitas y formularios'],1,'Observa ambas cantidades en cada periodo.','Piensa qué representa cada punto.');
stage(4,box('scatter'),'Tabla original · 1 h → 120 visitas. Mueve el cursor a 4 h, lee el punto coral y escribe cuántas visitas recibió la página.'+range('hour','Horas',6,1,1)+field('vis','Visitas a las 4 h')+test(4));
watch(['hour'],()=>{put('scatter',series(ad,'Horas','Visitas',null,val('hour')-1)+'Hora '+val('hour')+' · '+ad[val('hour')-1][1]+' visitas')});
check(4,()=>val('hour')===4&&number(el('vis').value)===210,'El par (4, 210) corresponde a una misma observación.','Sitúa el control en 4 h y lee Y.','X representa horas, no el número de visitas.');
const patterns=[[2,4,3,6,7,8],[9,7,8,5,4,2],[6,2,4,4,2,6]];
stage(5,box('cloud'),'Escenarios simulados · al subir ambas variables hay dirección positiva. Si una cae al crecer la otra, es negativa.'+select('pattern','Serie de clics',['A','B','C'])+'<p>Clasifica las tres nubes.</p>'+buttons(5));
let seen=new Set(E.nubes||[]);
watch(['pattern'],()=>{put('cloud',series(patterns[val('pattern')].map((v,i)=>[i+1,v]),'Minutos','Clics')+'Resueltas · '+seen.size+'/3');put('fb5','')});
choices('b5',['Positiva','Negativa','Nula lineal'],(i,b)=>{
 if(i!==val('pattern'))return feedback(5,false,'Observa si la nube tiende a subir o bajar.','Si baja y luego sube, revisa si hay una dirección lineal dominante.');
 seen.add(i);E.nubes=[...seen];guardar();el('pattern').oninput();if(seen.size===3)score(5,true,'Identificaste las tres direcciones. Puede haber un patrón aunque r sea cero.','','',b);else feedback(5,true,'Bien. Elige otra serie hasta clasificar las tres.')
});
stage(6,box('gauge')+'Ejemplos originales · 0,92 en visitas y formularios. −0,81 en carga y satisfacción.',range('strength','r',100,92,-100).replace('type="range"','type="range" data-factor="100"')+'<p>Guía aproximada · magnitud menor de 0,30 débil, de 0,30 a 0,70 moderada y mayor de 0,70 fuerte. Depende del contexto.</p>Construye una asociación negativa moderada.'+test(6));
watch(['strength'],()=>{let r=val('strength')/100;put('gauge',svg(450,144,rect(25,65,400,12,blue)+circle(225+200*r,71,12,gold)+txt(225,32,'r = '+fmt(r),gold,23)+[-1,0,1].map(x=>txt(225+200*x,113,x)).join(''))+'Magnitud · '+fmt(Math.abs(r))+'<br>')});
check(6,()=>val('strength')>=-70&&val('strength')<=-30,'El signo marca la dirección y la magnitud indica la fuerza.','Usa el lado negativo.','Busca una distancia entre 0,30 y 0,70 desde cero.');
stage(7,box('products')+'r = Σ(uv) / √[Σ(u²) × Σ(v²)]<br>u = x − x̄　·　v = y − ȳ','Tabla del catálogo · x̄ = 150, ȳ = 20. Primero centra cada par. Luego multiplica los desvíos y suma por columna.'+range('row','Fila',5,1,1)+'<p>Σ significa suma. Con Σuv = 2600, Σu² = 25 000 y Σv² = 274, ¿qué signo tendrá r?</p>'+buttons(7));
watch(['row'],()=>{let [x,y]=web[val('row')-1];put('products','<h3>Par ('+x+', '+y+')</h3>u = '+x+' − 150 = '+(x-150)+'<br>v = '+y+' − 20 = '+(y-20)+'<br><b>uv = '+(x-150)*(y-20)+'</b><hr>')});
ask(7,['Positivo','Negativo','Cero'],0,'2600 / √(25 000 × 274) ≈ 0,9934. El denominador es positivo.','¿Qué signo tiene la suma de productos?','La raíz del producto de las dos sumas de cuadrados es positiva.');
const numInput=(id,label)=>field(id,label);
const fitWebValue=fit(web).r;
let rows=web.map(r=>r.slice());
stage(8,box('loom'),'<div class="pairs">'+select('point','Par activo',web.map((_,i)=>'Fila '+(i+1)))+select('layer','Mostrar',['Recta y puntos','Solo puntos','Residuos'])+field('px','Visitas')+field('py','Formularios')+'</div>'+btn('Punto atípico','id="out"')+reset(8)+'<p>Usa enteros de 0 a 999, un formulario por visita como máximo. Prueba el atípico y compara |r| con el original.</p>'+buttons(8));
function readRow(){let [x,y]=rows[val('point')];el('px').value=x;el('py').value=y;draw8()}
function draw8(){
 let x=number(el('px').value),y=number(el('py').value),k=val('point');
 put('fb8','');pick('b8',-1);el('b8').hidden=true;
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>999||y<0||y>x)return put('loom','Revisa la fila. Se necesitan dos enteros y los formularios no pueden superar las visitas. Cambia de fila para recuperar el último par válido.');
 rows[k]=[x,y];let model=fit(rows);
 put('loom',series(rows,'Visitas','Formularios',val('layer')===1?null:model,k,val('layer')===2&&model.a!==null)+'<b>r ≈ '+show(model.r)+'</b> · '+(model.a===null?'X constante, sin pendiente única':lineEq(model.a,model.b))+(model.r===null?'<br>Sin variación en ambas columnas no se puede dividir para calcular r.':'<br>Referencia original · r ≈ 0,9934'));
 el('b8').hidden=model.r===null||show(Math.abs(model.r))===show(fitWebValue)
}
el('point').oninput=readRow;for(const id of ['px','py','layer'])el(id).oninput=draw8;
act('out',()=>{rows=web.map(r=>r.slice());rows[4][1]=2;change('point',4)});
act('reset8',()=>{rows=web.map(r=>r.slice());change('point',0)});readRow();
choices('b8',['|r| aumenta','|r| disminuye'],(i,b)=>score(8,i===Number(Math.abs(fit(rows).r)<fit(web).r),'Mover una observación puede cambiar el ajuste. Investiga un atípico antes de excluirlo.','Compara distancias a cero.','Usa el valor absoluto de ambos coeficientes.',b));
const curves=[[-2,-1,0,1,2].map(x=>[x,x*x]),[[1,3],[1,4],[1,7]],[[1,3],[2,3],[3,3]]];
stage(9,box('curve'),select('curveType','Ejemplos simulados en unidades abstractas',['Y = X²','X constante','Y constante'])+'<p>Si X o Y es constante, el denominador de Pearson es cero. En cambio, ¿qué sucede con la curva Y = X² para estos cinco valores simétricos?</p>'+buttons(9));
watch(['curveType'],()=>{let d=curves[val('curveType')],f=fit(d);put('curve',series(d,'X','Y')+'r · '+show(f.r)+'　'+(f.a===null?'X no varía':lineEq(f.a,f.b)))});
ask(9,['r = 0 con patrón curvo','No hay relación de ningún tipo','r no está definido'],0,'Los productos centrados se compensan aunque Y depende de X.','Selecciona Y = X² y observa los extremos.','Distingue cero de una división imposible.');
const context=['Temporada','Nuevo diseño','Campaña'];
stage(10,box('reason'),select('factor','Factor a investigar',context)+'<p>Elige una acción para distinguir una posible influencia externa de una relación causal.</p>'+buttons(10));
watch(['factor'],()=>put('reason',svg(460,200,rect(127,7,206,56,gold)+txt(230,43,context[val('factor')],ink)+[105,355].map((x,i)=>line(230,63,x,134,blue)+path('M'+(x-10)+' 123l10 12 10-12',blue)+rect(x-88,138,176,50,blue)+txt(x,170,i?'Solicitudes':'Visitas',ink)).join(''))+'Posibles influencias · hipótesis por investigar'));
ask(10,['Dar por probada la causa','Comparar grupos equivalentes y controlar otros factores'],1,'Las campañas y la temporada pueden afectar ambas métricas. Para atribuir efectos conviene diseñar un experimento controlado.','¿Qué más pudo cambiar?','Considera cómo aislar el efecto del factor elegido.');
const sliders=range('offset','a · formularios',12,4,0)+range('slope','b · por visita',200,60,-50).replace('type="range"','type="range" data-factor="1000"');
stage(11,box('line11'),sliders+'La pendiente mide el cambio estimado por visita. Ajusta b para que 10 visitas adicionales correspondan a un formulario más en promedio.'+test(11));
watch(['offset','slope'],()=>{const a=val('offset'),b=val('slope')/1000;put('line11',series(web,'Visitas','Formularios',{a,b})+'Recta propuesta · '+lineEq(a,b)+'<br>En 10 visitas cambia '+show(10*b)+' · El intercepto queda fuera del rango observado.')});
check(11,()=>val('slope')===100,'10 × 0,10 = 1. El intercepto desplaza la recta, pero no cambia esa diferencia.','Multiplica b por diez.','Divide el cambio deseado por diez.');
const fitWeb=fit(web);
stage(12,box('fit12'),'Con los cinco pares originales:<br>1. b = Σuv / Σu² = 2600 / 25 000 = 0,104.<br>2. a = ȳ − bx̄ = 20 − 0,104 × 150 = 4,4.<br>3. Para 100 visitas, ŷ = 14,8. Residuo = 16 − 14,8 = 1,2.'+select('model','Comparar rectas',['Propuesta · 4 + 0,10x','Ajuste · 4,4 + 0,104x'])+range('obs','Fila',5,2,1));
watch(['model','obs'],()=>{let model=val('model')?fitWeb:{a:4,b:.1},i=val('obs')-1,[x,y]=web[i],v=predict(model.a,model.b,x);
 put('fit12',series(web,'Visitas','Formularios',model,i,true)+'Residuo coral · '+y+' − '+show(v)+' = '+show(y-v)+'<br>Suma de cuadrados · '+show(loss(web,model.a,model.b)))});
stage(13,box('predict'),'<div class="pairs">'+field('a','a · formularios')+field('b','b · por visita')+'</div>'+field('x','x · visitas enteras')+reset(13)+'<p>Con el ajuste original, estima para 200 visitas. Se admite coma o punto.</p>'+field('ans13','Formularios estimados')+test(13));
function model13(){
 let [a,b,x]=['a','b','x'].map(k=>number(el(k).value));put('fb13','');
 if(a===null||b===null||!Number.isInteger(x)||x<0||x>10000||Math.abs(a)>1000||Math.abs(b)>10)return put('predict','Escribe hasta cuatro decimales. Límites del simulador · |a| ≤ 1000, |b| ≤ 10, visitas enteras de 0 a 10 000.');
 let v=predict(a,b,x);
 put('predict','<h3>ŷ = a + bx</h3>'+show(a)+' + ('+show(b)+') × '+x+'<br><b>≈ '+show(v)+' formularios</b><p>'+(x<50||x>250?'Extrapolación · revisa antes de planificar.':'Dentro del rango de visitas observado.')+'</p>'+(v<0||v>x?'Fuera de lo posible con una solicitud por visita. El modelo no es adecuado aquí.':'El resultado es una estimación media.')+'<br>Reto con a = 4,4 y b = 0,104.')
}
for(let k of ['a','b','x'])el(k).oninput=model13;
act('reset13',()=>{['a','b','x','ans13'].forEach((k,i)=>el(k).value=['4,4','0,104',180,''][i]);model13()});el('reset13').click();
check(13,()=>['a','b','x','ans13'].every((k,i)=>number(el(k).value)===[4.4,.104,200,25.2][i]),'4,4 + 20,8 = 25,2. Un promedio puede ser decimal.','Restablece los coeficientes y cambia x a 200.','Multiplica primero y añade el intercepto.');
stage(14,box('sheet'),select('software','Herramienta',['Excel','Google Sheets','Jamovi'])+select('dataset','Tabla original',['Horas y visitas','Visitas y formularios'])+box('recipe')+btn('Ver dispersión','id="plot14"'));
watch(['software','dataset'],()=>{
 let d=val('dataset')?web:ad,f=fit(d);let labels=val('dataset')?['Visitas','Formularios']:['Horas','Visitas'];
 put('sheet',table(['Fila','A · '+labels[0],'B · '+labels[1]],d.map((r,i)=>[i+1,...r]))+'r ≈ '+show(f.r)+' · '+lineEq(f.a,f.b));
 put('recipe',['Selecciona A y B, inserta Dispersión y agrega una tendencia lineal. Muestra su ecuación.','Usa Insertar → Gráfico → Dispersión. En Personalizar, añade tendencia lineal y etiqueta de ecuación.','En Regresión, usa matriz de correlaciones para Pearson. En regresión lineal asigna B como dependiente y A como covariable.'][val('software')]+' Los menús varían según la versión.');
 act('plot14',()=>panel('Vista local · '+labels.join(' / '),'<div class="pizarra">'+series(d,...labels,f)+'</div>'))
});
stage(15,box('limit'),range('future','Visitas',500,180,0)+'<p>Simula una campaña con más de 250 visitas. ¿Cómo prepararías los turnos?</p>'+buttons(15));
watch(['future'],()=>{let x=val('future');put('limit',svg(450,130,rect(25,52,400,16,'#527778')+rect(65,52,160,16,blue)+circle(25+x*.8,60,11,gold)+txt(145,106,'50 a 250 observadas',paper,16)+txt(225,27,x+' visitas',gold))+'ŷ = 4,4 + 0,104 × '+x+' ≈ '+show(4.4+.104*x)+'<br>'+(x>=50&&x<=250?'Interpolación':'Extrapolación')+(x<5?' · predicción inviable para un formulario por visita':''));el('b15').hidden=x<=250;put('fb15','')});
ask(15,['Garantizar la cifra','Usarla con cautela y recoger nuevos datos'],1,'Fuera del rango puede cambiar el patrón. Comprueba también si hay capacidad para atender picos.','Piensa en el máximo observado.','La incertidumbre no desaparece por tener una ecuación.');
const names=['Pares','Sentido','Fuerza','Pearson','Atípico','Curvatura','Contexto','Pendiente','Pronóstico','Alcance'];
const titles=['Leer la trama','Calibrar la tensión','Planificar entregas'];
const tasks=[
 ['Sube el tiempo de carga y baja la satisfacción.',['Positiva','Negativa','Nula'],1,'Los cambios tienen sentidos opuestos.','Compara subir con bajar.'],
 ['Más campañas de correo coinciden con más visitas.',['Positiva','Negativa','Nula'],0,'Ambas aumentan. Esto por sí solo no prueba causalidad.','Ambas flechas apuntan arriba.'],
 ['Color favorito y clics. ¿Qué podemos afirmar?',['Positiva','Nula necesariamente','Pearson no aplica al color nominal'],2,'Los colores no tienen un orden numérico natural. Podemos comparar clics por categoría.','¿Tiene sentido sumar o promediar colores?'],
 ['r = 0,88',['Negativa fuerte','Positiva fuerte','Débil o nula'],1,'Signo positivo y magnitud cercana a uno.','Observa el signo y la distancia al cero.'],
 ['r = −0,76',['Negativa fuerte','Positiva fuerte','Débil o nula'],0,'La magnitud 0,76 supera 0,70. El signo indica dirección inversa.','El signo no determina la fuerza.'],
 ['r = 0,09',['Positiva fuerte','Negativa moderada','Lineal débil o nula'],2,'Es positiva muy débil. Revisa posibles curvas.','¿Qué tan cerca está de cero?'],
 ['120 visitas',null,16,'4 + 0,10 × 120 = 16 formularios.','Multiplica 120 por la pendiente.'],
 ['180 visitas',null,22,'4 + 0,10 × 180 = 22 formularios.','Usa la recta del encargo, no la ajustada en el taller.'],
 ['¿Qué significa b = 0,10?',['Siempre hay diez formularios','Una visita adicional aumenta la estimación en 0,10','Cada visita garantiza un formulario'],1,'Diez visitas más equivalen a un formulario adicional en promedio.','Piensa en un incremento de una visita.']
];
const finished=m=>tasks.slice(m*3,m*3+3).filter((_,j)=>done[3*m+j]).length;
const badges=['Maestría del telar','Aguja de patrones','Ojo de Pearson','Lanzadera predictiva','Flor del Sinú'];
const shells=['M5 7H59V48L32 63L5 48Z','M32 2L62 32L32 62L2 32Z','M2 32Q32-18 62 32Q32 82 2 32Z','M17 4H47L63 32L47 60H17L1 32Z','M32 2Q49 0 47 15Q68 15 59 32Q68 49 47 49Q49 64 32 62Q15 64 17 49Q-4 49 5 32Q-4 15 17 15Q15 0 32 2Z'];
const icons=['M16 16H48V46H16ZM24 16V46M32 16V46M40 16V46M16 23H48M16 32H48M16 39H48','M17 47L39 19Q51 12 45 24ZM40 24Q23 14 21 29','M18 32a14 14 0 1 0 28 0a14 14 0 1 0-28 0M25 39L39 25M26 27h1M37 37h1','M11 39L25 25L53 21L39 35ZM24 33L39 28','M32 10L38 26L54 32L38 38L32 54L26 38L10 32L26 26ZM32 24L40 32L32 40L24 32Z'];
const frames=['M7 6V40H42M17 29h3M32 17h3','M5 39L40 6M23 6H40V23','M6 34V26M18 34V20M30 34V13M42 34V6','M7 24H41M24 7V41M14 33L34 12','M6 31h3M15 25h3M26 19h3M37 13h3M34 35h5','M4 7Q24 75 44 7','M24 6L6 37H42ZM24 14V24M24 30v1','M6 37L41 8V37ZM27 37V25H41','M5 37L42 12M34 9V39M26 15H42','M6 9V39M42 9V39M6 24H42M15 17L7 24L15 31M33 17L41 24L33 31'];
const trackArt=['M6 7H42V41H6ZM15 7V41M33 7V41M6 16L24 31L42 16M6 26L24 10L42 26','M4 24Q24-9 44 24Q24 57 4 24ZM16 24a8 8 0 1 0 16 0a8 8 0 1 0-16 0','M5 12L24 4L43 12V35L24 44L5 35ZM5 12L24 22L43 12M24 22V44M15 8L33 17'];
function badge(i){return svg(64,66,path(shells[i],paper,2,won(i)?colors[i]:'#96adb4')+path(icons[i],ink,3))}
const phase=()=>E.xp===190?'Tejido completo':E.xp>=150?'Trama avanzada':E.xp?'En tejido':'Telar preparado';
function fabric(){
 return svg(560,154,rect(3,6,554,142,'#aa6338')+rect(14,15,532,124,ink)+
 repeat(52,i=>line(24+i*10,16,24+i*10,138,'#ffffff44',1))+
 repeat(10,i=>group(47+i*52,48,1,found(stops[i])?diamond(0,0,24,colors[i%5])+diamond(0,0,14,ink)+diamond(0,0,7,paper):path('M-22 0L0 22L22 0L0-22Z','#b3cece',2)))+
 repeat(9,i=>group(20+i*58,81,1,done[i]?rect(0,0,56,47,colors[Math.floor(i/3)])+path('M0 4L28 32L56 4M0 16L28 44L56 16',ink,5):rect(0,0,56,47,'#ffffff24',0)))+
 (E.xp===190?band(12,142,23,12):''))
}
function plan(full){
 return '<div class="studio"><div class="deck">'+''+'<div><b>'+phase()+'　/　'+E.xp+' de 190 XP · '+pct(E.xp/190)+'</b><progress aria-label="Progreso" max="190" value="'+E.xp+'"></progress>'+stops.filter(found).length+' de 10 motivos　·　'+Object.keys(done).length+' de 9 retos</div></div>'+
 '<div class="cloth">'+fabric()+'</div>'+(full?btn('Ficha del taller · PNG','data-report')+'<small>↓ Elige una pieza o desplázate hasta la colección</small><div class="strip">'+stops.map((n,i)=>jump('<span class="'+(found(n)?'lit':'')+'">'+svg(48,48,path(frames[i],'currentColor',3))+names[i]+'<small>'+(found(n)?'✓ Hecha':'○ Pendiente')+'</small></span>',n)).join('')+'</div>':'')+
 '<div class="tracks">'+titles.map((t,m)=>jump('<strong>'+svg(48,48,path(trackArt[m],'currentColor',2.8))+'0'+(m+1)+' · '+t+'</strong><span>'+repeat(3,j=>'<i class="'+(done[m*3+j]?'on':'')+'"></i>')+'</span>'+['○ Pendiente','◐ En progreso','◐ En progreso','✓ Completada'][finished(m)]+' · '+finished(m)+'/3',17+m)).join('')+'</div>'+
 (full?'<div class="med">'+badges.map((t,i)=>'<div>'+badge(i)+'<span>'+t+'</span><small>'+(won(i)?'✓ Obtenida':'Bloqueada · '+['10 motivos','M1','M2','M3','190 XP'][i])+'</small></div>').join('')+'</div>':btn('Motivos e insignias','data-route'))+btn('Ficha del taller · PNG','data-report')+'</div>'
}
function dashboard(){panel('Mi telar de evidencias',plan(true))}
function sync(){
 if(E.xp===190)ova.ganarInsignia('experto',el('stage16'));
 closing();put('stage16',plan(false));put('count20',E.xp+' / 190 XP · '+Object.keys(done).length+' retos acreditados')
}
stage(20,box('finish')+box('count20'),'¿Cuántas solicitudes esperas? Contrasta una predicción con los datos y explica qué comprobarías antes de organizar el trabajo.'+btn('Preparar ficha técnica','data-report')+btn('Mi telar','data-route'));
const review=E.revisar??={};
for(let m=0;m<3;m++){
 const n=17+m;
 stage(n,svg(440,104,group(13,13,1.6,path(trackArt[m],colors[m],3))+txt(271,49,'MISIÓN 0'+(m+1),gold,27)+band(132,78,13,11))+
 ['Observa el sentido de los cambios y el tipo de dato.','Guía del taller · |r| menor de 0,30 es débil y por encima de 0,70 es fuerte.','<h3>ŷ = 4 + 0,10x</h3>x · visitas　/　ŷ · formularios estimados'][m]+box('list'+m),box('take'+m));
 function take(j,focus=false){
 const i=m*3+j,[q,a,k,why,hint]=tasks[i];
 function list(){
 put('list'+m,repeat(3,l=>{
 const id=3*m+l;
 return btn((l===j?'▶ ':'')+(done[id]?'✓ ':review[id]?'! ':'○ ')+(l+1),'aria-pressed="'+(l===j)+'" aria-label="Reto '+(l+1)+(done[id]?' acreditado':review[id]?' por corregir':' pendiente')+'"')
 })+'<small>▶ Selección　○ Pendiente　! Revisar　✓ Logrado</small>'+finished(m)+' de 3 retos acreditados');
 all('#list'+m+' button').forEach((b,l)=>b.onclick=()=>take(l,true))
 }
 list();
 put('take'+m,'<b>Misión '+(m+1)+' · Reto '+(j+1)+' de 3</b><h3 tabindex="-1">'+q+'</h3>'+(a?box('ans'+m,'options'):field('entry'+m,'Formularios estimados')+test(n))+btn('Siguiente reto','id="next'+m+'"')+(m===2?btn('Cerrar tejido','data-go="20"'):''));
 if(focus)el('take'+m).querySelector('h3').focus();
 act('next'+m,()=>take((j+1)%3,true));
 put('fb'+n,done[i]?'✓ Acreditado · '+done[i]:review[i]?'! Revisa tu respuesta.':'');
 function answer(v,b){
 let ok=v===k;
 if(!done[i]){
 if(ok){
 done[i]=a?a[k]:v+' formularios';delete review[i];
 if(finished(m)===3)ova.completarMision('m'+(m+1),'m'+(m+1),10,b);else ova.sumarXP(10,b);
 sync()
 }else{review[i]=true;guardar()}
 list()
 }
 feedback(n,ok,ok?why:hint,ok?'':hint+' '+['Distingue coincidencia, oposición y categoría nominal.','El signo da dirección. La distancia a cero da fuerza.','Multiplica las visitas por 0,10 antes de sumar 4.'][m],30+i)
 }
 if(a)choices('ans'+m,a,(l,b)=>{pick('ans'+m,l);answer(l,b)});
 else act('test'+n,e=>answer(number(el('entry'+m).value),e.currentTarget))
 }
 take(Math.max(0,[0,1,2].findIndex(j=>!done[3*m+j])))
}
const closing=()=>put('finish',coach((E.xp===190?'¡Terminaste el tejido de este OVA! ':'')+'Al cerrar la asignatura, recuerda que cada dato tiene contexto. Analiza patrones, reconoce la incertidumbre y contrasta la evidencia antes de decidir cómo resolver un problema profesional.',E.xp===190?'logro':'explicar'));
sync();
const portraitImage=new Image();
portraitImage.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(guide('explicar').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="224" height="234" '));
function report(){
 const options=['Recomendación pendiente','Planificar con cautela','Recoger más observaciones','Revisar el modelo'];
 panel('Ficha técnica · Trama Sinú','<label>Nombre opcional<input id="person" maxlength="85"></label>'+select('verdict','Recomendación del taller',options)+'<label>Reflexión personal · hasta 1800 caracteres<textarea maxlength="1800" rows="4" id="memo" placeholder="¿Qué patrón observaste y qué límites tiene la estimación?"></textarea></label>'+btn('↓ Descargar ficha PNG','id="save"')+btn('Mi telar','data-route')+'<details><summary>Leer la ficha en texto</summary><div id="plain"></div></details><canvas id="preview" width="1080" aria-label="Vista previa de la ficha"></canvas>');
 const canvas=el('preview'),c=canvas.getContext('2d');
 function render(){
 const block=[
 ['Taller simulado · Córdoba',(E.person||'Nombre sin registrar')+' · '+new Date().toLocaleDateString('es-CO')+' · Análisis de datos web'],
 [phase(),E.xp+' / 190 XP · '+pct(E.xp/190)+' · '+stops.filter(found).length+'/10 motivos · '+Object.keys(done).length+'/9 retos'],
 ['Motivos',names.map((t,i)=>t+' · '+(found(stops[i])?'✓':'pendiente')).join('   /   ')],
 ...titles.map((t,m)=>[t,tasks.slice(m*3,m*3+3).map(([q],j)=>q+' → '+(done[m*3+j]?'✓ '+done[m*3+j]:review[m*3+j]?'Revisar':'Pendiente')).join('\n')]),
 ['Estimaciones acreditadas · ŷ = 4 + 0,10x',done[6]||done[7]?'Ecuación del ejercicio original. Las barras muestran formularios estimados para las visitas indicadas.':'Pendiente · completa un pronóstico en la misión 3.'],
 ['Avance por misión',titles.map((t,m)=>'M'+(m+1)+' · '+finished(m)+'/3 · '+pct(finished(m)/3)).join('    /    ')],
 ['Colección · '+badges.filter((_,i)=>won(i)).length+' de 5',badges.map((b,i)=>b+' · '+(won(i)?'✓':'bloqueada')).join('   /   ')],
 ['Decisión personal',options[E.verdict||0]+'\n'+(E.memo||'Reflexión pendiente')],
 ['Créditos','Centro de Innovación en TIC para el apoyo de la Docencia CINTIA · Universidad de Córdoba. Evidencia de práctica del OVA 9. Sin valor de certificación.']];
 el('plain').textContent=block.map(b=>b.join('\n')).join('\n\n');
 const fill=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
 const text=(x,y,s,f=ink,size='27')=>{c.font=size+'px sans-serif';c.fillStyle=f;c.fillText(s,x,y)};
 c.font='27px sans-serif';
 const rows=block.map(([title,s])=>[title,s.replace(/\n{3,}/g,'\n\n').replace(/\n/g,(_,i)=>i>0&&s.slice(0,i).split('\n').length>32?' ':'\n').split('\n').flatMap(t=>{
  let lines=[''];for(let word of t.trim().split(/\s+/)){
   if(lines.at(-1)&&c.measureText(lines.at(-1)+word).width>840)lines.push('');
   for(let ch of word+' '){if(c.measureText(lines.at(-1)+ch).width>840)lines.push('');lines[lines.length-1]+=ch}
  }return lines
 })]);
 canvas.height=350+rows.reduce((a,[,r])=>a+108+37*r.length,0)+35+148+135+120;
 fill(0,0,1080,canvas.height,paper);fill(0,0,1080,215,ink);
 function strip(y){fill(0,y,1080,39,ink);for(let x=15;x<1070;x+=44)fill(x,y+10,20,18,colors[Math.floor(x/44)%5])}
 strip(0);text(65,102,'TRAMA SINÚ   /   FICHA TÉCNICA',gold,'bold 44');text(65,157,'Correlación y regresión lineal simple   •   OVA 9',paper,'30');
 for(let i=0;i<10;i++)fill(65+i*80,182,72,10,found(stops[i])?blue:'#415768');
 if(portraitImage.naturalWidth)c.drawImage(portraitImage,896,43,151,158);
 let y=250;
 function bar(r,t){text(145,y+23,t);fill(248,y,560,24,'#ceddd7');fill(248,y,560*r,24,'#137465');text(830,y+23,pct(r));y+=46}
 rows.forEach(([t,r],i)=>{
 fill(46,y,69,54,colors[i%5]);text(61,y+37,String(i+1).padStart(2,'0'),ink,'bold 30');text(145,y+37,t,ink,'bold 34');y+=82;
 r.forEach(l=>{text(145,y,l);y+=37});
 if(i===1)bar(E.xp/190,'XP');
 if(i===6){for(let j=0;j<2;j++){
 text(145,y+23,[120,180][j]+' visitas');fill(320,y,440,23,'#ceddd7');
 if(done[6+j])fill(320,y,440*[16,22][j]/25,23,'#9e4425');
 text(783,y+23,done[6+j]||'Pendiente',ink,'22');y+=46}}
 if(i===7)titles.forEach((_,m)=>bar(finished(m)/3,'M'+(m+1)));
 if(i===8){badges.forEach((_,j)=>{c.save();c.translate(159+167*j,y);c.scale(1.7,1.7);c.fillStyle=won(j)?colors[j]:'#bcc8cb';c.fill(new Path2D(shells[j]));c.lineWidth=3;c.strokeStyle=ink;c.stroke(new Path2D(icons[j]));c.restore()});y+=135}
 y+=26
 });
 strip(canvas.height-39)
 }
 for(let k of ['memo','person','verdict']){el(k).value=E[k]||(k==='verdict'?'0':'');el(k).oninput=e=>{E[k]=e.target.value;guardar();render()}}
 if(!portraitImage.complete)portraitImage.onload=render;render();act('save',async()=>{await portraitImage.decode().catch(()=>{});render();let a=document.createElement('a');a.href=canvas.toDataURL();a.download='Ficha-Trama-Sinu.png';a.click()})
}
const keys=[{"correcta": 0, objetivo: "o1", "texto": "En Pearson se mide dirección y fuerza lineal entre dos variables cuantitativas."}, {"correcta": 1, objetivo: "o2", "texto": "Un valor próximo a +1 indica asociación lineal positiva fuerte."}, {"correcta": 1, objetivo: "o1", "texto": "Otros factores pueden explicar la asociación."}, {"correcta": 1, objetivo: "o3", "texto": "b mide el cambio en la estimación de Y por cada unidad más de X."}, {"correcta": 0, objetivo: "o3", "texto": "La regresión permite estimar una métrica usando otra, dentro de los límites del modelo."}, {"correcta": 2, objetivo: "o1", "texto": "Primero va X, la duración, y después Y, las visitas."}, {"correcta": 3, objetivo: "o2", "texto": "Compara los valores absolutos. 0,85 es la mayor magnitud."}, {"correcta": 2, objetivo: "o2", "texto": "La suma de cuadrados de los desvíos en X es cero y anula el denominador."}, {"correcta": 3, objetivo: "o3", "texto": "4 + 0,10 × 160 = 4 + 16 = 20."}, {"correcta": 1, objetivo: "o3", "texto": "500 está fuera de los valores usados para ajustar la recta."}];
const exam=E.prueba??={items:{},at:0,graded:false};
function renderExam(i,focus=false){
 el('exam').setAttribute('data-quiz-tarjeta','');
 put('summary9',exam.graded?'Resultado · '+keys.filter((q,k)=>exam.items[k]===q.correcta).length+' de 10 aciertos':'');
 all('#exam input').forEach(r=>r.classList.remove('quiz-opcion'));
 exam.at=i;guardar();
 all('#exam fieldset').forEach((e,j)=>e.hidden=i!==j);
 const f=el('q'+i),key=keys[i],answers=exam.items,graded=exam.graded,count=Object.keys(answers).length;
 const total=keys.filter((q,k)=>answers[k]===q.correcta).length;
 all('#q'+i+' input').forEach((radio,j)=>{
 if(!graded)radio.classList.add('quiz-opcion');radio.checked=answers[i]===j;radio.disabled=graded;
 radio.onchange=()=>{answers[i]=j;renderExam(i)}
 });
 f.querySelector('[role=status]').textContent=graded?((answers[i]===key.correcta?'Correcta. ':'Revisa. ')+key.texto):'';
 put('actions',btn('Anterior','id="back9"')+btn('Siguiente','id="next9"')+btn(graded?'Nuevo intento':'Finalizar','id="submit9"')+box('notice'));
 if(!graded)el(i===9?'submit9':'next9').classList.add('btn');
 el('back9').disabled=i===0;el('next9').disabled=i===9;
 act('back9',()=>renderExam(i-1,true));act('next9',()=>renderExam(i+1,true));
 put('index9',guide(graded&&total===10?'logro':'pensar')+'<b>'+(graded?'Resultado · '+total+'/10 · '+total*10+' %':count+'/10 respondidas · '+(10-count)+' pendientes')+'</b>'+box('steps')+(graded?'Elige un número para ver su explicación.':'● Respondida　○ Pendiente · revisa antes de enviar.'));
 choices('steps',keys.map((q,k)=>(graded?(answers[k]===q.correcta?'✓':'×'):k in answers?'●':'○')+' '+(k+1)),j=>renderExam(j,true));
 el('steps').children[i].setAttribute('aria-current','step');
 el('notice').setAttribute('role','status');
 act('submit9',()=>{
 if(!graded&&count<10){put('notice','Completa las preguntas pendientes · '+keys.map((q,k)=>k+1).filter(k=>!(k-1 in answers)).join(', '));return}
 all('#exam .quiz-opcion').forEach(r=>r.classList.remove('quiz-opcion'));
 put('actions',(graded?'¿Reemplazar este resultado?':'¿Entregar las diez respuestas?')+btn('Confirmar','id="confirm9" class="quiz-opcion"')+btn('Cancelar','id="cancel9"'));
 act('cancel9',()=>renderExam(i,true));el('cancel9').focus();
 act('confirm9',()=>{if(graded)exam.items={};exam.graded=!graded;renderExam(0,true)})
 });
 if(focus)f.querySelector('legend').focus()
}
renderExam(exam.at);
const tips=['En cada fila sigue primero la hora y luego la visita correspondiente.','Busca el sentido general aunque algún punto se aparte.','Separa signo y distancia al cero.','Examina el signo de la suma de productos.','Cambia una fila y compara la magnitud de r.','Un patrón puede curvarse.','¿Qué factor puede influir en las dos variables?','La pendiente es un cambio por unidad.','Compara los segmentos verticales.','Comprueba qué recta está seleccionada.','Conserva la correspondencia de las filas.','¿Hay observaciones cercanas a esa cifra?','Cada motivo o reto aporta 10 XP una sola vez.','Piensa si las variables son numéricas.','Compara la magnitud con 0,70.','Usa la ecuación escrita junto a los retos.','Cita un dato y una limitación.'];
let hintCount={};
function go(n){
 if(modal.open)modal.close();
 const s=slides[n-1];
 if(MOVIL)s.scrollIntoView({behavior:MOVIMIENTO?'smooth':'instant'});
 else{const {h,v}=Reveal.getIndices(s);Reveal.slide(h,v||0)}
 s.tabIndex=-1;s.focus({preventScroll:true})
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
  else if('help' in d){let n=slides.indexOf(b.closest('.fair'))-3;panel('Lía · Asesoría',coach(tips[n]+(hintCount[n]?' Revisa las unidades y contrasta tu idea con otro caso.':''),hintCount[n]?'pensar':'explicar'));hintCount[n]=true}
 },
 reveal:{...size(),scrollActivationWidth:0,keyboardCondition:e=>!modal.open&&!e.target.closest('input,select,textarea')&&!(e.target.closest('button,a')&&['Enter',' '].includes(e.key))},
});
})();
