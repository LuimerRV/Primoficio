// ===================================================================
// Primoficio · Carro, pago y pedido confirmado
// El estado (líneas, entrega, comuna, datos) pasa de una página a otra con sessionStorage.
// Datos de ejemplo: los reales vienen de Odoo.
// ===================================================================
(()=>{
const UMBRAL=150000,fmt=n=>'$'+n.toLocaleString('es-CL'),$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const quieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const COMUNAS={'Temuco':9900,'Labranza':9900,'Padre Las Casas':9900,'Lautaro':5900,'Cajón':12900}; // tarifas de ejemplo
const INICIAL={
  lineas:[
    {id:'gp-rodon-64',nom:'Pack 10 guardapolvos rodón pino finger',img:'img/pack-guardapolvo-rodon.webp',med:'3/4 × 3″ · 11 × 64 mm',cont:'10 piezas de 3 m',pack:32900,pz:10,n:2,calc:'Calculado para 54 m + 10 % para cortes',href:'guardapolvo-rodon.html'},
    {id:'mp',nom:'Set marco de puerta recto pino finger',img:'img/set-marco-puerta.webp',med:'1½ × 4″ · 30 × 88 mm',cont:'1 set',pack:28500,pz:1,n:1,href:'#'}],
  entrega:'despacho',comuna:'Temuco',
  datos:{nombre:'Camila Soto',correo:'camila.soto@correo.cl'},pedido:'10482'};
const leer=()=>{try{return {...INICIAL,...JSON.parse(sessionStorage.getItem('pf-compra')||'{}')}}catch(e){return {...INICIAL}}};
const guardar=()=>sessionStorage.setItem('pf-compra',JSON.stringify(E));
let E=leer();
const packs=()=>E.lineas.reduce((a,l)=>a+l.n,0),productos=()=>E.lineas.reduce((a,l)=>a+l.n*l.pack,0);
const txtPacks=n=>n===1?'1 pack':n+' packs';
const costoDespacho=()=>E.entrega!=='despacho'||!COMUNAS[E.comuna]?0:(productos()>=UMBRAL?0:COMUNAS[E.comuna]);
const total=()=>productos()+costoDespacho();
const lineaEntrega=()=>E.entrega==='retiro'?['Retiro en planta Lautaro','Sin costo']:[`Despacho a ${E.comuna}`,costoDespacho()?fmt(costoDespacho()):'Gratis'];

// Abre o cierra un bloque .plegable con el alto animado
const plegar=(el,abierto)=>{if(!el)return;el.classList.toggle('cerrado',!abierto);el.setAttribute('aria-hidden',!abierto);el.querySelectorAll('input,select,textarea,button,a').forEach(x=>{if(abierto)x.removeAttribute('tabindex');else x.setAttribute('tabindex','-1')})};

// ---------------- CARRO ----------------
(()=>{const lista=$('[data-cl-lista]');if(!lista)return;
const ico={quitar:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'};
const fila=l=>`<li class="cl" data-id="${l.id}">
  <div class="cl__foto"><img src="${l.img}" alt="" width="112" height="112"></div>
  <div><h3><a href="${l.href||'#'}">${l.nom}</a></h3><p class="cl__med">${l.med} · ${l.cont}</p>${l.calc?`<span class="cl__calc">${l.calc}</span>`:''}
    <p class="cl__unit">${fmt(l.pack)} por ${l.unidad||'pack'}${l.pz>1?` · ${fmt(Math.round(l.pack/l.pz))} por pieza`:''}</p></div>
  <div class="cl__der"><div class="cl__acc"><div class="linea__q" role="group" aria-label="Cantidad de ${l.nom}"><button type="button" aria-label="Quitar un pack" data-menos ${l.n<=1?'disabled':''}>−</button><output aria-live="polite">${l.n}</output><button type="button" aria-label="Agregar un pack" data-mas>+</button></div>
    <button class="cl__quitar" type="button" aria-label="Quitar ${l.nom} del carro" data-quitar>${ico.quitar}</button></div>
    <p class="cl__sub">Subtotal<b>${fmt(l.pack*l.n)}</b></p></div></li>`;
lista.innerHTML=E.lineas.map(fila).join('');
const comuna=$('#comuna-co'),aviso=$('[data-aviso-comuna]'),pagar=$('[data-ir-pagar]');
const pintar=()=>{
  const n=packs(),p=productos(),vacio=!E.lineas.length;
  lista.querySelectorAll('.cl').forEach(li=>{const l=E.lineas.find(x=>x.id===li.dataset.id);if(!l)return;li.querySelector('output').textContent=l.n;li.querySelector('[data-menos]').disabled=l.n<=1;li.querySelector('.cl__sub b').textContent=fmt(l.pack*l.n)});
  $('[data-res-prod]').textContent=`Productos (${txtPacks(n)})`;$('[data-res-prod-v]').textContent=fmt(p);
  const[le,lv]=lineaEntrega(),otra=E.entrega==='despacho'&&!COMUNAS[E.comuna];
  $('[data-res-ent]').textContent=otra?'Despacho':le;$('[data-res-ent-v]').textContent=otra?'—':lv;
  $('[data-res-total]').textContent=fmt(total());
  $('[data-ent-res]').innerHTML=COMUNAS[E.comuna]?`Despacho a ${E.comuna}:<b>${costoDespacho()?fmt(costoDespacho()):'Gratis'}</b>`:'';
  const env=$('[data-res-envio]'),ok=p>=UMBRAL;env.hidden=E.entrega==='retiro';env.classList.toggle('ok',ok);
  env.querySelector('[data-res-envio-txt]').innerHTML=ok?'Tu despacho es gratis':`Te faltan <b>${fmt(UMBRAL-p)}</b> para el despacho gratis`;
  plegar(aviso,otra);pagar.disabled=otra||vacio;
  $('[data-cl-vacio]').hidden=!vacio;$$('[data-con-lineas]').forEach(x=>x.hidden=vacio);
  guardar()};
lista.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const li=t.closest('.cl'),l=E.lineas.find(x=>x.id===li.dataset.id);
  if(t.hasAttribute('data-mas')){l.n++;pintar()}
  else if(t.hasAttribute('data-menos')&&l.n>1){l.n--;pintar()}
  else if(t.hasAttribute('data-quitar')){E.lineas=E.lineas.filter(x=>x!==l);li.classList.add('sale');setTimeout(()=>{li.remove();pintar()},quieto()?0:400)}});
// Entrega
const radios=$$('input[name="entrega"]');
const setEntrega=v=>{E.entrega=v;radios.forEach(r=>r.checked=r.value===v);plegar($('[data-ent-despacho]'),v==='despacho');plegar($('[data-ent-retiro]'),v==='retiro');pintar()};
radios.forEach(r=>r.addEventListener('change',()=>setEntrega(r.value)));
comuna.value=COMUNAS[E.comuna]?E.comuna:'otra';
comuna.addEventListener('change',()=>{E.comuna=comuna.value;pintar()});
$('[data-a-retiro]').addEventListener('click',()=>{setEntrega('retiro');$('input[value="retiro"]').focus()});
pagar.addEventListener('click',()=>{guardar();location.href='pago.html'});
setEntrega(E.entrega);
})();

// ---------------- PAGO ----------------
(()=>{const form=$('[data-pago]');if(!form)return;
// Resumen del pedido
$('[data-tp-lineas]').innerHTML=E.lineas.map(l=>`<div class="res__fila res__fila--item"><span>${l.n} × ${l.nom}</span><span>${fmt(l.n*l.pack)}</span></div>`).join('');
const[le,lv]=lineaEntrega();$('[data-tp-ent]').textContent=le;$('[data-tp-ent-v]').textContent=lv;
$$('[data-tp-total]').forEach(x=>x.textContent=fmt(total()));
// Entrega: despacho o retiro, según lo elegido en el carro
const ret=E.entrega==='retiro';
$('[data-ent-t]').textContent=ret?'2. Entrega · Retiro en planta Lautaro':'2. Entrega · Despacho a domicilio';
$('[data-pago-despacho]').hidden=ret;$('[data-pago-retiro]').hidden=!ret;
$('[data-comuna-fija]').textContent=COMUNAS[E.comuna]?E.comuna:'Temuco';
// Resultado del pago al volver de Webpay (?pago=rechazado|anulado|sinrespuesta)
const r=new URLSearchParams(location.search).get('pago'),av=$('[data-aviso-pago="'+r+'"]');
if(av){av.hidden=false;if(r==='sinrespuesta'){$$('[data-pagar]').forEach(b=>b.disabled=true)}}
// Bloques que se abren: factura y «¿Retira otra persona?»
const fact=$('[data-factura]');$$('input[name="doc"]').forEach(x=>x.addEventListener('change',()=>plegar(fact,$('input[name="doc"]:checked').value==='factura')));plegar(fact,false);
const otra=$('[data-otra]'),otraChk=$('#retira-otra');if(otraChk){otraChk.addEventListener('change',()=>plegar(otra,otraChk.checked));plegar(otra,false)}
// Celular: solo 8 dígitos, con espacio al medio
const tel=$('#cel');tel.addEventListener('input',()=>{const d=tel.value.replace(/\D/g,'').slice(0,8);tel.value=d.length>4?d.slice(0,4)+' '+d.slice(4):d});
// RUT: formato 12.345.678-9 y dígito verificador
const rutLimpio=v=>v.replace(/[^0-9kK]/g,'').toUpperCase();
const rutFmt=v=>{const c=rutLimpio(v);if(c.length<2)return c;const cu=c.slice(0,-1),dv=c.slice(-1);return cu.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+'-'+dv};
const rutOk=v=>{const c=rutLimpio(v);if(c.length<8)return false;const cu=c.slice(0,-1),dv=c.slice(-1);let s=0,m=2;for(let i=cu.length-1;i>=0;i--){s+=+cu[i]*m;m=m===7?2:m+1}const r=11-s%11;return dv===(r===11?'0':r===10?'K':String(r))};
$$('[data-rut]').forEach(i=>i.addEventListener('blur',()=>{i.value=rutFmt(i.value)}));
// Validación
const reglas=[
  ['#nombre',v=>v.trim().split(/\s+/).length>=2],
  ['#correo',v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())],
  ['#cel',v=>v.replace(/\D/g,'').length===8],
  ['#rut-f',v=>rutOk(v),()=>!fact.classList.contains('cerrado')],
  ['#razon',v=>v.trim().length>1,()=>!fact.classList.contains('cerrado')],
  ['#giro',v=>v.trim().length>1,()=>!fact.classList.contains('cerrado')],
  ['#dir',v=>v.trim().length>4,()=>!ret],
  ['#rut-otra',v=>!v.trim()||rutOk(v),()=>ret&&otraChk&&otraChk.checked],
  ['#acepto',(v,el)=>el.checked]];
const marcar=(el,ok)=>{const c=el.closest('.campo');c.classList.toggle('campo--err',!ok);el.setAttribute('aria-invalid',!ok)};
const validar=sel=>{const[s,f,cond]=reglas.find(x=>x[0]===sel)||[];const el=$(s);if(!el)return true;if(cond&&!cond()){marcar(el,true);return true}const ok=f(el.value,el);marcar(el,ok);return ok};
reglas.forEach(([s])=>{const el=$(s);if(!el)return;el.addEventListener('blur',()=>{if(el.value||el.closest('.campo--err'))validar(s)});el.addEventListener(el.type==='checkbox'?'change':'input',()=>{if(el.closest('.campo--err'))validar(s)})});
// Pasos: el que se está llenando queda marcado; los completos llevan ✓
const pasos=$$('.pasos-co li'),secs=$$('[data-paso]');
const completo=k=>({0:['#nombre','#correo','#cel','#rut-f','#razon','#giro'],1:['#dir','#rut-otra'],2:['#acepto']}[k]).every(s=>{const[,f,cond]=reglas.find(x=>x[0]===s);const el=$(s);return !el||(cond&&!cond())||f(el.value,el)});
let actual=0;const pintarPasos=()=>pasos.forEach((p,i)=>{p.classList.toggle('on',i===actual);p.classList.toggle('ok',i!==actual&&completo(i))});
secs.forEach((s,i)=>{s.addEventListener('focusin',()=>{actual=i;pintarPasos()});s.addEventListener('input',pintarPasos);s.addEventListener('change',pintarPasos)});
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!secs.some(s=>s.contains(document.activeElement))){actual=secs.indexOf(e.target);pintarPasos()}}),{rootMargin:'-40% 0px -55% 0px'});secs.forEach(s=>io.observe(s))}
pintarPasos();
// Pagar: valida; con todo bien simula el pago aprobado y lleva al pedido confirmado
form.addEventListener('submit',e=>{e.preventDefault();const malos=reglas.map(([s])=>s).filter(s=>!validar(s));
  if(malos.length){const el=$(malos[0]);el.scrollIntoView({behavior:quieto()?'auto':'smooth',block:'center'});setTimeout(()=>el.focus({preventScroll:true}),quieto()?0:450);return}
  E.datos={nombre:$('#nombre').value.trim(),correo:$('#correo').value.trim()};guardar();location.href='pedido-confirmado.html'});
$$('[data-pagar]').forEach(b=>b.addEventListener('click',()=>form.requestSubmit()));
// Barra fija en celular
document.body.classList.add('con-fija-pago');
})();

// ---------------- PEDIDO CONFIRMADO ----------------
(()=>{const c=$('[data-conf]');if(!c)return;
const q=new URLSearchParams(location.search).get('entrega'),ret=(q||E.entrega)==='retiro';
$('[data-conf-nombre]').textContent=(E.datos.nombre||'').split(' ')[0]||'Camila';
$('[data-conf-correo]').textContent=E.datos.correo;$('[data-conf-n]').textContent=E.pedido;
$$('[data-v-despacho]').forEach(x=>x.hidden=ret);$$('[data-v-retiro]').forEach(x=>x.hidden=!ret);
$('[data-tp-lineas]').innerHTML=E.lineas.map(l=>`<div class="res__fila res__fila--item"><span>${l.n} × ${l.nom}</span><span>${fmt(l.n*l.pack)}</span></div>`).join('');
const[le,lv]=ret?['Retiro en planta Lautaro','Sin costo']:lineaEntrega();$('[data-tp-ent]').textContent=le;$('[data-tp-ent-v]').textContent=lv;
$('[data-tp-total]').textContent=fmt(ret?productos():total());
$('[data-conf-comuna]').textContent=COMUNAS[E.comuna]?E.comuna:'Temuco';
})();
})();
