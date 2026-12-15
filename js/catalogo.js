// =====================================================================
// CATÁLOGO · categoría y ficha de producto (fase 2)
// Datos de ejemplo: precios y stock reales vienen de Odoo.
// =====================================================================
const pfFmt=n=>'$'+Math.round(n).toLocaleString('es-CL');
const pfNum=(n,d=1)=>n.toLocaleString('es-CL',{maximumFractionDigits:d});
const pfPl=(n,uno,varios)=>n===1?uno:varios;

// Botones que agregan directo al carro (complementos, productos de una medida sin calculadora)
document.addEventListener('click',e=>{const b=e.target.closest('[data-compl]');if(!b||!window.pfCarro)return;e.preventDefault();window.pfCarro.agregar({...JSON.parse(b.dataset.compl),n:1})});

// ---------- Categoría: filtros por grupo (columna lateral y fila de chips sincronizadas), orden, vista y contador ----------
// Cada tarjeta lleva data-f-<grupo>="valor valor"; dentro de un grupo basta un valor, entre grupos deben cumplirse todos
(()=>{const g=document.querySelector('[data-grilla]');if(!g)return;
const cards=[...g.querySelectorAll('.pt')],chips=[...document.querySelectorAll('[data-f-chip]')],checks=[...document.querySelectorAll('[data-f]')],
  quitar=document.querySelector('[data-quitar-filtros]'),n=document.querySelector('[data-contador]'),orden=document.querySelector('[data-orden]'),
  vacio=g.querySelector('.vacio'),vistas=[...document.querySelectorAll('[data-vista]')];
let sel={};
const tiene=(k,v)=>!!sel[k]&&sel[k].has(v),activos=()=>Object.values(sel).reduce((a,x)=>a+x.size,0);
cards.forEach((c,i)=>c.dataset.pos=i);
const pintar=()=>{
  chips.forEach(c=>{const[k,v]=c.dataset.fChip.split(':');c.setAttribute('aria-pressed',tiene(k,v))});checks.forEach(c=>c.checked=tiene(c.dataset.f,c.value));
  let vis=0;cards.forEach(c=>{const ok=Object.entries(sel).every(([k,x])=>!x.size||(c.getAttribute('data-f-'+k)||'').split(' ').some(v=>x.has(v)));c.hidden=!ok;if(ok)vis++});
  n.innerHTML=`<b>${vis}</b> ${pfPl(vis,'producto','productos')}`;vacio.hidden=vis>0;if(quitar)quitar.hidden=!activos();
  // Orden: los agotados siempre al final
  const o=orden.value,k=c=>o==='menor'?+c.dataset.precio:o==='mayor'?-c.dataset.precio:+c.dataset.pos;
  cards.slice().sort((a,b)=>(a.dataset.stock==='0')-(b.dataset.stock==='0')||k(a)-k(b)).forEach(c=>g.insertBefore(c,vacio))};
// Al filtrar, ordenar o cambiar de vista, las tarjetas visibles aparecen suave (no en la carga inicial)
const suave=()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;let i=0;
  cards.forEach(c=>{if(!c.hidden)c.animate({opacity:[0,1],transform:['translateY(8px)','none']},{duration:420,delay:Math.min(i++,8)*35,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'})})};
const alternar=(k,v)=>{const x=sel[k]||(sel[k]=new Set());x.has(v)?x.delete(v):x.add(v);pintar();suave()};
chips.forEach(c=>c.addEventListener('click',()=>alternar(...c.dataset.fChip.split(':'))));
checks.forEach(c=>c.addEventListener('change',()=>alternar(c.dataset.f,c.value)));
const limpiar=()=>{sel={};pintar();suave()};
if(quitar)quitar.addEventListener('click',limpiar);g.querySelector('[data-quitar-filtros-vacio]').addEventListener('click',limpiar);
orden.addEventListener('change',()=>{pintar();suave()});
// Vista grilla o lista
vistas.forEach(b=>b.addEventListener('click',()=>{const l=b.dataset.vista==='lista';g.classList.toggle('grilla--lista',l);vistas.forEach(x=>x.setAttribute('aria-pressed',x===b));suave()}));
pintar()})();

// ---------- Ficha de producto ----------
(()=>{const f=document.querySelector('[data-ficha]');if(!f)return;
const P=JSON.parse(f.querySelector('[data-producto]').textContent);
const $=s=>f.querySelector(s),$$=s=>[...f.querySelectorAll(s)];

// Galería: la miniatura elegida pasa a la foto grande
const fotos=$$('.gal__main img'),minis=$$('.gal__mini button');
minis.forEach((b,i)=>b.addEventListener('click',()=>{fotos.forEach((x,j)=>x.classList.toggle('on',i===j));minis.forEach((x,j)=>x.setAttribute('aria-current',i===j))}));

// Medida: cambia precio, medida, stock y especificación; la calculadora recalcula con los mismos metros
// Unidad de venta: pack por defecto; puerta, tablero… cuando viene de a 1 (sin precio por pieza)
const U=P.unidad||['pack','packs'],deUno=P.piezas<=1;
const LARGO=P.largo%1?P.largo.toFixed(2).replace('.',','):String(P.largo); // 3,20 m, no 3,2 m
const marcada=f.querySelector('[name="medida"]:checked');
let v=marcada?P.variantes.find(x=>x.id===marcada.value):P.variantes[0],cant=1;
const pintarVariante=()=>{
  document.querySelectorAll('[data-v-med]').forEach(e=>e.textContent=v.med);
  document.querySelectorAll('[data-v-precio]').forEach(e=>e.textContent=pfFmt(v.pack));
  document.querySelectorAll('[data-v-pz]').forEach(e=>e.textContent=pfFmt(v.pack/P.piezas));
  $('[data-v-stock]').textContent=v.stock;
  $('[data-v-stock-pl]').textContent=pfPl(v.stock,U[0]+' disponible',U[1]+' disponibles');
  cant=Math.min(cant,v.stock);pintarCant();calcular()};
$$('[name="medida"]').forEach(r=>r.addEventListener('change',()=>{v=P.variantes.find(x=>x.id===r.value);pintarVariante()}));

// Cantidad (− 1 +) para quien no necesita la calculadora
const qOut=$('[data-cant]'),qMenos=$('[data-cant-menos]'),qMas=$('[data-cant-mas]');
const pintarCant=()=>{qOut.textContent=cant;qMenos.disabled=cant<=1;qMas.disabled=cant>=v.stock};
qMenos.addEventListener('click',()=>{if(cant>1){cant--;pintarCant()}});
qMas.addEventListener('click',()=>{if(cant<v.stock){cant++;pintarCant()}});

const alCarro=(n,calc)=>{if(!window.pfCarro)return;
  window.pfCarro.agregar({id:P.id+'-'+v.id,nom:P.nombre,img:P.img,med:deUno?v.med:v.med+' · '+P.piezas+' piezas de '+LARGO+' m',pack:v.pack,pz:P.piezas,n,calc,
    cont:deUno?'1 '+U[0]:P.piezas+' piezas de '+LARGO+' m',unidad:deUno?U[0]:'pack',href:location.pathname.split('/').pop()})};
$$('[data-agregar]').forEach(b=>b.addEventListener('click',()=>alCarro(cant)));

// Calculadoras (documento, Requerimientos 3):
//  lineal     metros (+10 % para cortes) → piezas del largo de la variante → packs
//  superficie m² (+10 %) ÷ (ancho útil × largo de la pieza) → piezas → packs
//  cerco      polines = metros ÷ distancia, hacia arriba, + 1, y + 1 por cada portón → packs
const C=P.calc||{tipo:'lineal'},inp=$('#metros'),corte=$('#corte'),dist=$('#dist'),port=$('#portones'),
  msg=$('[data-calc-msg]'),res=$('.calcu__res'),btn=$('[data-calc-btn]'),oCub=$('[data-r-cubrir]'),oPz=$('[data-r-piezas]'),oPk=$('[data-r-packs]');
const TOPE=C.tipo==='cerco'?2000:500; // [tope que define Ferramenta]
const SOLO_NUM='Ingresa solo números, por ejemplo 24 o 24,5.';
let nCalc=0,calcTxt='';
const poner=(o,t)=>{if(o.textContent!==t){o.textContent=t;o.classList.remove('cambia');void o.offsetWidth;o.classList.add('cambia')}};
const num=el=>{const raw=el.value.trim().replace(/\s/g,'');return{raw,ok:/^\d+([.,]\d+)?$/.test(raw),n:Number(raw.replace(',','.'))}};
const calcular=()=>{if(!inp)return;
  msg.className='calcu__msg';[inp,dist,port].forEach(e=>e&&e.removeAttribute('aria-invalid'));nCalc=0;
  const limpio=()=>{res.classList.add('vacio-res');poner(oCub,'—');poner(oPz,'—');poner(oPk,'—');btn.disabled=true;btn.textContent='Agregar packs al carro'};
  const error=(el,t)=>{limpio();msg.classList.add('calcu__msg--error');el.setAttribute('aria-invalid','true');msg.textContent=t};
  const a=num(inp);
  if(!a.raw){limpio();msg.textContent=C.sinDatos;return}
  if(!a.ok||!isFinite(a.n)||a.n<=0)return error(inp,a.n===0?'Ingresa los metros para calcular.':SOLO_NUM);
  if(a.n>TOPE){limpio();msg.innerHTML='Para obras de este tamaño te conviene cotizar con nosotros.<br><a class="btn btn--verde" href="#">Cotizar por WhatsApp</a>';return}
  let cubrir,piezas,uCub;
  if(C.tipo==='cerco'){
    const d=num(dist),pt=port.value.trim()===''?{ok:true,n:0}:num(port);
    if(!d.ok||!(d.n>0))return error(dist,SOLO_NUM);
    if(!pt.ok||!Number.isInteger(pt.n))return error(port,SOLO_NUM);
    if(d.n>a.n)return error(dist,'La distancia entre polines no puede ser mayor que el largo del cerco.');
    cubrir=a.n;piezas=Math.ceil(a.n/d.n-1e-9)+1+pt.n;uCub=pfNum(cubrir)+' m';
    calcTxt='Calculado para '+pfNum(a.n)+' m de cerco, un polín cada '+pfNum(d.n)+' m'+(pt.n?', '+pt.n+' '+pfPl(pt.n,'portón','portones'):'');
  }else{
    const sup=C.tipo==='superficie',u=sup?'m²':'m',con=corte&&corte.checked;
    cubrir=con?a.n*1.1:a.n;
    piezas=Math.ceil(cubrir/(sup?v.util*P.largo:P.largo)-1e-9);uCub=pfNum(Math.round(cubrir*100)/100)+' '+u;
    calcTxt='Calculado para '+pfNum(a.n)+' '+u+(con?' + 10 % para cortes':'');
  }
  const packs=Math.ceil(piezas/P.piezas),sobra=packs*P.piezas-piezas;
  res.classList.remove('vacio-res');poner(oCub,uCub);poner(oPz,String(piezas));poner(oPk,String(packs));
  if(packs>v.stock){nCalc=v.stock;msg.classList.add('calcu__msg--error');
    msg.textContent='Necesitas '+packs+' packs y hoy tenemos '+v.stock+'. Agrega los '+v.stock+' disponibles o escríbenos por WhatsApp.'}
  else{nCalc=packs;
    msg.textContent=!sobra?'':C.tipo==='cerco'?'Te '+pfPl(sobra,'sobra','sobran')+' '+sobra+' '+pfPl(sobra,'polín','polines')+' para reponer o para otro trabajo.'
      :'Te '+pfPl(sobra,'sobra','sobran')+' '+sobra+' '+pfPl(sobra,'pieza','piezas')+' de '+LARGO+' m para reponer o para otro espacio de la casa.'}
  btn.disabled=!nCalc;btn.textContent='Agregar '+nCalc+' '+pfPl(nCalc,'pack','packs')+' al carro'};
[inp,dist,port].forEach(e=>e&&e.addEventListener('input',calcular));if(corte)corte.addEventListener('change',calcular);
if(btn)btn.addEventListener('click',()=>{if(nCalc)alCarro(nCalc,calcTxt)});

// Comuna: lista cerrada; la última opción ofrece cambiar a retiro
const com=$('#comuna'),comMsg=$('[data-comuna-msg]');
if(com)com.addEventListener('change',()=>{comMsg.hidden=com.value!=='otra'});


// Barra fija de compra en celular: aparece cuando el botón principal sale de la pantalla
const fija=document.querySelector('.fija'),ref=$('.agregar');
if(fija&&ref&&'IntersectionObserver' in window){document.body.classList.add('con-fija');
  new IntersectionObserver(([e])=>fija.classList.toggle('on',!e.isIntersecting)).observe(ref)}
fija&&fija.querySelector('[data-agregar-fija]').addEventListener('click',()=>alCarro(cant));

pintarVariante();
})();

// ---------- Preguntas frecuentes: apertura y cierre suaves; solo una abierta a la vez ----------
(()=>{const ds=[...document.querySelectorAll('.faq details')];if(!ds.length)return;
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,ease='cubic-bezier(.22,1,.36,1)';
const cerrar=d=>{if(!d.open||d.dataset.anim)return;const r=d.querySelector('.faq__r');if(quieto()){d.open=false;return}
  d.dataset.anim=1;d.classList.add('cerrando');const a=r.animate({height:[r.offsetHeight+'px','0px'],opacity:[1,0]},{duration:380,easing:ease});
  a.onfinish=()=>{d.open=false;d.classList.remove('cerrando');delete d.dataset.anim}};
const abrir=d=>{const r=d.querySelector('.faq__r');d.open=true;if(quieto())return;
  d.dataset.anim=1;const a=r.animate({height:['0px',r.offsetHeight+'px'],opacity:[0,1]},{duration:480,easing:ease});a.onfinish=()=>delete d.dataset.anim};
ds.forEach(d=>d.querySelector('summary').addEventListener('click',e=>{e.preventDefault();if(d.dataset.anim)return;
  if(d.open)cerrar(d);else{ds.forEach(o=>o!==d&&cerrar(o));abrir(d)}}));
})();
